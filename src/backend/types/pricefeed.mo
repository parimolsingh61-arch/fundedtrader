import Common "common";

module {
  public type Candle = {
    time : Common.Timestamp;
    open : Float;
    high : Float;
    low : Float;
    close : Float;
    volume : Float;
  };

  public type PriceFeedState = {
    var currentPrice : Float;
    var lastUpdated : Common.Timestamp;
  };
};
