import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export interface KYCData {
    userId: string;
    fullName: string;
    idNumber: string;
    kraPin?: string;
    dateOfBirth: string;
    phoneNumber: string;
    address?: string;
    signatureUrl?: string; // For Tier 2
    kycTier: number;
}

export function useSubmitKYC() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: KYCData) => {
            const { userId, ...updates } = data;

            // Determine verification status:
            // Tier 1 (Basic) -> Auto-verified (for MVP)
            // Tier 2 (Enhanced) -> Pending Admin Approval
            const isVerified = data.kycTier === 1;

            const { error } = await supabase
                .from("profiles")
                .upsert({
                    user_id: userId,
                    full_name: updates.fullName,
                    id_number: updates.idNumber,
                    kra_pin: updates.kraPin,
                    date_of_birth: updates.dateOfBirth,
                    phone_number: updates.phoneNumber,
                    address: updates.address,
                    signature_url: updates.signatureUrl,
                    kyc_tier: updates.kycTier,
                    is_verified: isVerified,
                });

            if (error) throw error;
            return { success: true };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["auth-user"] });
            queryClient.invalidateQueries({ queryKey: ["profile"] });
        },
    });
}

export function usePendingKYC() {
    return useQuery({
        queryKey: ["pending-kyc"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("kyc_tier", 2)
                .eq("is_verified", false);

            if (error) throw error;
            return data;
        },
    });
}

export function useApproveKYC() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userId, adminId }: { userId: string; adminId: string }) => {
            const { error } = await supabase
                .from("profiles")
                .update({
                    is_verified: true,
                    kyc_approved_by: adminId,
                    kyc_approved_at: new Date().toISOString(),
                })
                .eq("user_id", userId);

            if (error) throw error;
            return { success: true };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["pending-kyc"] });
        },
    });
}

export function useRejectKYC() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userId }: { userId: string }) => {
            // Reset to Tier 1 unverified or keeps as Tier 2 unverified? 
            // Let's reset to Tier 1 so they disappear from queue, effectively "rejecting" the Tier 2 upgrade
            const { error } = await supabase
                .from("profiles")
                .update({
                    kyc_tier: 1,
                    is_verified: false, // Or true if we want to fallback to basic? Let's keep false to force re-submission
                    kyc_approved_by: null,
                    kyc_approved_at: null
                })
                .eq("user_id", userId);

            if (error) throw error;
            return { success: true };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["pending-kyc"] });
        },
    });
}
