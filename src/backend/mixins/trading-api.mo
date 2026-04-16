import TradingTypes "../types/trading";
import AccountTypes "../types/account";
import CommonTypes "../types/common";
import TradingLib "../lib/trading";
import AccountLib "../lib/account";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

mixin (
  accounts : Map.Map<Nat, AccountTypes.TradingAccount>,
  orders : Map.Map<Nat, TradingTypes.Order>,
  positions : Map.Map<Nat, TradingTypes.Position>,
  closedTrades : List.List<TradingTypes.ClosedTrade>,
  counters : { var nextOrderId : Nat; var nextPositionId : Nat; var nextTradeId : Nat },
) {
  /// Place a new buy or sell order on XAU/USD.
  public shared ({ caller }) func placeOrder(req : TradingTypes.PlaceOrderRequest) : async TradingTypes.OrderView {
    let acc = switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?a) a;
      case null Runtime.trap("No trading account found");
    };

    if (acc.status != #Active) {
      Runtime.trap("Account is not active. Complete payment to activate.");
    };

    // Check max open positions per pair
    let openCount = TradingLib.countOpenPositionsForPair(positions, acc.id, req.symbol);
    if (openCount >= CommonTypes.phase1Rules.maxOpenTradesPerPair) {
      Runtime.trap("Maximum open positions per pair reached");
    };

    let now = Time.now();
    let (order, _maybePos) = TradingLib.placeOrder(
      orders, positions, acc,
      counters.nextOrderId, counters.nextPositionId,
      req, caller, now,
    );
    counters.nextOrderId += 1;
    counters.nextPositionId += 1;

    // Update equity after placing order
    let totalUnrealized = TradingLib.computeTotalUnrealizedPnl(positions, acc.id);
    AccountLib.updateEquity(acc, totalUnrealized, now);

    TradingLib.orderToView(order);
  };

  /// Close an open position and realize P&L.
  public shared ({ caller }) func closePosition(req : TradingTypes.ClosePositionRequest) : async TradingTypes.ClosedTrade {
    let acc = switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?a) a;
      case null Runtime.trap("No trading account found");
    };

    // Verify position belongs to caller
    let pos = switch (positions.get(req.positionId)) {
      case (?p) p;
      case null Runtime.trap("Position not found");
    };
    if (not Principal.equal(pos.owner, caller)) {
      Runtime.trap("Unauthorized: Not your position");
    };

    let now = Time.now();
    let trade = TradingLib.closePosition(positions, closedTrades, acc, counters.nextTradeId, req, now);
    counters.nextTradeId += 1;

    // Apply realized P&L to account balance
    AccountLib.applyRealizedPnl(acc, trade.realizedPnl, now);

    // Recompute equity from remaining open positions
    let totalUnrealized = TradingLib.computeTotalUnrealizedPnl(positions, acc.id);
    AccountLib.updateEquity(acc, totalUnrealized, now);

    trade;
  };

  /// Edit stop loss / take profit on an open position.
  public shared ({ caller }) func editPosition(req : TradingTypes.EditPositionRequest) : async TradingTypes.PositionView {
    let pos = switch (positions.get(req.positionId)) {
      case (?p) p;
      case null Runtime.trap("Position not found");
    };
    if (not Principal.equal(pos.owner, caller)) {
      Runtime.trap("Unauthorized: Not your position");
    };
    TradingLib.editPosition(positions, req);
    TradingLib.positionToView(pos);
  };

  /// Get all open positions for caller's account.
  public shared query ({ caller }) func getOpenPositions() : async [TradingTypes.PositionView] {
    switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?acc) TradingLib.getOpenPositionsForAccount(positions, acc.id);
      case null [];
    };
  };

  /// Get full order history for caller's account.
  public shared query ({ caller }) func getOrderHistory() : async [TradingTypes.OrderView] {
    switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?acc) TradingLib.getOrderHistoryForAccount(orders, acc.id);
      case null [];
    };
  };

  /// Get closed trades for caller's account.
  public shared query ({ caller }) func getClosedTrades() : async [TradingTypes.ClosedTrade] {
    switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?acc) TradingLib.getClosedTradesForAccount(closedTrades, acc.id);
      case null [];
    };
  };
};
