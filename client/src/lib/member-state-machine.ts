import { supabase } from '@/lib/supabase';
import type { ChamaMember } from '@shared/schema';

// Member state type
export type MemberState = 'invited' | 'pending' | 'active' | 'late' | 'defaulted' | 'removed' | 'completed';

// State transition result
export interface StateTransitionResult {
    success: boolean;
    newState?: MemberState;
    error?: string;
    logId?: number;
}

/**
 * Member State Machine Service
 * Implements the enterprise member state machine with strict transition rules
 */
export class MemberStateMachine {

    /**
     * Validates if a state transition is allowed
     */
    private static isValidTransition(from: MemberState, to: MemberState): boolean {
        const validTransitions: Record<MemberState, MemberState[]> = {
            'invited': ['pending'],
            'pending': ['active'],
            'active': ['late', 'completed'],
            'late': ['active', 'defaulted'],
            'defaulted': ['removed'],
            'removed': [], // Terminal state
            'completed': [], // Terminal state
        };

        return validTransitions[from]?.includes(to) ?? false;
    }

    /**
     * Transition member from Invited to Pending
     * Triggered when user accepts invite
     */
    static async invitedToPending(memberId: number, userId: string): Promise<StateTransitionResult> {
        const { data: member, error: fetchError } = await supabase
            .from('chama_members')
            .select('*')
            .eq('id', memberId)
            .single();

        if (fetchError || !member) {
            return { success: false, error: 'Member not found' };
        }

        if (member.status !== 'invited') {
            return { success: false, error: `Invalid state: expected 'invited', got '${member.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chama_members')
            .update({ status: 'pending' })
            .eq('id', memberId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        await this.logTransition(memberId, 'invited', 'pending', userId, 'User accepted invitation');

        return { success: true, newState: 'pending' };
    }

    /**
     * Transition member from Pending to Active
     * Triggered when first contribution is confirmed
     */
    static async pendingToActive(memberId: number, userId: string, contributionId?: number): Promise<StateTransitionResult> {
        const { data: member, error: fetchError } = await supabase
            .from('chama_members')
            .select('*')
            .eq('id', memberId)
            .single();

        if (fetchError || !member) {
            return { success: false, error: 'Member not found' };
        }

        if (member.status !== 'pending') {
            return { success: false, error: `Invalid state: expected 'pending', got '${member.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chama_members')
            .update({ status: 'active' })
            .eq('id', memberId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        const reason = contributionId
            ? `First contribution confirmed (ID: ${contributionId})`
            : 'First contribution confirmed';

        await this.logTransition(memberId, 'pending', 'active', userId, reason);

        return { success: true, newState: 'active' };
    }

    /**
     * Transition member from Active to Late
     * Triggered when contribution is missed but within grace period
     */
    static async activeToLate(memberId: number, systemUserId: string, missedCycle: number): Promise<StateTransitionResult> {
        const { data: member, error: fetchError } = await supabase
            .from('chama_members')
            .select('*')
            .eq('id', memberId)
            .single();

        if (fetchError || !member) {
            return { success: false, error: 'Member not found' };
        }

        if (member.status !== 'active') {
            return { success: false, error: `Invalid state: expected 'active', got '${member.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chama_members')
            .update({ status: 'late' })
            .eq('id', memberId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        await this.logTransition(
            memberId,
            'active',
            'late',
            systemUserId,
            `Missed contribution for cycle ${missedCycle}, grace period active`
        );

        return { success: true, newState: 'late' };
    }

    /**
     * Transition member from Late to Active
     * Triggered when late contribution is paid
     */
    static async lateToActive(memberId: number, userId: string, contributionId: number): Promise<StateTransitionResult> {
        const { data: member, error: fetchError } = await supabase
            .from('chama_members')
            .select('*')
            .eq('id', memberId)
            .single();

        if (fetchError || !member) {
            return { success: false, error: 'Member not found' };
        }

        if (member.status !== 'late') {
            return { success: false, error: `Invalid state: expected 'late', got '${member.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chama_members')
            .update({ status: 'active' })
            .eq('id', memberId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        await this.logTransition(
            memberId,
            'late',
            'active',
            userId,
            `Late contribution paid (ID: ${contributionId})`
        );

        return { success: true, newState: 'active' };
    }

    /**
     * Transition member from Late to Defaulted
     * Triggered when grace period expires
     */
    static async lateToDefaulted(memberId: number, systemUserId: string, missedPayments: number): Promise<StateTransitionResult> {
        const { data: member, error: fetchError } = await supabase
            .from('chama_members')
            .select('*')
            .eq('id', memberId)
            .single();

        if (fetchError || !member) {
            return { success: false, error: 'Member not found' };
        }

        if (member.status !== 'late') {
            return { success: false, error: `Invalid state: expected 'late', got '${member.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chama_members')
            .update({ status: 'defaulted' })
            .eq('id', memberId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        await this.logTransition(
            memberId,
            'late',
            'defaulted',
            systemUserId,
            `Grace period expired. Total missed payments: ${missedPayments}`
        );

        return { success: true, newState: 'defaulted' };
    }

    /**
     * Transition member from Defaulted to Removed
     * Triggered by system or admin action
     */
    static async defaultedToRemoved(memberId: number, actorUserId: string, reason: string): Promise<StateTransitionResult> {
        const { data: member, error: fetchError } = await supabase
            .from('chama_members')
            .select('*')
            .eq('id', memberId)
            .single();

        if (fetchError || !member) {
            return { success: false, error: 'Member not found' };
        }

        if (member.status !== 'defaulted') {
            return { success: false, error: `Invalid state: expected 'defaulted', got '${member.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chama_members')
            .update({ status: 'removed' })
            .eq('id', memberId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        await this.logTransition(memberId, 'defaulted', 'removed', actorUserId, reason);

        return { success: true, newState: 'removed' };
    }

    /**
     * Transition member from Active to Completed
     * Triggered when member receives payout
     */
    static async activeToCompleted(memberId: number, systemUserId: string, payoutId: number): Promise<StateTransitionResult> {
        const { data: member, error: fetchError } = await supabase
            .from('chama_members')
            .select('*')
            .eq('id', memberId)
            .single();

        if (fetchError || !member) {
            return { success: false, error: 'Member not found' };
        }

        if (member.status !== 'active') {
            return { success: false, error: `Invalid state: expected 'active', got '${member.status}'` };
        }

        const { error: updateError } = await supabase
            .from('chama_members')
            .update({
                status: 'completed',
                payout_received: true
            })
            .eq('id', memberId);

        if (updateError) {
            return { success: false, error: updateError.message };
        }

        await this.logTransition(
            memberId,
            'active',
            'completed',
            systemUserId,
            `Payout received (ID: ${payoutId})`
        );

        return { success: true, newState: 'completed' };
    }

    /**
     * Log state transition for audit trail
     * Note: This will need the audit_log table to be created
     */
    private static async logTransition(
        memberId: number,
        fromState: MemberState,
        toState: MemberState,
        actorUserId: string,
        reason: string
    ): Promise<void> {
        // Import audit logger dynamically to avoid circular dependencies
        const { AuditLogger } = await import('./audit-logger');

        await AuditLogger.logStateTransition(
            'member',
            memberId,
            fromState,
            toState,
            actorUserId,
            reason
        );
    }

    /**
     * Get current member state
     */
    static async getCurrentState(memberId: number): Promise<MemberState | null> {
        const { data: member, error } = await supabase
            .from('chama_members')
            .select('status')
            .eq('id', memberId)
            .single();

        if (error || !member) {
            return null;
        }

        return member.status as MemberState;
    }

    /**
     * Check if member is eligible for payout
     */
    static async isEligibleForPayout(memberId: number): Promise<boolean> {
        const state = await this.getCurrentState(memberId);
        return state === 'active';
    }

    /**
     * Check if member can make contributions
     */
    static async canContribute(memberId: number): Promise<boolean> {
        const state = await this.getCurrentState(memberId);
        return state === 'active' || state === 'late' || state === 'pending';
    }
}
