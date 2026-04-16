import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { TradingAccountView } from "../types";

export function useAccount() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<TradingAccountView | null>({
    queryKey: ["myAccount"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyAccount();
    },
    enabled: !!actor && !isFetching,
    staleTime: 10_000,
    refetchInterval: 15_000,
  });
}

export function useCreateAccount() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation<TradingAccountView, Error>({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.createTradingAccount();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myAccount"] });
    },
  });
}

export function usePhaseProgress() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["phaseProgress"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getPhaseProgress();
    },
    enabled: !!actor && !isFetching,
    staleTime: 10_000,
    refetchInterval: 15_000,
  });
}

export function useAdvancePhase() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation<TradingAccountView, Error>({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.advancePhase();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myAccount"] });
      queryClient.invalidateQueries({ queryKey: ["phaseProgress"] });
    },
  });
}
