import Common "common";

module {
  public type AccountId = Nat;

  public type TradingAccount = {
    id : AccountId;
    owner : Common.UserId;
    var phase : Common.Phase;
    var status : Common.AccountStatus;
    startingBalance : Float;
    var balance : Float;
    var equity : Float;
    var unrealizedPnl : Float;
    var totalPnl : Float;
    var profitableDays : Nat;
    var peakEquity : Float;
    var dailyStartEquity : Float;
    var paymentSessionId : ?Text;
    var paymentConfirmed : Bool;
    createdAt : Common.Timestamp;
    var updatedAt : Common.Timestamp;
  };

  // Shared (immutable) version for API boundaries
  public type TradingAccountView = {
    id : AccountId;
    owner : Common.UserId;
    phase : Common.Phase;
    status : Common.AccountStatus;
    startingBalance : Float;
    balance : Float;
    equity : Float;
    unrealizedPnl : Float;
    totalPnl : Float;
    profitableDays : Nat;
    peakEquity : Float;
    dailyStartEquity : Float;
    paymentConfirmed : Bool;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type PhaseProgress = {
    phase : Common.Phase;
    profitTargetPct : Float;
    currentProfitPct : Float;
    maxDrawdownPct : Float;
    currentDrawdownPct : Float;
    dailyDrawdownPct : Float;
    currentDailyDrawdownPct : Float;
    profitableDays : Nat;
    minProfitableDays : Nat;
    isTargetMet : Bool;
    isDrawdownViolated : Bool;
    isDailyDrawdownViolated : Bool;
    canAdvance : Bool;
  };
};
