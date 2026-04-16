import { c as createLucideIcon, J as useNavigate, w as useAccount, Q as useActor, r as reactExports, j as jsxRuntimeExports, z as AccountStatus, N as TrendingUp, a2 as Activity, a6 as Zap, a3 as Shield, Y as createActor } from "./index-DUL_dGSg.js";
import { u as ue } from "./index-CxDx46te.js";
import { C as CircleCheck, T as Trophy } from "./trophy-D3RpiC6w.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]];
const ChevronRight = createLucideIcon("chevron-right", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]];
const LoaderCircle = createLucideIcon("loader-circle", __iconNode);
const FEATURES = [
  {
    icon: Trophy,
    label: "Phase 1 Challenge",
    detail: "8% profit target",
    description: "Trade the $100,000 simulated account and hit 8% returns.",
    accent: "primary"
  },
  {
    icon: TrendingUp,
    label: "Phase 2 Challenge",
    detail: "5% profit target",
    description: "Demonstrate consistent discipline across a second phase.",
    accent: "primary"
  },
  {
    icon: Activity,
    label: "Real-time XAU/USD Trading",
    detail: "Live prices",
    description: "Full charting suite powered by TradingView-grade data.",
    accent: "accent"
  },
  {
    icon: Zap,
    label: "Position Tracking & P&L",
    detail: "Real-time",
    description: "Monitor unrealized and realized profit on every trade.",
    accent: "accent"
  },
  {
    icon: Shield,
    label: "Access to Funded Account",
    detail: "Upon completion",
    description: "Pass both phases and receive real allocated capital.",
    accent: "primary"
  }
];
const RULES = [
  { label: "Simulated Capital", value: "$100,000" },
  { label: "Phase 1 Target", value: "8%" },
  { label: "Phase 2 Target", value: "5%" },
  { label: "Max Daily Drawdown", value: "5%" },
  { label: "Max Total Drawdown", value: "10%" },
  { label: "Min Profitable Days", value: "8" }
];
function PaymentPage() {
  const navigate = useNavigate();
  const { data: account, isLoading: isAccountLoading, refetch } = useAccount();
  const { actor } = useActor(createActor);
  const [isProcessing, setIsProcessing] = reactExports.useState(false);
  const [returnCancelled, setReturnCancelled] = reactExports.useState(false);
  const confirmCalledRef = reactExports.useRef(false);
  reactExports.useEffect(() => {
    if (!isAccountLoading && (account == null ? void 0 : account.paymentConfirmed)) {
      navigate({ to: "/dashboard" });
    }
  }, [account, isAccountLoading, navigate]);
  const handleStripeReturn = reactExports.useCallback(
    async (sessionId) => {
      if (!actor) return;
      window.history.replaceState({}, "", window.location.pathname);
      setIsProcessing(true);
      try {
        await actor.confirmAccountPayment(sessionId);
        await refetch();
        ue.success("Payment confirmed! Your challenge is now active.", {
          duration: 5e3
        });
        navigate({ to: "/dashboard" });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Payment confirmation failed";
        ue.error(message);
        setIsProcessing(false);
        confirmCalledRef.current = false;
      }
    },
    [actor, navigate, refetch]
  );
  reactExports.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    const cancelled = params.get("cancelled");
    if (cancelled === "true") {
      setReturnCancelled(true);
      window.history.replaceState({}, "", window.location.pathname);
      ue.error(
        "Payment cancelled. You can try again whenever you're ready."
      );
      return;
    }
    if (!sessionId || confirmCalledRef.current || !actor) return;
    confirmCalledRef.current = true;
    void handleStripeReturn(sessionId);
  }, [actor, handleStripeReturn]);
  const handlePay = reactExports.useCallback(async () => {
    if (!actor) {
      ue.error("Connection not ready. Please try again.");
      return;
    }
    setIsProcessing(true);
    try {
      const origin = window.location.origin;
      const successUrl = `${origin}/payment?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${origin}/payment?cancelled=true`;
      const url = await actor.createAccountCheckoutSession(
        successUrl,
        cancelUrl
      );
      window.location.href = url;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to start checkout";
      ue.error(message);
      setIsProcessing(false);
    }
  }, [actor]);
  if (isAccountLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "min-h-[60vh] flex items-center justify-center",
        "data-ocid": "payment.loading_state",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground", children: "Loading…" })
        ] })
      }
    );
  }
  if ((account == null ? void 0 : account.paymentConfirmed) || (account == null ? void 0 : account.status) === AccountStatus.Active) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "min-h-[60vh] flex items-center justify-center p-6",
        "data-ocid": "payment.success_state",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card-elevated p-10 text-center max-w-sm w-full", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-7 h-7 text-primary" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-xl text-foreground mb-2", children: "Challenge Active" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-body text-sm text-muted-foreground mb-6", children: "Your Phase 1 challenge account is already activated. Head to your dashboard to start trading." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => navigate({ to: "/dashboard" }),
              className: "btn-primary w-full py-2.5",
              "data-ocid": "payment.dashboard_button",
              children: "Go to Dashboard"
            }
          )
        ] })
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { "data-ocid": "payment.page", className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-card border-b border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-5xl mx-auto px-6 py-14 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-sm px-3 py-1 mb-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-primary animate-pulse" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-primary uppercase tracking-widest", children: "Funded Trading Program" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "font-display text-4xl md:text-5xl font-bold text-foreground leading-tight mb-5", children: [
        "Activate Your",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary", children: "Trading Challenge" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-body text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed", children: [
        "One-time",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-foreground font-semibold", children: "$30 fee" }),
        " ",
        "unlocks your Phase 1 challenge with a",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-foreground font-semibold", children: "$100,000 simulated account" }),
        ". Prove your edge across two phases and access real funded capital."
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-w-5xl mx-auto px-6 py-12", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-5 gap-8 items-start", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-3 space-y-8", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-base font-semibold text-foreground mb-4", children: "What’s included" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5", children: FEATURES.map(
            ({ icon: Icon, label, detail, description, accent }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "flex items-start gap-4 bg-card border border-border rounded-sm p-4 transition-smooth hover:border-muted",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: `mt-0.5 flex-shrink-0 w-8 h-8 rounded-sm flex items-center justify-center ${accent === "primary" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`,
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { size: 15 })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-sm font-semibold text-foreground", children: label }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: `font-mono text-xs px-1.5 py-0.5 rounded-sm ${accent === "primary" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`,
                          children: detail
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-body text-xs text-muted-foreground mt-0.5 leading-relaxed", children: description })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    CircleCheck,
                    {
                      size: 15,
                      className: "flex-shrink-0 mt-0.5 text-primary"
                    }
                  )
                ]
              },
              label
            )
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "bg-muted/20 border border-border rounded-sm p-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-sm font-semibold text-foreground mb-4", children: "Challenge Parameters" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-4", children: RULES.map(({ label, value }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-0.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "metric-label", children: label }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-lg font-bold text-foreground", children: value })
          ] }, label)) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:col-span-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          "data-ocid": "payment.card",
          className: "sticky top-6 bg-card border border-border rounded-sm overflow-hidden",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-b border-border px-6 pt-6 pb-5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs uppercase tracking-widest text-muted-foreground mb-2", children: "One-Time Fee" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display text-5xl font-bold text-foreground", children: "$30" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-sm text-muted-foreground", children: ".00 USD" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-body text-xs text-muted-foreground mt-1", children: "No subscription · No hidden charges" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-6 py-5 border-b border-border", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 pb-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs font-bold text-primary", children: "1" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-px h-5 bg-border mt-1" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-sm font-semibold text-foreground", children: "Phase 1 Challenge" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground", children: "8% profit target" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 pb-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-7 h-7 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs font-bold text-accent", children: "2" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-px h-5 bg-border mt-1" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-sm font-semibold text-foreground", children: "Phase 2 Challenge" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground", children: "5% profit target" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { size: 12, className: "text-primary" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-sm font-semibold text-foreground", children: "Funded Account" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground", children: "Real capital access" })
                ] })
              ] })
            ] }),
            returnCancelled && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "mx-6 mt-4 p-3 bg-secondary/5 border border-secondary/20 rounded-sm",
                "data-ocid": "payment.error_state",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-body text-xs text-secondary", children: "Payment was cancelled. Try again when you're ready." })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-6 py-5 space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  "data-ocid": "payment.submit_button",
                  onClick: handlePay,
                  disabled: isProcessing,
                  className: "w-full flex items-center justify-center gap-2 bg-secondary text-secondary-foreground font-display font-bold text-sm py-3.5 px-6 rounded-sm transition-smooth hover:opacity-90 active:opacity-75 disabled:opacity-50 disabled:cursor-not-allowed",
                  children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 16, className: "animate-spin" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "data-ocid": "payment.loading_state", children: "Processing…" })
                  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Pay & Activate Challenge" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { size: 16 })
                  ] })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 justify-center", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { size: 11, className: "text-muted-foreground" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-body text-xs text-muted-foreground", children: "Secured by Stripe · Card payments accepted" })
              ] })
            ] })
          ]
        }
      ) })
    ] }) })
  ] });
}
export {
  PaymentPage as default
};
