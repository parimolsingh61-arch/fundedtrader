import AccountTypes "../types/account";
import CommonTypes "../types/common";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

module {
  /// Stripe configuration stored in backend state.
  public type StripeConfiguration = {
    secretKey : Text;
    allowedCountries : [Text];
  };

  public type StripeSessionStatus = {
    #failed : { error : Text };
    #completed : { response : Text; userPrincipal : ?Text };
  };
};
