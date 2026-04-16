import PriceFeedTypes "../types/pricefeed";
import CommonTypes "../types/common";
import Int "mo:core/Int";
import List "mo:core/List";
import Map "mo:core/Map";

module {
  // Max candles to keep per timeframe
  let MAX_CANDLES : Nat = 500;

  public func getCurrentPrice(
    state : PriceFeedTypes.PriceFeedState,
  ) : Float {
    state.currentPrice;
  };

  public func updatePrice(
    state : PriceFeedTypes.PriceFeedState,
    candles : Map.Map<Text, List.List<PriceFeedTypes.Candle>>,
    newPrice : Float,
    now : CommonTypes.Timestamp,
  ) : () {
    let prevPrice = state.currentPrice;
    state.currentPrice := newPrice;
    state.lastUpdated := now;

    // Build a new candle from the price tick and add to H1
    let candle : PriceFeedTypes.Candle = {
      time = now;
      open = prevPrice;
      high = if (newPrice > prevPrice) newPrice else prevPrice;
      low = if (newPrice < prevPrice) newPrice else prevPrice;
      close = newPrice;
      volume = 1.0;
    };
    addCandle(candles, #H1, candle);
  };

  public func addCandle(
    candles : Map.Map<Text, List.List<PriceFeedTypes.Candle>>,
    timeframe : CommonTypes.Timeframe,
    candle : PriceFeedTypes.Candle,
  ) : () {
    let key = timeframeKey(timeframe);
    let list = switch (candles.get(key)) {
      case (?l) l;
      case null {
        let l = List.empty<PriceFeedTypes.Candle>();
        candles.add(key, l);
        l;
      };
    };
    list.add(candle);
    // Trim to max candles
    if (list.size() > MAX_CANDLES) {
      list.truncate(MAX_CANDLES);
    };
  };

  public func getCandles(
    candles : Map.Map<Text, List.List<PriceFeedTypes.Candle>>,
    timeframe : CommonTypes.Timeframe,
    limit : Nat,
  ) : [PriceFeedTypes.Candle] {
    let key = timeframeKey(timeframe);
    switch (candles.get(key)) {
      case null [];
      case (?list) {
        let sz = list.size();
        if (sz <= limit) {
          list.toArray();
        } else {
          list.sliceToArray(sz - limit, sz);
        };
      };
    };
  };

  public func timeframeKey(tf : CommonTypes.Timeframe) : Text {
    switch (tf) {
      case (#H1) "H1";
      case (#H4) "H4";
      case (#D1) "D1";
      case (#W1) "W1";
    };
  };

  public func simulateNextPrice(currentPrice : Float, now : CommonTypes.Timestamp) : Float {
    // Pseudo-random walk using timestamp as seed
    // XAU/USD realistic volatility: ~0.05% per tick
    let seed = now % 10_000;
    let seedF = seed.toFloat();
    // Oscillate between -0.05% and +0.05%
    let changePct = ((seedF - 5_000.0) / 5_000.0) * 0.0005;
    let newPrice = currentPrice * (1.0 + changePct);
    // Clamp to realistic XAU/USD range [1800, 3000]
    if (newPrice < 1800.0) 1800.0
    else if (newPrice > 3000.0) 3000.0
    else newPrice;
  };
};
