import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertChama } from "@shared/routes";

export function useChamas() {
  return useQuery({
    queryKey: [api.chamas.list.path],
    queryFn: async () => {
      const res = await fetch(api.chamas.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch chamas");
      return api.chamas.list.responses[200].parse(await res.json());
    },
  });
}

export function useChama(id: number) {
  return useQuery({
    queryKey: [api.chamas.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      const url = buildUrl(api.chamas.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch chama details");
      return api.chamas.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateChama() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertChama, "ownerId">) => {
      const res = await fetch(api.chamas.create.path, {
        method: api.chamas.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create chama");
      }
      return api.chamas.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.chamas.list.path] });
    },
  });
}

export function useJoinChama() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (chamaId: number) => {
      const url = buildUrl(api.chamas.join.path, { id: chamaId });
      const res = await fetch(url, { 
        method: api.chamas.join.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to join chama");
      return api.chamas.join.responses[200].parse(await res.json());
    },
    onSuccess: (_, chamaId) => {
      queryClient.invalidateQueries({ queryKey: [api.chamas.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.chamas.get.path, chamaId] });
    },
  });
}

export function useContribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ chamaId, amount, phoneNumber }: { chamaId: number; amount: number; phoneNumber: string }) => {
      const url = buildUrl(api.chamas.contribute.path, { id: chamaId });
      const res = await fetch(url, {
        method: api.chamas.contribute.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, phoneNumber }),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Contribution failed");
      }
      return api.chamas.contribute.responses[200].parse(await res.json());
    },
    onSuccess: (_, { chamaId }) => {
      queryClient.invalidateQueries({ queryKey: [api.chamas.get.path, chamaId] });
    },
  });
}
