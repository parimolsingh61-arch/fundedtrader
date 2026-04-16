module {
  public type UserId = Principal;
  public type Timestamp = Int;
  public type OrderId = Nat;
  public type PositionId = Nat;

  public type Phase = {
    #Phase1;
    #Phase2;
    #Funded;
  };

  public type AccountStatus = {
    #PendingPayment;
    #Active;
    #Passed;
    #Failed;
    #Suspended;
  };

  public type OrderType = {
    #Market;
    #Pending;
  };

  public type OrderSide = {
    #Buy;
    #Sell;
  };

  public type Timeframe = {
    #H1;
    #H4;
    #D1;
    #W1;
  };

  public type ChallengeRules = {
    profitTargetPct : Float;
    maxDrawdownPct : Float;
    dailyDrawdownPct : Float;
    minProfitableDays : Nat;
    maxOpenTradesPerPair : Nat;
  };

  public let phase1Rules : ChallengeRules = {
    profitTargetPct = 8.0;
    maxDrawdownPct = 10.0;
    dailyDrawdownPct = 4.0;
    minProfitableDays = 3;
    maxOpenTradesPerPair = 4;
  };

  public let phase2Rules : ChallengeRules = {
    profitTargetPct = 5.0;
    maxDrawdownPct = 10.0;
    dailyDrawdownPct = 4.0;
    minProfitableDays = 3;
    maxOpenTradesPerPair = 4;
  };
};
