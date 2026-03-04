import { supabase } from '@/lib/supabase';
import { ChamaStateMachine } from './chama-state-machine';
import { MemberStateMachine } from './member-state-machine';
import type { ChamaMember } from '@shared/schema';

export interface PayoutPreconditions {
    chamaActive: boolean;
    contributionWindowClosed: boolean;
    noUnresolvedDefaults: boolean;
    recipientActive: boolean;
    ledgerBalanceCorrect: boolean;
    noRiskFlags: boolean;
}

export interface PayoutRequest {
    id?: number;
    chamaId: number;
    memberId: number;
    cycleNumber: number;
    amount: number;
    dueDate: Date;
    status: 'pending' | 'processing' | 'paid' | 'failed';
}

export interface PayoutResult {
    success: boolean;
    payoutId?: number;
    error?: string;
    skipReason?: string;
}

/**
 * Payout Engine Service
 * Implements the enterprise payout engine with precondition validation and execution
 */
export class PayoutEngine {

    /**
     * Validate all preconditions for a payout
     */
    static async validatePreconditions(
        chamaId: number,
        memberId: number,
        cycleNumber: number
    ): Promise<{ valid: boolean; conditions: PayoutPreconditions; errors: string[] }> {
        const errors: string[] = [];
        const conditions: PayoutPreconditions = {
            chamaActive: false,
            contributionWindowClosed: false,
            noUnresolvedDefaults: false,
            recipientActive: false,
            ledgerBalanceCorrect: false,
            noRiskFlags: false,
        };

        // 1. Check chama status
        const canProcessPayouts = await ChamaStateMachine.canProcessPayouts(chamaId);
        conditions.chamaActive = canProcessPayouts;
        if (!canProcessPayouts) {
            errors.push('Chama is not in active state');
        }

        // 2. Check member status
        const isEligible = await MemberStateMachine.isEligibleForPayout(memberId);
        conditions.recipientActive = isEligible;
        if (!isEligible) {
            errors.push('Member is not eligible for payout (status must be active)');
        }

        // 3. Check for unresolved defaults in chama
        const { data: defaultedMembers } = await supabase
            .from('chama_members')
            .select('id')
            .eq('chama_id', chamaId)
            .eq('status', 'defaulted');

        conditions.noUnresolvedDefaults = !defaultedMembers || defaultedMembers.length === 0;
        if (!conditions.noUnresolvedDefaults) {
            errors.push(`${defaultedMembers?.length} member(s) in default status`);
        }

        // 4. Check contribution window (all members contributed for this cycle)
        const { data: chama } = await supabase
            .from('chamas')
            .select('*, members:chama_members(id)')
            .eq('id', chamaId)
            .single();

        if (chama) {
            const activeMembers = chama.members.filter((m: ChamaMember) =>
                m.status === 'active' || m.status === 'late'
            );

            const { data: contributions } = await supabase
                .from('contributions')
                .select('member_id')
                .eq('chama_id', chamaId)
                .eq('cycle_number', cycleNumber)
                .eq('status', 'paid');

            const contributedMemberIds = new Set(contributions?.map(c => c.member_id) || []);
            const allContributed = activeMembers.every((m: ChamaMember) => contributedMemberIds.has(m.id));

            conditions.contributionWindowClosed = allContributed;
            if (!allContributed) {
                errors.push('Not all members have contributed for this cycle');
            }
        }

        // 5. Verify ledger balance
        const { data: contributions } = await supabase
            .from('contributions')
            .select('amount')
            .eq('chama_id', chamaId)
            .eq('cycle_number', cycleNumber)
            .eq('status', 'paid');

        const totalContributed = contributions?.reduce((sum, c) => sum + c.amount, 0) || 0;
        const expectedAmount = chama?.amount * (chama?.members.length || 0);

        conditions.ledgerBalanceCorrect = totalContributed >= expectedAmount;
        if (!conditions.ledgerBalanceCorrect) {
            errors.push(`Ledger balance mismatch: expected ${expectedAmount}, got ${totalContributed}`);
        }

        // 6. Check for risk flags
        const { data: riskFlags } = await supabase
            .from('risk_flags')
            .select('id')
            .eq('entity_type', 'chama')
            .eq('entity_id', chamaId.toString())
            .eq('status', 'active')
            .in('severity', ['high', 'critical']);

        conditions.noRiskFlags = !riskFlags || riskFlags.length === 0;
        if (!conditions.noRiskFlags) {
            errors.push(`${riskFlags?.length} active risk flag(s) detected`);
        }

        const valid = Object.values(conditions).every(c => c === true);

        return { valid, conditions, errors };
    }

    /**
     * Get next member in payout queue for a cycle
     */
    static async getNextPayoutRecipient(chamaId: number, cycleNumber: number): Promise<{ memberId: number | null; error?: string }> {
        // Get all members ordered by payout_order
        const { data: members, error } = await supabase
            .from('chama_members')
            .select('id, payout_order, status, payout_received')
            .eq('chama_id', chamaId)
            .order('payout_order', { ascending: true });

        if (error || !members) {
            return { memberId: null, error: 'Failed to fetch members' };
        }

        // Find first member who hasn't received payout and is active
        const nextMember = members.find(m =>
            !m.payout_received &&
            m.status === 'active' &&
            m.payout_order === cycleNumber
        );

        if (!nextMember) {
            return { memberId: null, error: 'No eligible member found for this cycle' };
        }

        return { memberId: nextMember.id };
    }

    /**
     * Generate payout request
     */
    static async generatePayoutRequest(
        chamaId: number,
        cycleNumber: number
    ): Promise<PayoutResult> {
        // Get next recipient
        const { memberId, error: recipientError } = await this.getNextPayoutRecipient(chamaId, cycleNumber);

        if (!memberId) {
            return {
                success: false,
                error: recipientError || 'No eligible recipient',
                skipReason: recipientError
            };
        }

        // Check if payout already exists for this cycle/member (Double-Check)
        const { data: existingPayout } = await supabase
            .from('payouts')
            .select('id')
            .eq('chama_id', chamaId)
            .eq('member_id', memberId)
            .eq('cycle_number', cycleNumber)
            .maybeSingle();

        if (existingPayout) {
            return {
                success: false,
                error: 'Payout already exists for this member in this cycle',
                skipReason: 'Duplicate payout prevention'
            };
        }

        // Validate preconditions
        const { valid, conditions, errors } = await this.validatePreconditions(chamaId, memberId, cycleNumber);

        if (!valid) {
            return {
                success: false,
                error: `Preconditions not met: ${errors.join(', ')}`,
                skipReason: errors[0]
            };
        }

        // Get chama details for amount
        const { data: chama } = await supabase
            .from('chamas')
            .select('amount, max_members')
            .eq('id', chamaId)
            .single();

        if (!chama) {
            return { success: false, error: 'Chama not found' };
        }

        // Get commission rate
        const { data: configs } = await supabase
            .from('platform_config')
            .select('value')
            .eq('key', 'commission_rate')
            .maybeSingle();

        const commissionRate = configs?.value ? parseFloat(configs.value) : 0.03;

        const grossAmount = chama.amount * chama.max_members;
        const platformFee = Math.floor(grossAmount * commissionRate); // Dynamic retention
        const netAmount = grossAmount - platformFee;

        // Create payout record
        const { data: payout, error: insertError } = await supabase
            .from('payouts')
            .insert({
                chama_id: chamaId,
                member_id: memberId,
                cycle_number: cycleNumber,
                amount: netAmount, // Record net amount to be paid to user
                platform_fee: platformFee, // Record our revenue
                due_date: new Date().toISOString(),
                status: 'pending'
            })
            .select()
            .single();

        if (insertError || !payout) {
            return { success: false, error: 'Failed to create payout record' };
        }

        // Log payout request to audit trail
        const { AuditLogger } = await import('./audit-logger');
        await AuditLogger.logPayout(payout.id, 'created', 'system', {
            chamaId,
            memberId,
            cycleNumber,
            amount: netAmount,
            platformFee
        });

        return { success: true, payoutId: payout.id };
    }

    /**
     * Execute payout (simulated for MVP)
     * In production, this would integrate with M-Pesa/Airtel Money
     */
    static async executePayout(payoutId: number, adminUserId: string): Promise<PayoutResult> {
        // Get payout details
        const { data: payout, error: fetchError } = await supabase
            .from('payouts')
            .select('*, member:chama_members(user_id, chama_id)')
            .eq('id', payoutId)
            .single();

        if (fetchError || !payout) {
            return { success: false, error: 'Payout not found' };
        }

        if (payout.status !== 'pending') {
            return { success: false, error: `Invalid payout status: ${payout.status}` };
        }

        // Update payout status to processing
        await supabase
            .from('payouts')
            .update({ status: 'processing' })
            .eq('id', payoutId);

        // Execute payment processing
        // TODO: In production, integrate with M-Pesa/Airtel Money API
        const { AuditLogger } = await import('./audit-logger');
        await AuditLogger.logPayout(payoutId, 'approved', adminUserId, {
            amount: payout.amount,
            status: 'processing'
        });

        // Simulate success (in production, this would be webhook confirmation)
        const success = true;

        if (success) {
            // Update payout status
            await supabase
                .from('payouts')
                .update({
                    status: 'paid',
                    paid_at: new Date().toISOString()
                })
                .eq('id', payoutId);

            // Update member state to completed
            await MemberStateMachine.activeToCompleted(
                payout.member_id,
                'system',
                payoutId
            );

            // Log successful payout
            const { AuditLogger } = await import('./audit-logger');
            await AuditLogger.logPayout(payoutId, 'executed', 'system', {
                status: 'paid',
                paidAt: new Date().toISOString()
            });

            return { success: true, payoutId };
        } else {
            // Update payout status to failed
            await supabase
                .from('payouts')
                .update({ status: 'failed' })
                .eq('id', payoutId);

            return { success: false, error: 'Payment provider failed' };
        }
    }

    /**
     * Retry failed payout
     */
    static async retryPayout(payoutId: number, adminUserId: string): Promise<PayoutResult> {
        const { data: payout } = await supabase
            .from('payouts')
            .select('status')
            .eq('id', payoutId)
            .single();

        if (payout?.status !== 'failed') {
            return { success: false, error: 'Can only retry failed payouts' };
        }

        // Reset status to pending
        await supabase
            .from('payouts')
            .update({ status: 'pending' })
            .eq('id', payoutId);

        // Execute again
        return this.executePayout(payoutId, adminUserId);
    }

    /**
     * Get pending payouts for admin approval
     */
    static async getPendingPayouts(chamaId?: number): Promise<any[]> {
        let query = supabase
            .from('payouts')
            .select(`
        *,
        chama:chamas(name),
        member:chama_members(user:users(first_name, last_name, email))
      `)
            .eq('status', 'pending')
            .order('created_at', { ascending: true });

        if (chamaId) {
            query = query.eq('chama_id', chamaId);
        }

        const { data, error } = await query;

        if (error) {
            console.error('Failed to fetch pending payouts:', error);
            return [];
        }

        return data || [];
    }

    /**
     * Get payout history for a chama
     */
    static async getPayoutHistory(chamaId: number): Promise<any[]> {
        const { data, error } = await supabase
            .from('payouts')
            .select(`
        *,
        member:chama_members(user:users(first_name, last_name))
      `)
            .eq('chama_id', chamaId)
            .order('cycle_number', { ascending: false });

        if (error) {
            console.error('Failed to fetch payout history:', error);
            return [];
        }

        return data || [];
    }

    /**
     * Check if all payouts are complete for a chama
     */
    static async areAllPayoutsComplete(chamaId: number): Promise<boolean> {
        const { data: chama } = await supabase
            .from('chamas')
            .select('duration_cycles')
            .eq('id', chamaId)
            .single();

        if (!chama) return false;

        const { data: payouts } = await supabase
            .from('payouts')
            .select('id')
            .eq('chama_id', chamaId)
            .eq('status', 'paid');

        return (payouts?.length || 0) >= chama.duration_cycles;
    }
}
