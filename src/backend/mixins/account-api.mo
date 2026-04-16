import AccountTypes "../types/account";
import CommonTypes "../types/common";
import AccountLib "../lib/account";
import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

mixin (
  accounts : Map.Map<Nat, AccountTypes.TradingAccount>,
  counters : { var nextAccountId : Nat },
) {
  /// Create a new trading account for the caller (requires payment to activate).
  public shared ({ caller }) func createTradingAccount() : async AccountTypes.TradingAccountView {
    // Prevent duplicate accounts
    switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?existing) {
        return AccountLib.toView(existing);
      };
      case null {};
    };
    let now = Time.now();
    let account = AccountLib.createAccount(accounts, counters.nextAccountId, caller, now);
    counters.nextAccountId += 1;
    AccountLib.toView(account);
  };

  /// Get the caller's trading account.
  public shared query ({ caller }) func getMyAccount() : async ?AccountTypes.TradingAccountView {
    switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?acc) ?AccountLib.toView(acc);
      case null null;
    };
  };

  /// Get account by ID.
  public shared query ({ caller }) func getAccount(accountId : Nat) : async ?AccountTypes.TradingAccountView {
    switch (AccountLib.getAccount(accounts, accountId)) {
      case (?acc) {
        if (not Principal.equal(acc.owner, caller)) {
          Runtime.trap("Unauthorized: Not your account");
        };
        ?AccountLib.toView(acc);
      };
      case null null;
    };
  };

  /// Get phase progress / challenge status.
  public shared query ({ caller }) func getPhaseProgress() : async ?AccountTypes.PhaseProgress {
    switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?acc) {
        let rules = switch (acc.phase) {
          case (#Phase1) CommonTypes.phase1Rules;
          case (#Phase2) CommonTypes.phase2Rules;
          case (#Funded) CommonTypes.phase2Rules;
        };
        ?AccountLib.computePhaseProgress(acc, rules);
      };
      case null null;
    };
  };

  /// Advance phase when target is met (Phase1 → Phase2 → Funded).
  public shared ({ caller }) func advancePhase() : async AccountTypes.TradingAccountView {
    let acc = switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?a) a;
      case null Runtime.trap("No account found for caller");
    };

    let rules = switch (acc.phase) {
      case (#Phase1) CommonTypes.phase1Rules;
      case (#Phase2) CommonTypes.phase2Rules;
      case (#Funded) Runtime.trap("Account is already funded");
    };

    let progress = AccountLib.computePhaseProgress(acc, rules);
    if (not progress.canAdvance) {
      Runtime.trap("Phase requirements not met: profit target or drawdown rules violated");
    };

    let now = Time.now();
    AccountLib.advancePhase(acc, now);
    AccountLib.toView(acc);
  };
};
