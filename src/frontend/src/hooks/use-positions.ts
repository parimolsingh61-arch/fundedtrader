import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  ClosePositionRequest,
  ClosedTrade,
  EditPositionRequest,
  OrderView,
  PlaceOrderRequest,
  PositionView,
} from "../types";

export function useOpenPositions() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<PositionView[]>({
    queryKey: ["openPositions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOpenPositions();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5_000,
  });
}

export function usePlaceOrder() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation<OrderView, Error, PlaceOrderRequest>({
    mutationFn: async (req) => {
      if (!actor) throw new Error("No actor");
      return actor.placeOrder(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openPositions"] });
      queryClient.invalidateQueries({ queryKey: ["myAccount"] });
      queryClient.invalidateQueries({ queryKey: ["orderHistory"] });
    },
  });
}

export function useClosePosition() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation<ClosedTrade, Error, ClosePositionRequest>({
    mutationFn: async (req) => {
      if (!actor) throw new Error("No actor");
      return actor.closePosition(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openPositions"] });
      queryClient.invalidateQueries({ queryKey: ["myAccount"] });
      queryClient.invalidateQueries({ queryKey: ["closedTrades"] });
    },
  });
}

export function useEditPosition() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation<PositionView, Error, EditPositionRequest>({
    mutationFn: async (req) => {
      if (!actor) throw new Error("No actor");
      return actor.editPosition(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openPositions"] });
    },
  });
}

export function useOrderHistory() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<OrderView[]>({
    queryKey: ["orderHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOrderHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useClosedTrades() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<ClosedTrade[]>({
    queryKey: ["closedTrades"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getClosedTrades();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCandles(
  timeframe: import("../types").Timeframe,
  limit: bigint,
) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["candles", timeframe, limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCandles(timeframe, limit);
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}
