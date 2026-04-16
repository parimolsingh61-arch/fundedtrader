import TradingTypes "../types/trading";
import AccountTypes "../types/account";
import CommonTypes "../types/common";
import List "mo:core/List";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

module {
  public func placeOrder(
    orders : Map.Map<Nat, TradingTypes.Order>,
    positions : Map.Map<Nat, TradingTypes.Position>,
    account : AccountTypes.TradingAccount,
    nextOrderId : Nat,
    nextPositionId : Nat,
    req : TradingTypes.PlaceOrderRequest,
    owner : CommonTypes.UserId,
    now : CommonTypes.Timestamp,
  ) : (TradingTypes.Order, ?TradingTypes.Position) {
    if (account.status != #Active) {
      Runtime.trap("Account is not active");
    };

    let order : TradingTypes.Order = {
      id = nextOrderId;
      accountId = account.id;
      owner = owner;
      symbol = req.symbol;
      side = req.side;
      orderType = req.orderType;
      lotSize = req.lotSize;
      entryPrice = req.entryPrice;
      stopLoss = req.stopLoss;
      takeProfit = req.takeProfit;
      var status = #Open;
      var filledPrice = ?req.entryPrice;
      openedAt = now;
      var closedAt = null;
    };

    orders.add(nextOrderId, order);

    // For market orders, immediately create a position
    let maybePosition : ?TradingTypes.Position = switch (req.orderType) {
      case (#Market) {
        let pos : TradingTypes.Position = {
          id = nextPositionId;
          orderId = nextOrderId;
          accountId = account.id;
          owner = owner;
          symbol = req.symbol;
          side = req.side;
          lotSize = req.lotSize;
          entryPrice = req.entryPrice;
          var currentPrice = req.entryPrice;
          var stopLoss = req.stopLoss;
          var takeProfit = req.takeProfit;
          var unrealizedPnl = 0.0;
          openedAt = now;
        };
        positions.add(nextPositionId, pos);
        ?pos;
      };
      case (#Pending) {
        order.status := #Pending;
        order.filledPrice := null;
        null;
      };
    };

    (order, maybePosition);
  };

  public func closePosition(
    positions : Map.Map<Nat, TradingTypes.Position>,
    closedTrades : List.List<TradingTypes.ClosedTrade>,
    account : AccountTypes.TradingAccount,
    nextTradeId : Nat,
    req : TradingTypes.ClosePositionRequest,
    now : CommonTypes.Timestamp,
  ) : TradingTypes.ClosedTrade {
    let pos = switch (positions.get(req.positionId)) {
      case (?p) p;
      case null Runtime.trap("Position not found");
    };

    if (pos.accountId != account.id) {
      Runtime.trap("Position does not belong to this account");
    };

    // Compute realized P&L
    // For XAU/USD: 1 lot = 100 oz, PnL = (closePrice - entryPrice) * lotSize * 100
    let priceDiff = req.closePrice - pos.entryPrice;
    let multiplier = switch (pos.side) {
      case (#Buy) 1.0;
      case (#Sell) -1.0;
    };
    let realizedPnl = priceDiff * multiplier * pos.lotSize * 100.0;

    let trade : TradingTypes.ClosedTrade = {
      id = nextTradeId;
      accountId = account.id;
      owner = pos.owner;
      symbol = pos.symbol;
      side = pos.side;
      lotSize = pos.lotSize;
      entryPrice = pos.entryPrice;
      closePrice = req.closePrice;
      realizedPnl = realizedPnl;
      openedAt = pos.openedAt;
      closedAt = now;
    };

    closedTrades.add(trade);
    positions.remove(req.positionId);

    trade;
  };

  public func editPosition(
    positions : Map.Map<Nat, TradingTypes.Position>,
    req : TradingTypes.EditPositionRequest,
  ) : () {
    let pos = switch (positions.get(req.positionId)) {
      case (?p) p;
      case null Runtime.trap("Position not found");
    };
    pos.stopLoss := req.stopLoss;
    pos.takeProfit := req.takeProfit;
  };

  public func getOpenPositionsForAccount(
    positions : Map.Map<Nat, TradingTypes.Position>,
    accountId : Nat,
  ) : [TradingTypes.PositionView] {
    positions.values()
      .filter(func(p) { p.accountId == accountId })
      .map<TradingTypes.Position, TradingTypes.PositionView>(positionToView)
      .toArray();
  };

  public func getOrderHistoryForAccount(
    orders : Map.Map<Nat, TradingTypes.Order>,
    accountId : Nat,
  ) : [TradingTypes.OrderView] {
    orders.values()
      .filter(func(o) { o.accountId == accountId })
      .map<TradingTypes.Order, TradingTypes.OrderView>(orderToView)
      .toArray();
  };

  public func getClosedTradesForAccount(
    closedTrades : List.List<TradingTypes.ClosedTrade>,
    accountId : Nat,
  ) : [TradingTypes.ClosedTrade] {
    closedTrades.filter(func(t) { t.accountId == accountId }).toArray();
  };

  public func countOpenPositionsForPair(
    positions : Map.Map<Nat, TradingTypes.Position>,
    accountId : Nat,
    symbol : TradingTypes.Symbol,
  ) : Nat {
    positions.values()
      .filter(func(p) { p.accountId == accountId and p.symbol == symbol })
      .size();
  };

  public func computeTotalUnrealizedPnl(
    positions : Map.Map<Nat, TradingTypes.Position>,
    accountId : Nat,
  ) : Float {
    positions.values()
      .filter(func(p) { p.accountId == accountId })
      .foldLeft<TradingTypes.Position, Float>(0.0, func(acc, p) { acc + p.unrealizedPnl });
  };

  public func positionToView(pos : TradingTypes.Position) : TradingTypes.PositionView {
    {
      id = pos.id;
      orderId = pos.orderId;
      accountId = pos.accountId;
      owner = pos.owner;
      symbol = pos.symbol;
      side = pos.side;
      lotSize = pos.lotSize;
      entryPrice = pos.entryPrice;
      currentPrice = pos.currentPrice;
      stopLoss = pos.stopLoss;
      takeProfit = pos.takeProfit;
      unrealizedPnl = pos.unrealizedPnl;
      openedAt = pos.openedAt;
    };
  };

  public func orderToView(order : TradingTypes.Order) : TradingTypes.OrderView {
    {
      id = order.id;
      accountId = order.accountId;
      owner = order.owner;
      symbol = order.symbol;
      side = order.side;
      orderType = order.orderType;
      lotSize = order.lotSize;
      entryPrice = order.entryPrice;
      stopLoss = order.stopLoss;
      takeProfit = order.takeProfit;
      status = order.status;
      filledPrice = order.filledPrice;
      openedAt = order.openedAt;
      closedAt = order.closedAt;
    };
  };
};
