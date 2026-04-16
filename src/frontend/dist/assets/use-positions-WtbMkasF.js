import { Q as useActor, U as useQuery, V as useQueryClient, W as useMutation, Y as createActor } from "./index-DUL_dGSg.js";
function useOpenPositions() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["openPositions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOpenPositions();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5e3
  });
}
function usePlaceOrder() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (req) => {
      if (!actor) throw new Error("No actor");
      return actor.placeOrder(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openPositions"] });
      queryClient.invalidateQueries({ queryKey: ["myAccount"] });
      queryClient.invalidateQueries({ queryKey: ["orderHistory"] });
    }
  });
}
function useClosePosition() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (req) => {
      if (!actor) throw new Error("No actor");
      return actor.closePosition(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openPositions"] });
      queryClient.invalidateQueries({ queryKey: ["myAccount"] });
      queryClient.invalidateQueries({ queryKey: ["closedTrades"] });
    }
  });
}
function useCandles(timeframe, limit) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["candles", timeframe, limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCandles(timeframe, limit);
    },
    enabled: !!actor && !isFetching,
    staleTime: 3e4
  });
}
export {
  useCandles as a,
  useClosePosition as b,
  usePlaceOrder as c,
  useOpenPositions as u
};
