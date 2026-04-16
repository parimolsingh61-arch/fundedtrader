import { useActor } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Shield,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { createActor } from "../backend";
import { useAccount } from "../hooks/use-account";
import { AccountStatus } from "../types";

// ─── Static data ──────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: Trophy,
    label: "Phase 1 Challenge",
    detail: "8% profit target",
    description: "Trade the $100,000 simulated account and hit 8% returns.",
    accent: "primary" as const,
  },
  {
    icon: TrendingUp,
    label: "Phase 2 Challenge",
    detail: "5% profit target",
    description: "Demonstrate consistent discipline across a second phase.",
    accent: "primary" as const,
  },
  {
    icon: Activity,
    label: "Real-time XAU/USD Trading",
    detail: "Live prices",
    description: "Full charting suite powered by TradingView-grade data.",
    accent: "accent" as const,
  },
  {
    icon: Zap,
    label: "Position Tracking & P&L",
    detail: "Real-time",
    description: "Monitor unrealized and realized profit on every trade.",
    accent: "accent" as const,
  },
  {
    icon: Shield,
    label: "Access to Funded Account",
    detail: "Upon completion",
    description: "Pass both phases and receive real allocated capital.",
    accent: "primary" as const,
  },
];

const RULES = [
  { label: "Simulated Capital", value: "$100,000" },
  { label: "Phase 1 Target", value: "8%" },
  { label: "Phase 2 Target", value: "5%" },
  { label: "Max Daily Drawdown", value: "5%" },
  { label: "Max Total Drawdown", value: "10%" },
  { label: "Min Profitable Days", value: "8" },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function PaymentPage() {
  const navigate = useNavigate();
  const { data: account, isLoading: isAccountLoading, refetch } = useAccount();
  const { actor } = useActor(createActor);

  const [isProcessing, setIsProcessing] = useState(false);
  const [returnCancelled, setReturnCancelled] = useState(false);
  const confirmCalledRef = useRef(false);

  // Redirect if already paid
  useEffect(() => {
    if (!isAccountLoading && account?.paymentConfirmed) {
      navigate({ to: "/dashboard" });
    }
  }, [account, isAccountLoading, navigate]);

  // Handle Stripe redirect back with session_id (runs once on mount)
  const handleStripeReturn = useCallback(
    async (sessionId: string) => {
      if (!actor) return;
      window.history.replaceState({}, "", window.location.pathname);
      setIsProcessing(true);
      try {
        await actor.confirmAccountPayment(sessionId);
        await refetch();
        toast.success("Payment confirmed! Your challenge is now active.", {
          duration: 5000,
        });
        navigate({ to: "/dashboard" });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Payment confirmation failed";
        toast.error(message);
        setIsProcessing(false);
        confirmCalledRef.current = false;
      }
    },
    [actor, navigate, refetch],
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    const cancelled = params.get("cancelled");

    if (cancelled === "true") {
      setReturnCancelled(true);
      window.history.replaceState({}, "", window.location.pathname);
      toast.error(
        "Payment cancelled. You can try again whenever you're ready.",
      );
      return;
    }

    if (!sessionId || confirmCalledRef.current || !actor) return;
    confirmCalledRef.current = true;
    void handleStripeReturn(sessionId);
  }, [actor, handleStripeReturn]);

  const handlePay = useCallback(async () => {
    if (!actor) {
      toast.error("Connection not ready. Please try again.");
      return;
    }
    setIsProcessing(true);
    try {
      const origin = window.location.origin;
      const successUrl = `${origin}/payment?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${origin}/payment?cancelled=true`;
      const url = await actor.createAccountCheckoutSession(
        successUrl,
        cancelUrl,
      );
      window.location.href = url;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to start checkout";
      toast.error(message);
      setIsProcessing(false);
    }
  }, [actor]);

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (isAccountLoading) {
    return (
      <div
        className="min-h-[60vh] flex items-center justify-center"
        data-ocid="payment.loading_state"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="font-mono text-xs text-muted-foreground">
            Loading…
          </span>
        </div>
      </div>
    );
  }

  // ─── Already active ────────────────────────────────────────────────────────
  if (account?.paymentConfirmed || account?.status === AccountStatus.Active) {
    return (
      <div
        className="min-h-[60vh] flex items-center justify-center p-6"
        data-ocid="payment.success_state"
      >
        <div className="card-elevated p-10 text-center max-w-sm w-full">
          <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-7 h-7 text-primary" />
          </div>
          <h2 className="font-display font-bold text-xl text-foreground mb-2">
            Challenge Active
          </h2>
          <p className="font-body text-sm text-muted-foreground mb-6">
            Your Phase 1 challenge account is already activated. Head to your
            dashboard to start trading.
          </p>
          <button
            type="button"
            onClick={() => navigate({ to: "/dashboard" })}
            className="btn-primary w-full py-2.5"
            data-ocid="payment.dashboard_button"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ─── Main marketing layout ─────────────────────────────────────────────────
  return (
    <div data-ocid="payment.page" className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-card border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-14 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-sm px-3 py-1 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="font-mono text-xs text-primary uppercase tracking-widest">
              Funded Trading Program
            </span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground leading-tight mb-5">
            Activate Your{" "}
            <span className="text-primary">Trading Challenge</span>
          </h1>

          <p className="font-body text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            One-time{" "}
            <strong className="text-foreground font-semibold">$30 fee</strong>{" "}
            unlocks your Phase 1 challenge with a{" "}
            <strong className="text-foreground font-semibold">
              $100,000 simulated account
            </strong>
            . Prove your edge across two phases and access real funded capital.
          </p>
        </div>
      </div>

      {/* Content grid */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* ── Left: Features + Rules ── */}
          <div className="lg:col-span-3 space-y-8">
            <section>
              <h2 className="font-display text-base font-semibold text-foreground mb-4">
                What&rsquo;s included
              </h2>
              <div className="space-y-2.5">
                {FEATURES.map(
                  ({ icon: Icon, label, detail, description, accent }) => (
                    <div
                      key={label}
                      className="flex items-start gap-4 bg-card border border-border rounded-sm p-4 transition-smooth hover:border-muted"
                    >
                      <div
                        className={`mt-0.5 flex-shrink-0 w-8 h-8 rounded-sm flex items-center justify-center ${
                          accent === "primary"
                            ? "bg-primary/10 text-primary"
                            : "bg-accent/10 text-accent"
                        }`}
                      >
                        <Icon size={15} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-display text-sm font-semibold text-foreground">
                            {label}
                          </p>
                          <span
                            className={`font-mono text-xs px-1.5 py-0.5 rounded-sm ${
                              accent === "primary"
                                ? "bg-primary/10 text-primary"
                                : "bg-accent/10 text-accent"
                            }`}
                          >
                            {detail}
                          </span>
                        </div>
                        <p className="font-body text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          {description}
                        </p>
                      </div>

                      <CheckCircle2
                        size={15}
                        className="flex-shrink-0 mt-0.5 text-primary"
                      />
                    </div>
                  ),
                )}
              </div>
            </section>

            {/* Rules grid */}
            <section className="bg-muted/20 border border-border rounded-sm p-5">
              <h3 className="font-display text-sm font-semibold text-foreground mb-4">
                Challenge Parameters
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {RULES.map(({ label, value }) => (
                  <div key={label} className="flex flex-col gap-0.5">
                    <span className="metric-label">{label}</span>
                    <span className="font-mono text-lg font-bold text-foreground">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ── Right: Payment card ── */}
          <div className="lg:col-span-2">
            <div
              data-ocid="payment.card"
              className="sticky top-6 bg-card border border-border rounded-sm overflow-hidden"
            >
              {/* Price header */}
              <div className="border-b border-border px-6 pt-6 pb-5">
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-2">
                  One-Time Fee
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-bold text-foreground">
                    $30
                  </span>
                  <span className="font-mono text-sm text-muted-foreground">
                    .00 USD
                  </span>
                </div>
                <p className="font-body text-xs text-muted-foreground mt-1">
                  No subscription · No hidden charges
                </p>
              </div>

              {/* Phase progression */}
              <div className="px-6 py-5 border-b border-border">
                {/* Phase 1 */}
                <div className="flex items-start gap-3 pb-3">
                  <div className="flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
                      <span className="font-mono text-xs font-bold text-primary">
                        1
                      </span>
                    </div>
                    <div className="w-px h-5 bg-border mt-1" />
                  </div>
                  <div className="pt-1">
                    <p className="font-display text-sm font-semibold text-foreground">
                      Phase 1 Challenge
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      8% profit target
                    </p>
                  </div>
                </div>
                {/* Phase 2 */}
                <div className="flex items-start gap-3 pb-3">
                  <div className="flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center flex-shrink-0">
                      <span className="font-mono text-xs font-bold text-accent">
                        2
                      </span>
                    </div>
                    <div className="w-px h-5 bg-border mt-1" />
                  </div>
                  <div className="pt-1">
                    <p className="font-display text-sm font-semibold text-foreground">
                      Phase 2 Challenge
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      5% profit target
                    </p>
                  </div>
                </div>
                {/* Funded */}
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <Trophy size={12} className="text-primary" />
                  </div>
                  <div className="pt-1">
                    <p className="font-display text-sm font-semibold text-foreground">
                      Funded Account
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      Real capital access
                    </p>
                  </div>
                </div>
              </div>

              {/* Cancelled notice */}
              {returnCancelled && (
                <div
                  className="mx-6 mt-4 p-3 bg-secondary/5 border border-secondary/20 rounded-sm"
                  data-ocid="payment.error_state"
                >
                  <p className="font-body text-xs text-secondary">
                    Payment was cancelled. Try again when you&apos;re ready.
                  </p>
                </div>
              )}

              {/* CTA */}
              <div className="px-6 py-5 space-y-3">
                <button
                  type="button"
                  data-ocid="payment.submit_button"
                  onClick={handlePay}
                  disabled={isProcessing}
                  className="w-full flex items-center justify-center gap-2 bg-secondary text-secondary-foreground font-display font-bold text-sm py-3.5 px-6 rounded-sm transition-smooth hover:opacity-90 active:opacity-75 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span data-ocid="payment.loading_state">Processing…</span>
                    </>
                  ) : (
                    <>
                      <span>Pay &amp; Activate Challenge</span>
                      <ChevronRight size={16} />
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5 justify-center">
                  <Shield size={11} className="text-muted-foreground" />
                  <p className="font-body text-xs text-muted-foreground">
                    Secured by Stripe · Card payments accepted
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
