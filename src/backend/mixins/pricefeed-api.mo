import PriceFeedTypes "../types/pricefeed";
import CommonTypes "../types/common";
import PriceFeedLib "../lib/pricefeed";
import AccessControl "mo:caffeineai-authorization/access-control";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

mixin (
  accessControlState : AccessControl.AccessControlState,
  priceFeedState : PriceFeedTypes.PriceFeedState,
  candles : Map.Map<Text, List.List<PriceFeedTypes.Candle>>,
) {
  /// Get the latest XAU/USD price.
  public query func getCurrentPrice() : async Float {
    PriceFeedLib.getCurrentPrice(priceFeedState);
  };

  /// Get OHLC candle history for a given timeframe.
  public query func getCandles(timeframe : CommonTypes.Timeframe, limit : Nat) : async [PriceFeedTypes.Candle] {
    PriceFeedLib.getCandles(candles, timeframe, limit);
  };

  /// Admin: manually push a new price (for testing/simulation).
  public shared ({ caller }) func pushPrice(price : Float) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can push prices");
    };
    let now = Time.now();
    PriceFeedLib.updatePrice(priceFeedState, candles, price, now);
  };
};
