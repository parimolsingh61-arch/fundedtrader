import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";

export function useCurrentPrice() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<number>({
    queryKey: ["currentPrice"],
    queryFn: async () => {
      if (!actor) return 0;
      return actor.getCurrentPrice();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5_000,
    staleTime: 4_000,
  });
}
