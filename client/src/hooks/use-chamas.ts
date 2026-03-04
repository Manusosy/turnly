import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Chama, InsertChama, ChamaMember } from "@shared/schema";

const mapChama = (chama: any): Chama => ({
  id: chama.id,
  name: chama.name,
  description: chama.description,
  amount: chama.amount,
  frequency: chama.frequency,
  maxMembers: chama.max_members,
  durationCycles: chama.duration_cycles,
  payoutMethod: chama.payout_method,
  status: chama.status,
  startDate: chama.start_date ? new Date(chama.start_date) : null,
  ownerId: chama.owner_id,
  chairpersonId: chama.chairperson_id,
  treasurerId: chama.treasurer_id,
  createdAt: chama.created_at ? new Date(chama.created_at) : null,
});

export function useChamas() {
  return useQuery({
    queryKey: ["chamas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chamas")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      return (data as any[]).map(mapChama);
    },
  });
}

export function useChama(id: number) {
  return useQuery({
    queryKey: ["chama", id],
    enabled: !!id,
    queryFn: async () => {
      const { data: chama, error: chamaError } = await supabase
        .from("chamas")
        .select("*")
        .eq("id", id)
        .single();

      if (chamaError) throw chamaError;

      const { data: members, error: membersError } = await supabase
        .from("chama_members")
        .select("*, user:users(*)")
        .eq("chama_id", id);

      if (membersError) throw membersError;

      const { data: contributions, error: contributionsError } = await supabase
        .from("contributions")
        .select("*")
        .eq("chama_id", id);

      if (contributionsError) throw contributionsError;

      return {
        ...mapChama(chama),
        members: (members || []).map(m => ({
          ...m,
          userId: m.user_id,
          chamaId: m.chama_id,
          joinDate: m.join_date ? new Date(m.join_date) : null,
          payoutOrder: m.payout_order,
          totalContributed: m.total_contributed,
          payoutReceived: m.payout_received,
          user: {
            ...m.user,
            firstName: m.user.first_name,
            lastName: m.user.last_name,
            profileImageUrl: m.user.avatar_url
          }
        })),
        contributions: (contributions || []).map(c => ({
          ...c,
          chamaId: c.chama_id,
          memberId: c.member_id,
          cycleNumber: c.cycle_number,
          transactionId: c.transaction_id,
          paidAt: c.paid_at ? new Date(c.paid_at) : null
        })),
        payouts: []
      };
    },
  });
}

export function useCreateChama() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertChama, "ownerId">) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data: chama, error } = await supabase
        .from("chamas")
        .insert({
          name: data.name,
          description: data.description,
          amount: data.amount,
          frequency: data.frequency,
          max_members: data.maxMembers,
          duration_cycles: data.durationCycles,
          payout_method: data.payoutMethod,
          owner_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Add owner as first member
      const { error: memberError } = await supabase
        .from("chama_members")
        .insert({
          chama_id: chama.id,
          user_id: user.id,
          payout_order: 1,
          role: 'chairperson'
        });

      if (memberError) throw memberError;

      return mapChama(chama);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chamas"] });
    },
  });
}

export function useJoinChama() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (chamaId: number) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data: existing, error: checkError } = await supabase
        .from("chama_members")
        .select("*")
        .eq("chama_id", chamaId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (checkError) throw checkError;
      if (existing) throw new Error("Already a member");

      const { data: member, error } = await supabase
        .from("chama_members")
        .insert({
          chama_id: chamaId,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return member as ChamaMember;
    },
    onSuccess: (_, chamaId) => {
      queryClient.invalidateQueries({ queryKey: ["chamas"] });
      queryClient.invalidateQueries({ queryKey: ["chama", chamaId] });
    },
  });
}

export function useContribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ chamaId, amount, phoneNumber }: { chamaId: number; amount: number; phoneNumber: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Get member with user details
      const { data: member, error: memberError } = await supabase
        .from("chama_members")
        .select(`
          *,
          user:users!chama_members_user_id_fkey (
            id,
            email,
            first_name,
            last_name
          )
        `)
        .eq("chama_id", chamaId)
        .eq("user_id", user.id)
        .single();

      if (memberError) throw new Error("Not a member");

      // Get chama details
      const { data: chama, error: chamaError } = await supabase
        .from("chamas")
        .select("*")
        .eq("id", chamaId)
        .single();

      if (chamaError) throw new Error("Chama not found");

      // Create contribution with paid_at timestamp
      const { data: contribution, error } = await supabase
        .from("contributions")
        .insert({
          chama_id: chamaId,
          member_id: member.id,
          cycle_number: 1,
          amount,
          transaction_id: `SUPA_${Date.now()}`,
          status: 'paid',
          paid_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      // Update member's total contributed
      await supabase
        .from("chama_members")
        .update({
          total_contributed: (member.total_contributed || 0) + amount
        })
        .eq("id", member.id);

      // Return full contribution data for receipt
      return {
        success: true,
        message: "Contribution received",
        transactionId: contribution.transaction_id,
        contribution: {
          ...contribution,
          member: {
            ...member,
            user: {
              firstName: member.user.first_name || '',
              lastName: member.user.last_name || '',
              email: member.user.email || ''
            }
          },
          chama
        }
      };
    },
    onSuccess: (_, { chamaId }) => {
      queryClient.invalidateQueries({ queryKey: ["chama", chamaId] });
    },
  });
}
