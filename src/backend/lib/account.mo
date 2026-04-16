import AccountTypes "../types/account";
import CommonTypes "../types/common";
import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

module {
  public func createAccount(
    accounts : Map.Map<Nat, AccountTypes.TradingAccount>,
    nextId : Nat,
    owner : CommonTypes.UserId,
    now : CommonTypes.Timestamp,
  ) : AccountTypes.TradingAccount {
    let account : AccountTypes.TradingAccount = {
      id = nextId;
      owner = owner;
      var phase = #Phase1;
      var status = #PendingPayment;
      startingBalance = 100_000.0;
      var balance = 100_000.0;
      var equity = 100_000.0;
      var unrealizedPnl = 0.0;
      var totalPnl = 0.0;
      var profitableDays = 0;
      var peakEquity = 100_000.0;
      var dailyStartEquity = 100_000.0;
      var paymentSessionId = null;
      var paymentConfirmed = false;
      createdAt = now;
      var updatedAt = now;
    };
    accounts.add(nextId, account);
    account;
  };

  public func getAccount(
    accounts : Map.Map<Nat, AccountTypes.TradingAccount>,
    accountId : AccountTypes.AccountId,
  ) : ?AccountTypes.TradingAccount {
    accounts.get(accountId);
  };

  public func getAccountByOwner(
    accounts : Map.Map<Nat, AccountTypes.TradingAccount>,
    owner : CommonTypes.UserId,
  ) : ?AccountTypes.TradingAccount {
    accounts.values().find(func(a) { Principal.equal(a.owner, owner) });
  };

  public func toView(account : AccountTypes.TradingAccount) : AccountTypes.TradingAccountView {
    {
      id = account.id;
      owner = account.owner;
      phase = account.phase;
      status = account.status;
      startingBalance = account.startingBalance;
      balance = account.balance;
      equity = account.equity;
      unrealizedPnl = account.unrealizedPnl;
      totalPnl = account.totalPnl;
      profitableDays = account.profitableDays;
      peakEquity = account.peakEquity;
      dailyStartEquity = account.dailyStartEquity;
      paymentConfirmed = account.paymentConfirmed;
      createdAt = account.createdAt;
      updatedAt = account.updatedAt;
    };
  };

  public func confirmPayment(
    account : AccountTypes.TradingAccount,
    sessionId : Text,
    now : CommonTypes.Timestamp,
  ) : () {
    account.paymentSessionId := ?sessionId;
    account.paymentConfirmed := true;
    account.status := #Active;
    account.updatedAt := now;
  };

  public func computePhaseProgress(
    account : AccountTypes.TradingAccount,
    rules : CommonTypes.ChallengeRules,
  ) : AccountTypes.PhaseProgress {
    let startBal = account.startingBalance;
    let currentEquity = account.equity;

    let currentProfitPct = (currentEquity - startBal) / startBal * 100.0;
    let currentDrawdownPct = (account.peakEquity - currentEquity) / account.peakEquity * 100.0;
    let currentDailyDrawdownPct = (account.dailyStartEquity - currentEquity) / account.dailyStartEquity * 100.0;

    let isTargetMet = currentProfitPct >= rules.profitTargetPct;
    let isDrawdownViolated = currentDrawdownPct >= rules.maxDrawdownPct;
    let isDailyDrawdownViolated = currentDailyDrawdownPct >= rules.dailyDrawdownPct;
    let hasProfitableDays = account.profitableDays >= rules.minProfitableDays;

    let canAdvance = isTargetMet and (not isDrawdownViolated) and (not isDailyDrawdownViolated) and hasProfitableDays;

    {
      phase = account.phase;
      profitTargetPct = rules.profitTargetPct;
      currentProfitPct = currentProfitPct;
      maxDrawdownPct = rules.maxDrawdownPct;
      currentDrawdownPct = currentDrawdownPct;
      dailyDrawdownPct = rules.dailyDrawdownPct;
      currentDailyDrawdownPct = currentDailyDrawdownPct;
      profitableDays = account.profitableDays;
      minProfitableDays = rules.minProfitableDays;
      isTargetMet = isTargetMet;
      isDrawdownViolated = isDrawdownViolated;
      isDailyDrawdownViolated = isDailyDrawdownViolated;
      canAdvance = canAdvance;
    };
  };

  public func advancePhase(
    account : AccountTypes.TradingAccount,
    now : CommonTypes.Timestamp,
  ) : () {
    switch (account.phase) {
      case (#Phase1) {
        account.phase := #Phase2;
        // Reset balance snapshot for phase 2
        account.balance := account.equity;
        account.profitableDays := 0;
        account.peakEquity := account.equity;
        account.dailyStartEquity := account.equity;
        account.status := #Active;
        account.updatedAt := now;
      };
      case (#Phase2) {
        account.phase := #Funded;
        account.status := #Passed;
        account.updatedAt := now;
      };
      case (#Funded) {
        // Already funded, nothing to do
      };
    };
  };

  public func updateEquity(
    account : AccountTypes.TradingAccount,
    unrealizedPnl : Float,
    now : CommonTypes.Timestamp,
  ) : () {
    account.unrealizedPnl := unrealizedPnl;
    account.equity := account.balance + unrealizedPnl;
    if (account.equity > account.peakEquity) {
      account.peakEquity := account.equity;
    };
    account.updatedAt := now;
  };

  public func applyRealizedPnl(
    account : AccountTypes.TradingAccount,
    pnl : Float,
    now : CommonTypes.Timestamp,
  ) : () {
    account.balance := account.balance + pnl;
    account.totalPnl := account.totalPnl + pnl;
    account.equity := account.balance + account.unrealizedPnl;
    if (pnl > 0.0) {
      account.profitableDays := account.profitableDays + 1;
    };
    if (account.equity > account.peakEquity) {
      account.peakEquity := account.equity;
    };
    account.updatedAt := now;
  };
};
