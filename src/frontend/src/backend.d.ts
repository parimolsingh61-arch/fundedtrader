import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PlaceOrderRequest {
    takeProfit?: number;
    side: OrderSide;
    orderType: OrderType;
    stopLoss?: number;
    entryPrice: number;
    lotSize: number;
    symbol: Symbol;
}
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type PositionId = bigint;
export interface EditPositionRequest {
    takeProfit?: number;
    positionId: PositionId;
    stopLoss?: number;
}
export type AccountId = bigint;
export interface ClosePositionRequest {
    positionId: PositionId;
    closePrice: number;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface Candle {
    low: number;
    high: number;
    close: number;
    open: number;
    time: Timestamp;
    volume: number;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export type Symbol = string;
export interface TradingAccountView {
    id: AccountId;
    status: AccountStatus;
    balance: number;
    paymentConfirmed: boolean;
    owner: UserId;
    createdAt: Timestamp;
    peakEquity: number;
    totalPnl: number;
    updatedAt: Timestamp;
    profitableDays: bigint;
    unrealizedPnl: number;
    startingBalance: number;
    dailyStartEquity: number;
    equity: number;
    phase: Phase;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface PhaseProgress {
    isDailyDrawdownViolated: boolean;
    currentDailyDrawdownPct: number;
    currentProfitPct: number;
    isTargetMet: boolean;
    profitTargetPct: number;
    currentDrawdownPct: number;
    dailyDrawdownPct: number;
    isDrawdownViolated: boolean;
    canAdvance: boolean;
    profitableDays: bigint;
    phase: Phase;
    minProfitableDays: bigint;
    maxDrawdownPct: number;
}
export type UserId = Principal;
export interface ClosedTrade {
    id: bigint;
    accountId: bigint;
    owner: UserId;
    side: OrderSide;
    closedAt: Timestamp;
    realizedPnl: number;
    closePrice: number;
    entryPrice: number;
    lotSize: number;
    symbol: Symbol;
    openedAt: Timestamp;
}
export interface PositionView {
    id: PositionId;
    currentPrice: number;
    accountId: bigint;
    owner: UserId;
    takeProfit?: number;
    side: OrderSide;
    orderId: OrderId;
    stopLoss?: number;
    entryPrice: number;
    unrealizedPnl: number;
    lotSize: number;
    symbol: Symbol;
    openedAt: Timestamp;
}
export type OrderId = bigint;
export interface OrderView {
    id: OrderId;
    status: OrderStatus;
    filledPrice?: number;
    accountId: bigint;
    owner: UserId;
    takeProfit?: number;
    side: OrderSide;
    orderType: OrderType;
    closedAt?: Timestamp;
    stopLoss?: number;
    entryPrice: number;
    lotSize: number;
    symbol: Symbol;
    openedAt: Timestamp;
}
export enum AccountStatus {
    Failed = "Failed",
    Passed = "Passed",
    PendingPayment = "PendingPayment",
    Active = "Active",
    Suspended = "Suspended"
}
export enum OrderSide {
    Buy = "Buy",
    Sell = "Sell"
}
export enum OrderStatus {
    Open = "Open",
    Closed = "Closed",
    Cancelled = "Cancelled",
    Pending = "Pending"
}
export enum OrderType {
    Market = "Market",
    Pending = "Pending"
}
export enum Phase {
    Phase1 = "Phase1",
    Phase2 = "Phase2",
    Funded = "Funded"
}
export enum Timeframe {
    D1 = "D1",
    H1 = "H1",
    H4 = "H4",
    W1 = "W1"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    advancePhase(): Promise<TradingAccountView>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    closePosition(req: ClosePositionRequest): Promise<ClosedTrade>;
    confirmAccountPayment(sessionId: string): Promise<TradingAccountView>;
    /**
     * / Alias used by frontend — delegates to createCheckoutSession.
     */
    createAccountCheckoutSession(successUrl: string, cancelUrl: string): Promise<string>;
    createCheckoutSession(successUrl: string, cancelUrl: string): Promise<string>;
    createTradingAccount(): Promise<TradingAccountView>;
    editPosition(req: EditPositionRequest): Promise<PositionView>;
    getAccount(accountId: bigint): Promise<TradingAccountView | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCandles(timeframe: Timeframe, limit: bigint): Promise<Array<Candle>>;
    getClosedTrades(): Promise<Array<ClosedTrade>>;
    getCurrentPrice(): Promise<number>;
    getMyAccount(): Promise<TradingAccountView | null>;
    getOpenPositions(): Promise<Array<PositionView>>;
    /**
     * / Alias used by frontend — delegates to createCheckoutSession.
     */
    getOrderHistory(): Promise<Array<OrderView>>;
    getPhaseProgress(): Promise<PhaseProgress | null>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    placeOrder(req: PlaceOrderRequest): Promise<OrderView>;
    pushPrice(price: number): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}
