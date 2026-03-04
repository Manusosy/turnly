import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { ChamaStateMachine } from "@/lib/chama-state-machine";
import { MemberStateMachine } from "@/lib/member-state-machine";
import { PayoutEngine } from "@/lib/payout-engine";

/**
 * Hook for activating a chama
 */
export function useActivateChama() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ chamaId, userId }: { chamaId: number; userId: string }) => {
            const result = await ChamaStateMachine.activate(chamaId, userId);

            if (!result.success) {
                throw new Error(result.error);
            }

            return result;
        },
        onSuccess: (_, { chamaId }) => {
            queryClient.invalidateQueries({ queryKey: ["chama", chamaId] });
            queryClient.invalidateQueries({ queryKey: ["chamas"] });
        },
    });
}

/**
 * Hook for pausing a chama
 */
export function usePauseChama() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ chamaId, userId, reason }: { chamaId: number; userId: string; reason: string }) => {
            const result = await ChamaStateMachine.pause(chamaId, userId, reason);

            if (!result.success) {
                throw new Error(result.error);
            }

            return result;
        },
        onSuccess: (_, { chamaId }) => {
            queryClient.invalidateQueries({ queryKey: ["chama", chamaId] });
        },
    });
}

/**
 * Hook for resuming a chama
 */
export function useResumeChama() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ chamaId, userId }: { chamaId: number; userId: string }) => {
            const result = await ChamaStateMachine.resume(chamaId, userId);

            if (!result.success) {
                throw new Error(result.error);
            }

            return result;
        },
        onSuccess: (_, { chamaId }) => {
            queryClient.invalidateQueries({ queryKey: ["chama", chamaId] });
        },
    });
}

/**
 * Hook for freezing a chama (admin only)
 */
export function useFreezeChama() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ chamaId, userId, reason }: { chamaId: number; userId: string; reason: string }) => {
            const result = await ChamaStateMachine.freeze(chamaId, userId, reason);

            if (!result.success) {
                throw new Error(result.error);
            }

            return result;
        },
        onSuccess: (_, { chamaId }) => {
            queryClient.invalidateQueries({ queryKey: ["chama", chamaId] });
        },
    });
}

/**
 * Hook for unfreezing a chama (admin only)
 */
export function useUnfreezeChama() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ chamaId, userId }: { chamaId: number; userId: string }) => {
            const result = await ChamaStateMachine.unfreeze(chamaId, userId);

            if (!result.success) {
                throw new Error(result.error);
            }

            return result;
        },
        onSuccess: (_, { chamaId }) => {
            queryClient.invalidateQueries({ queryKey: ["chama", chamaId] });
        },
    });
}

/**
 * Hook for removing a member (admin only)
 */
export function useRemoveMember() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ memberId, userId, reason }: { memberId: number; userId: string; reason: string }) => {
            // First get member to check state
            const { data: member } = await supabase
                .from('chama_members')
                .select('status, chama_id')
                .eq('id', memberId)
                .single();

            if (!member) {
                throw new Error('Member not found');
            }

            if (member.status !== 'defaulted') {
                throw new Error('Can only remove members in defaulted state');
            }

            const result = await MemberStateMachine.defaultedToRemoved(memberId, userId, reason);

            if (!result.success) {
                throw new Error(result.error);
            }

            return { ...result, chamaId: member.chama_id };
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["chama", data.chamaId] });
        },
    });
}

/**
 * Hook for generating payout request
 */
export function useGeneratePayoutRequest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ chamaId, cycleNumber }: { chamaId: number; cycleNumber: number }) => {
            const result = await PayoutEngine.generatePayoutRequest(chamaId, cycleNumber);

            if (!result.success) {
                throw new Error(result.error || result.skipReason);
            }

            return result;
        },
        onSuccess: (_, { chamaId }) => {
            queryClient.invalidateQueries({ queryKey: ["chama", chamaId] });
            queryClient.invalidateQueries({ queryKey: ["pending-payouts"] });
        },
    });
}

/**
 * Hook for executing payout (admin approval)
 */
export function useExecutePayout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ payoutId, adminUserId }: { payoutId: number; adminUserId: string }) => {
            const result = await PayoutEngine.executePayout(payoutId, adminUserId);

            if (!result.success) {
                throw new Error(result.error);
            }

            return result;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["pending-payouts"] });
            queryClient.invalidateQueries({ queryKey: ["chamas"] });
        },
    });
}

/**
 * Hook for getting pending payouts
 */
export function usePendingPayouts(chamaId?: number) {
    return useQuery({
        queryKey: chamaId ? ["pending-payouts", chamaId] : ["pending-payouts"],
        queryFn: async () => {
            return await PayoutEngine.getPendingPayouts(chamaId);
        },
    });
}

/**
 * Hook for getting payout history
 */
export function usePayoutHistory(chamaId: number) {
    return useQuery({
        queryKey: ["payout-history", chamaId],
        enabled: !!chamaId,
        queryFn: async () => {
            return await PayoutEngine.getPayoutHistory(chamaId);
        },
    });
}

/**
 * Hook for getting platform configuration
 */
export function usePlatformConfig() {
    return useQuery({
        queryKey: ["platform-config"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('platform_config')
                .select('*')
                .single();

            if (error) throw error;
            return data;
        },
    });
}

/**
 * Hook for updating platform configuration
 */
export function useUpdatePlatformConfig() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: { commission_rate: number }) => {
            const { data, error } = await supabase
                .from('platform_config')
                .update({
                    commission_rate: payload.commission_rate,
                    updated_at: new Date().toISOString()
                })
                .eq('id', 1) // Assuming single config row with ID 1
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["platform-config"] });
        },
    });
}
/**
 * Hook for getting all platform contributions (admin oversight)
 */
export function useAllContributions() {
    return useQuery({
        queryKey: ["admin-contributions"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('contributions')
                .select(`
                    *,
                    chama:chamas(name),
                    member:chama_members(
                        user:profiles(full_name)
                    )
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data;
        },
    });
}

/**
 * Hook for getting all platform penalties (admin oversight)
 */
export function useAllPenalties() {
    return useQuery({
        queryKey: ["admin-penalties"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('penalties')
                .select(`
                    *,
                    chama:chamas(name),
                    member:chama_members(
                        user:profiles(full_name)
                    )
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data;
        },
    });
}

/**
 * Hook for getting all platform payouts (global ledger)
 */
export function useAllPayouts() {
    return useQuery({
        queryKey: ["admin-payouts"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('payouts')
                .select(`
                    *,
                    chama:chamas(name),
                    member:chama_members(
                        user:profiles(full_name)
                    )
                `)
                .order('paid_at', { ascending: false });

            if (error) throw error;
            return data;
        },
    });
}

/**
 * Hook for getting system audit logs (admin oversight)
 */
export function useAuditLogs() {
    return useQuery({
        queryKey: ["admin-audit-logs"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('audit_log')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(100);

            if (error) throw error;
            return data;
        },
    });
}

/**
 * Hook for getting all system risk flags (admin oversight)
 */
export function useRiskFlags() {
    return useQuery({
        queryKey: ["admin-risk-flags"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('risk_flags')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data;
        },
    });
}
