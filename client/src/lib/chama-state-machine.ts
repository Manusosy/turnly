import { supabase } from '@/lib/supabase';
import type { Chama } from '@shared/schema';

// Chama state type
export type ChamaState = 'draft' | 'active' | 'paused' | 'frozen' | 'completed';

// State transition result
export interface ChamaStateTransitionResult {
    success: boolean;
    newState?: ChamaState;
    error?: string;
}

/**
 * Chama State Machine Service
 * Implements the enterprise chama state machine with lifecycle management
 */
export class ChamaStateMachine {

    /**
     * Validates if a state transition is allowed
     */
    private static isValidTransition(from: ChamaState, to: ChamaState): boolean {
        const validTransitions: Record<ChamaState, ChamaState[]> = {
            'draft': ['active'],
            'active': ['paused', 'frozen', 'completed'],
            'paused': ['active', 'frozen'],
            'frozen': ['active'], // Only with admin approval
            'completed': [], // Terminal state
        };

        return validTransitions[from]?.includes(to) ?? false;
    }

    /**
     * Activate a chama (Draft → Active)
     * Locks all financial rules and assigns payout order
     */
    static async activate(chamaId: number, actorUserId: string): Promise<ChamaStateTransitionResult> {
        const { data: chama, error: fetchError } = await supabase
            .from('chamas')
            .select('*, members:chama_members(*)')
            .eq('id', chamaId)
            .single();

        if (fetchError || !chama) {
            return { success: false, error: 'Chama not found' };
        }

        if (chama.status !== 'draft') {
            return { success: false, error: `Invalid state: expected 'draft', got '${chama.status}'` };
        }

        // Validation: Check minimum members
        const activeMembers = chama.members.filter((m: ChamaMember) => m.status === 'active' || m.status === 'pending');
        if (activeMembers.length < 2) {
            return { success: false, error: 'Minimum 2 members required to activate' };
        }

        // Assign payout order if not already assigned
        const membersWithoutOrder = chama.members.filter((m: ChamaMember) => !m.payout_order);
        if (membersWithoutOrder.length > 0) {
            const orderResult = await this.assignPayoutOrder(chamaId, chama.payout_method);
            if (!orderResult.success) {
                return { success: false, error: orderResult.error };
            }
        }

        // Update chama status and lock start date
        const { error: updateError } = await supabase
            .from('chamas')
            .update({
                status: 'active',
                start_date: new Date().toISOString()
            })
            .eq('id', chamaId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        // Log activation to audit trail
        const { AuditLogger } = await import('./audit-logger');
        await AuditLogger.logStateTransition('chama', chamaId, 'draft', 'active', actorUserId, 'Chama activated');

        return { success: true, newState: 'active' };
    }

    /**
     * Assign payout order to members
     */
    private static async assignPayoutOrder(chamaId: number, method: string): Promise<{ success: boolean; error?: string }> {
        const { data: members, error } = await supabase
            .from('chama_members')
            .select('*')
            .eq('chama_id', chamaId)
            .in('status', ['active', 'pending']);

        if (error || !members) {
            return { success: false, error: 'Failed to fetch members' };
        }

        let orderedMembers = [...members];

        if (method === 'random') {
            // Shuffle using Fisher-Yates algorithm
            for (let i = orderedMembers.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [orderedMembers[i], orderedMembers[j]] = [orderedMembers[j], orderedMembers[i]];
            }
        }
        // For 'fixed' method, keep the order as-is (can be customized by admin)

        // Assign payout_order
        for (let i = 0; i < orderedMembers.length; i++) {
            const { error: updateError } = await supabase
                .from('chama_members')
                .update({ payout_order: i + 1 })
                .eq('id', orderedMembers[i].id);

            if (updateError) {
                return { success: false, error: `Failed to assign order to member ${orderedMembers[i].id}` };
            }
        }

        return { success: true };
    }

    /**
     * Pause a chama (Active → Paused)
     * Triggered by majority vote, admin action, or system risk detection
     */
    static async pause(chamaId: number, actorUserId: string, reason: string): Promise<ChamaStateTransitionResult> {
        const { data: chama, error: fetchError } = await supabase
            .from('chamas')
            .select('status')
            .eq('id', chamaId)
            .single();

        if (fetchError || !chama) {
            return { success: false, error: 'Chama not found' };
        }

        if (chama.status !== 'active') {
            return { success: false, error: `Invalid state: expected 'active', got '${chama.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chamas')
            .update({ status: 'paused' })
            .eq('id', chamaId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        // Log pause to audit trail
        const { AuditLogger } = await import('./audit-logger');
        await AuditLogger.logStateTransition('chama', chamaId, 'active', 'paused', actorUserId, reason);

        return { success: true, newState: 'paused' };
    }

    /**
     * Resume a chama (Paused → Active)
     */
    static async resume(chamaId: number, actorUserId: string): Promise<ChamaStateTransitionResult> {
        const { data: chama, error: fetchError } = await supabase
            .from('chamas')
            .select('status')
            .eq('id', chamaId)
            .single();

        if (fetchError || !chama) {
            return { success: false, error: 'Chama not found' };
        }

        if (chama.status !== 'paused') {
            return { success: false, error: `Invalid state: expected 'paused', got '${chama.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chamas')
            .update({ status: 'active' })
            .eq('id', chamaId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        // Log resume to audit trail
        const { AuditLogger } = await import('./audit-logger');
        await AuditLogger.logStateTransition('chama', chamaId, 'paused', 'active', actorUserId, 'Chama resumed');

        return { success: true, newState: 'active' };
    }

    /**
     * Freeze a chama (Active/Paused → Frozen)
     * Emergency action for risk/compliance issues
     */
    static async freeze(chamaId: number, actorUserId: string, reason: string): Promise<ChamaStateTransitionResult> {
        const { data: chama, error: fetchError } = await supabase
            .from('chamas')
            .select('status')
            .eq('id', chamaId)
            .single();

        if (fetchError || !chama) {
            return { success: false, error: 'Chama not found' };
        }

        if (chama.status !== 'active' && chama.status !== 'paused') {
            return { success: false, error: `Cannot freeze from state: ${chama.status}` };
        }

        const { error: updateError } = await supabase
            .from('chamas')
            .update({ status: 'frozen' })
            .eq('id', chamaId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        // Log freeze to audit trail
        const { AuditLogger } = await import('./audit-logger');
        await AuditLogger.logStateTransition('chama', chamaId, chama.status, 'frozen', actorUserId, reason);

        return { success: true, newState: 'frozen' };
    }

    /**
     * Unfreeze a chama (Frozen → Active)
     * Requires admin approval
     */
    static async unfreeze(chamaId: number, adminUserId: string): Promise<ChamaStateTransitionResult> {
        const { data: chama, error: fetchError } = await supabase
            .from('chamas')
            .select('status')
            .eq('id', chamaId)
            .single();

        if (fetchError || !chama) {
            return { success: false, error: 'Chama not found' };
        }

        if (chama.status !== 'frozen') {
            return { success: false, error: `Invalid state: expected 'frozen', got '${chama.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chamas')
            .update({ status: 'active' })
            .eq('id', chamaId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        // Log unfreeze to audit trail
        const { AuditLogger } = await import('./audit-logger');
        await AuditLogger.logStateTransition('chama', chamaId, 'frozen', 'active', adminUserId, 'Chama unfrozen by admin');

        return { success: true, newState: 'active' };
    }

    /**
     * Complete a chama (Active → Completed)
     * Triggered when final payout is executed
     */
    static async complete(chamaId: number, systemUserId: string): Promise<ChamaStateTransitionResult> {
        const { data: chama, error: fetchError } = await supabase
            .from('chamas')
            .select('status')
            .eq('id', chamaId)
            .single();

        if (fetchError || !chama) {
            return { success: false, error: 'Chama not found' };
        }

        if (chama.status !== 'active') {
            return { success: false, error: `Invalid state: expected 'active', got '${chama.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chamas')
            .update({ status: 'completed' })
            .eq('id', chamaId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        // Log completion to audit trail
        const { AuditLogger } = await import('./audit-logger');
        await AuditLogger.logStateTransition('chama', chamaId, 'active', 'completed', systemUserId, 'All payouts completed');

        return { success: true, newState: 'completed' };
    }

    /**
     * Check if chama can accept contributions
     */
    static async canAcceptContributions(chamaId: number): Promise<boolean> {
        const { data: chama } = await supabase
            .from('chamas')
            .select('status')
            .eq('id', chamaId)
            .single();

        return chama?.status === 'active';
    }

    /**
     * Check if chama can process payouts
     */
    static async canProcessPayouts(chamaId: number): Promise<boolean> {
        const { data: chama } = await supabase
            .from('chamas')
            .select('status')
            .eq('id', chamaId)
            .single();

        return chama?.status === 'active';
    }

    /**
     * Check if chama rules are locked (cannot be edited)
     */
    static async areRulesLocked(chamaId: number): Promise<boolean> {
        const { data: chama } = await supabase
            .from('chamas')
            .select('status')
            .eq('id', chamaId)
            .single();

        // Rules are locked once chama is active or beyond
        return chama?.status !== 'draft';
    }
}
