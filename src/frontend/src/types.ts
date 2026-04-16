// Re-export all backend types
export {
  AccountStatus,
  OrderSide,
  OrderStatus,
  OrderType,
  Phase,
  Timeframe,
} from "./backend";

export type {
  TradingAccountView,
  PhaseProgress,
  PositionView,
  OrderView,
  ClosedTrade,
  Candle,
  PlaceOrderRequest,
  EditPositionRequest,
  ClosePositionRequest,
  AccountId,
  PositionId,
  OrderId,
  Timestamp,
} from "./backend";

// UI-only derived types
export type PhaseBadgeVariant =
  | "phase1"
  | "phase2"
  | "funded"
  | "pending"
  | "failed";

export interface NavItem {
  label: string;
  path: string;
  icon: string;
}
