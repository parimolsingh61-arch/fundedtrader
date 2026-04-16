import AccountTypes "types/account";
import TradingTypes "types/trading";
import PriceFeedTypes "types/pricefeed";
import PaymentTypes "types/payment";

import AccountApiMixin "mixins/account-api";
import TradingApiMixin "mixins/trading-api";
import PriceFeedApiMixin "mixins/pricefeed-api";

import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import Stripe "mo:caffeineai-stripe/stripe";
import OutCall "mo:caffeineai-http-outcalls/outcall";

import PriceFeedLib "lib/pricefeed";
import AccountLib "lib/account";

import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import Runtime "mo:core/Runtime";

actor {
  // ── Authorization ──────────────────────────────────────────────────────────
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ── Account state ──────────────────────────────────────────────────────────
  let accounts = Map.empty<Nat, AccountTypes.TradingAccount>();
  let accountCounters = { var nextAccountId : Nat = 1 };

  // ── Order / position / trade state ────────────────────────────────────────
  let orders = Map.empty<Nat, TradingTypes.Order>();
  let positions = Map.empty<Nat, TradingTypes.Position>();
  let closedTrades = List.empty<TradingTypes.ClosedTrade>();
  let tradingCounters = { var nextOrderId : Nat = 1; var nextPositionId : Nat = 1; var nextTradeId : Nat = 1 };

  // ── Price feed state ───────────────────────────────────────────────────────
  let priceFeedState : PriceFeedTypes.PriceFeedState = {
    var currentPrice = 2345.0;
    var lastUpdated = 0;
  };
  let candles = Map.empty<Text, List.List<PriceFeedTypes.Candle>>();

  // ── Stripe / payment configuration ────────────────────────────────────────
  let stripeConfig = { var value : ?PaymentTypes.StripeConfiguration = null };

  // ── Simulated price feed timer (every 5 seconds) ──────────────────────────
  let _priceTimer = Timer.recurringTimer<system>(
    #seconds 5,
    func() : async () {
      let now = Time.now();
      let nextPrice = PriceFeedLib.simulateNextPrice(priceFeedState.currentPrice, now);
      PriceFeedLib.updatePrice(priceFeedState, candles, nextPrice, now);
    },
  );

  // ── Mixin includes ─────────────────────────────────────────────────────────
  include AccountApiMixin(accounts, accountCounters);
  include TradingApiMixin(accounts, orders, positions, closedTrades, tradingCounters);
  include PriceFeedApiMixin(accessControlState, priceFeedState, candles);

  // ── Stripe functions (must be declared directly in actor) ─────────────────

  public query func isStripeConfigured() : async Bool {
    stripeConfig.value != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : PaymentTypes.StripeConfiguration) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfig.value := ?config;
  };

  public shared ({ caller }) func createCheckoutSession(successUrl : Text, cancelUrl : Text) : async Text {
    let config = switch (stripeConfig.value) {
      case null Runtime.trap("Stripe is not configured");
      case (?c) c;
    };

    switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case null Runtime.trap("No trading account found. Create an account first.");
      case (?acc) {
        if (acc.paymentConfirmed) {
          Runtime.trap("Payment already completed for this account");
        };
      };
    };

    let items : [Stripe.ShoppingItem] = [{
      currency = "usd";
      productName = "Funded Trading Account Challenge";
      productDescription = "2-Phase Challenge: Phase 1 (8% target) + Phase 2 (5% target) — $100,000 simulated account";
      priceInCents = 3000;
      quantity = 1;
    }];

    await Stripe.createCheckoutSession(config, caller, items, successUrl, cancelUrl, transform);
  };

  /// Alias used by frontend — delegates to createCheckoutSession.
  public shared ({ caller }) func createAccountCheckoutSession(successUrl : Text, cancelUrl : Text) : async Text {
    await createCheckoutSession(successUrl, cancelUrl);
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    let config = switch (stripeConfig.value) {
      case null Runtime.trap("Stripe is not configured");
      case (?c) c;
    };
    await Stripe.getSessionStatus(config, sessionId, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // ── Payment confirmation ───────────────────────────────────────────────────

  public shared ({ caller }) func confirmAccountPayment(sessionId : Text) : async AccountTypes.TradingAccountView {
    let config = switch (stripeConfig.value) {
      case null Runtime.trap("Stripe is not configured");
      case (?c) c;
    };

    let acc = switch (AccountLib.getAccountByOwner(accounts, caller)) {
      case (?a) a;
      case null Runtime.trap("No trading account found");
    };

    if (acc.paymentConfirmed) {
      return AccountLib.toView(acc);
    };

    let status = await Stripe.getSessionStatus(config, sessionId, transform);
    switch (status) {
      case (#completed _) {
        let now = Time.now();
        AccountLib.confirmPayment(acc, sessionId, now);
        AccountLib.toView(acc);
      };
      case (#failed { error }) {
        Runtime.trap("Payment failed: " # error);
      };
    };
  };
};
