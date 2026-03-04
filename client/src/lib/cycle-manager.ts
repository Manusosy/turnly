import { supabase } from '@/lib/supabase';
import { MemberStateMachine } from './member-state-machine';

export interface CycleInfo {
    chamaId: number;
    currentCycle: number;
    startDate: Date;
    endDate: Date;
    frequency: 'daily' | 'weekly' | 'monthly';
}

/**
 * Cycle Management Service
 * Handles contribution cycles and windows
 */
export class CycleManager {

    /**
     * Get current cycle number for a chama
     */
    static async getCurrentCycle(chamaId: number): Promise<number> {
        const { data: chama } = await supabase
            .from('chamas')
            .select('start_date, frequency')
            .eq('id', chamaId)
            .single();

        if (!chama || !chama.start_date) {
            return 1; // Default to cycle 1 if not started
        }

        const startDate = new Date(chama.start_date);
        const now = new Date();
        const daysSinceStart = Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

        let cycleNumber = 1;

        switch (chama.frequency) {
            case 'daily':
                cycleNumber = daysSinceStart + 1;
                break;
            case 'weekly':
                cycleNumber = Math.floor(daysSinceStart / 7) + 1;
                break;
            case 'monthly':
                cycleNumber = Math.floor(daysSinceStart / 30) + 1;
                break;
        }

        return Math.max(1, cycleNumber);
    }

    /**
     * Get cycle window dates
     */
    static async getCycleWindow(chamaId: number, cycleNumber: number): Promise<{ start: Date; end: Date } | null> {
        const { data: chama } = await supabase
            .from('chamas')
            .select('start_date, frequency')
            .eq('id', chamaId)
            .single();

        if (!chama || !chama.start_date) {
            return null;
        }

        const startDate = new Date(chama.start_date);
        let cycleStart = new Date(startDate);
        let cycleEnd = new Date(startDate);

        const cycleOffset = cycleNumber - 1;

        switch (chama.frequency) {
            case 'daily':
                cycleStart.setDate(startDate.getDate() + cycleOffset);
                cycleEnd.setDate(cycleStart.getDate() + 1);
                break;
            case 'weekly':
                cycleStart.setDate(startDate.getDate() + (cycleOffset * 7));
                cycleEnd.setDate(cycleStart.getDate() + 7);
                break;
            case 'monthly':
                cycleStart.setMonth(startDate.getMonth() + cycleOffset);
                cycleEnd.setMonth(cycleStart.getMonth() + 1);
                break;
        }

        return { start: cycleStart, end: cycleEnd };
    }

    /**
     * Check if contribution window is open
     */
    static async isContributionWindowOpen(chamaId: number, cycleNumber: number): Promise<boolean> {
        const window = await this.getCycleWindow(chamaId, cycleNumber);
        if (!window) return false;

        const now = new Date();
        return now >= window.start && now <= window.end;
    }

    /**
     * Check if contribution window is closed
     */
    static async isContributionWindowClosed(chamaId: number, cycleNumber: number): Promise<boolean> {
        const window = await this.getCycleWindow(chamaId, cycleNumber);
        if (!window) return false;

        const now = new Date();
        return now > window.end;
    }

    /**
     * Get members who missed contribution for a cycle
     */
    static async getMissedContributions(chamaId: number, cycleNumber: number): Promise<number[]> {
        // Get all active/late members
        const { data: members } = await supabase
            .from('chama_members')
            .select('id')
            .eq('chama_id', chamaId)
            .in('status', ['active', 'late']);

        if (!members) return [];

        // Get contributions for this cycle
        const { data: contributions } = await supabase
            .from('contributions')
            .select('member_id')
            .eq('chama_id', chamaId)
            .eq('cycle_number', cycleNumber)
            .eq('status', 'paid');

        const contributedMemberIds = new Set(contributions?.map(c => c.member_id) || []);

        // Return members who didn't contribute
        return members
            .filter(m => !contributedMemberIds.has(m.id))
            .map(m => m.id);
    }

    /**
     * Process missed contributions (update member states)
     */
    static async processMissedContributions(chamaId: number, cycleNumber: number): Promise<void> {
        const missedMemberIds = await this.getMissedContributions(chamaId, cycleNumber);

        for (const memberId of missedMemberIds) {
            const { data: member } = await supabase
                .from('chama_members')
                .select('status')
                .eq('id', memberId)
                .single();

            if (member?.status === 'active') {
                // Transition to late
                await MemberStateMachine.activeToLate(memberId, 'system', cycleNumber);
            } else if (member?.status === 'late') {
                // Check grace period (simplified for MVP - assume 1 cycle grace)
                // In production, this would check actual grace period configuration
                await MemberStateMachine.lateToDefaulted(memberId, 'system', 1);
            }
        }
    }

    /**
     * Validate contribution for cycle
     */
    static async validateContribution(
        chamaId: number,
        memberId: number,
        amount: number,
        cycleNumber?: number
    ): Promise<{ valid: boolean; error?: string; cycleNumber?: number }> {
        // Get chama details
        const { data: chama } = await supabase
            .from('chamas')
            .select('amount, status')
            .eq('id', chamaId)
            .single();

        if (!chama) {
            return { valid: false, error: 'Chama not found' };
        }

        if (chama.status !== 'active') {
            return { valid: false, error: 'Chama is not active' };
        }

        // Validate amount
        if (amount !== chama.amount) {
            return { valid: false, error: `Invalid amount: expected ${chama.amount}, got ${amount}` };
        }

        // Get current cycle if not provided
        const currentCycle = cycleNumber || await this.getCurrentCycle(chamaId);

        // Check if window is open
        const windowOpen = await this.isContributionWindowOpen(chamaId, currentCycle);
        if (!windowOpen) {
            return { valid: false, error: 'Contribution window is closed for this cycle' };
        }

        // Check for duplicate contribution
        const { data: existing } = await supabase
            .from('contributions')
            .select('id')
            .eq('chama_id', chamaId)
            .eq('member_id', memberId)
            .eq('cycle_number', currentCycle)
            .eq('status', 'paid')
            .maybeSingle();

        if (existing) {
            return { valid: false, error: 'Contribution already made for this cycle' };
        }

        // Check member can contribute
        const canContribute = await MemberStateMachine.canContribute(memberId);
        if (!canContribute) {
            return { valid: false, error: 'Member cannot contribute in current state' };
        }

        return { valid: true, cycleNumber: currentCycle };
    }
}
