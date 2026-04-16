import Common "common";

module {
  public type Symbol = Text;

  public type Order = {
    id : Common.OrderId;
    accountId : Nat;
    owner : Common.UserId;
    symbol : Symbol;
    side : Common.OrderSide;
    orderType : Common.OrderType;
    lotSize : Float;
    entryPrice : Float;
    stopLoss : ?Float;
    takeProfit : ?Float;
    var status : OrderStatus;
    var filledPrice : ?Float;
    openedAt : Common.Timestamp;
    var closedAt : ?Common.Timestamp;
  };

  public type OrderStatus = {
    #Pending;
    #Open;
    #Closed;
    #Cancelled;
  };

  // Shared view for API
  public type OrderView = {
    id : Common.OrderId;
    accountId : Nat;
    owner : Common.UserId;
    symbol : Symbol;
    side : Common.OrderSide;
    orderType : Common.OrderType;
    lotSize : Float;
    entryPrice : Float;
    stopLoss : ?Float;
    takeProfit : ?Float;
    status : OrderStatus;
    filledPrice : ?Float;
    openedAt : Common.Timestamp;
    closedAt : ?Common.Timestamp;
  };

  public type Position = {
    id : Common.PositionId;
    orderId : Common.OrderId;
    accountId : Nat;
    owner : Common.UserId;
    symbol : Symbol;
    side : Common.OrderSide;
    lotSize : Float;
    entryPrice : Float;
    var currentPrice : Float;
    var stopLoss : ?Float;
    var takeProfit : ?Float;
    var unrealizedPnl : Float;
    openedAt : Common.Timestamp;
  };

  // Shared view for API
  public type PositionView = {
    id : Common.PositionId;
    orderId : Common.OrderId;
    accountId : Nat;
    owner : Common.UserId;
    symbol : Symbol;
    side : Common.OrderSide;
    lotSize : Float;
    entryPrice : Float;
    currentPrice : Float;
    stopLoss : ?Float;
    takeProfit : ?Float;
    unrealizedPnl : Float;
    openedAt : Common.Timestamp;
  };

  public type PlaceOrderRequest = {
    symbol : Symbol;
    side : Common.OrderSide;
    orderType : Common.OrderType;
    lotSize : Float;
    entryPrice : Float;
    stopLoss : ?Float;
    takeProfit : ?Float;
  };

  public type ClosePositionRequest = {
    positionId : Common.PositionId;
    closePrice : Float;
  };

  public type EditPositionRequest = {
    positionId : Common.PositionId;
    stopLoss : ?Float;
    takeProfit : ?Float;
  };

  public type ClosedTrade = {
    id : Nat;
    accountId : Nat;
    owner : Common.UserId;
    symbol : Symbol;
    side : Common.OrderSide;
    lotSize : Float;
    entryPrice : Float;
    closePrice : Float;
    realizedPnl : Float;
    openedAt : Common.Timestamp;
    closedAt : Common.Timestamp;
  };
};
