import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Activity, ArrowRight, Shield, TrendingUp, Zap } from "lucide-react";

const features = [
  {
    icon: TrendingUp,
    title: "2-Phase Challenge",
    desc: "Phase 1: 8% profit target. Phase 2: 5% profit target. Trade your way to a funded account.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Shield,
    title: "Risk Management",
    desc: "Built-in drawdown protection keeps your account safe throughout the challenge.",
    color: "text-accent",
    bg: "bg-accent/10",
  },
  {
    icon: Zap,
    title: "Live XAU/USD Trading",
    desc: "Real-time gold price charting via TradingView with instant order execution.",
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
];

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoading = loginStatus === "logging-in";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-sm bg-primary flex items-center justify-center">
          <Activity className="w-4.5 h-4.5 text-primary-foreground" />
        </div>
        <span className="font-display font-bold text-foreground">
          FundedTrader
        </span>
        <Badge
          variant="outline"
          className="text-xs font-mono text-primary border-primary/30 bg-primary/5 ml-2"
        >
          LIVE
        </Badge>
      </header>

      {/* Main */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Left — hero */}
        <div className="flex-1 flex flex-col justify-center px-8 py-16 lg:px-16 lg:py-0 max-w-2xl">
          <div className="mb-6">
            <Badge className="bg-primary/10 text-primary border-primary/20 font-mono text-xs mb-4">
              PROP TRADING CHALLENGE
            </Badge>
            <h1 className="font-display text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-4">
              Prove Your Edge.
              <br />
              <span className="text-primary">Get Funded.</span>
            </h1>
            <p className="font-body text-muted-foreground text-lg leading-relaxed max-w-md">
              Pass our 2-phase trading challenge on XAU/USD and trade with a
              funded account. One-time fee of{" "}
              <span className="text-foreground font-semibold">$30</span> to
              unlock your challenge.
            </p>
          </div>

          {/* Phase breakdown */}
          <div className="flex gap-4 mb-8">
            <div className="flex-1 border border-primary/20 rounded-sm p-3 bg-primary/5">
              <div className="font-mono text-xs text-muted-foreground mb-1">
                PHASE 1
              </div>
              <div className="font-display font-bold text-2xl text-primary">
                8%
              </div>
              <div className="font-body text-xs text-muted-foreground">
                Profit Target
              </div>
            </div>
            <div className="flex items-center text-muted-foreground">
              <ArrowRight className="w-4 h-4" />
            </div>
            <div className="flex-1 border border-accent/20 rounded-sm p-3 bg-accent/5">
              <div className="font-mono text-xs text-muted-foreground mb-1">
                PHASE 2
              </div>
              <div className="font-display font-bold text-2xl text-accent">
                5%
              </div>
              <div className="font-body text-xs text-muted-foreground">
                Profit Target
              </div>
            </div>
            <div className="flex items-center text-muted-foreground">
              <ArrowRight className="w-4 h-4" />
            </div>
            <div className="flex-1 border border-border rounded-sm p-3 bg-muted/30">
              <div className="font-mono text-xs text-muted-foreground mb-1">
                FUNDED
              </div>
              <div className="font-display font-bold text-2xl text-foreground">
                ✓
              </div>
              <div className="font-body text-xs text-muted-foreground">
                Get Paid
              </div>
            </div>
          </div>

          {/* CTA */}
          <Button
            size="lg"
            className="w-full sm:w-auto font-display font-semibold text-base bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth rounded-sm px-8 py-3 h-auto"
            onClick={() => login()}
            disabled={isLoading}
            data-ocid="login.primary_button"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Connecting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Start Challenge — $30
              </span>
            )}
          </Button>
          <p className="font-body text-xs text-muted-foreground mt-3">
            Secured by Internet Identity · No custodial risk · Instant access
          </p>
        </div>

        {/* Right — features */}
        <div className="flex-1 flex flex-col justify-center px-8 py-12 lg:px-16 bg-card border-l border-border">
          <h2 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-6">
            How it works
          </h2>
          <div className="space-y-5">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="flex gap-4 p-4 rounded-sm bg-background border border-border hover:border-primary/20 transition-smooth"
                  data-ocid={`login.feature.item.${i + 1}`}
                >
                  <div
                    className={`w-9 h-9 rounded-sm ${f.bg} flex items-center justify-center shrink-0`}
                  >
                    <Icon className={`w-4.5 h-4.5 ${f.color}`} />
                  </div>
                  <div>
                    <div className="font-display font-semibold text-sm text-foreground mb-0.5">
                      {f.title}
                    </div>
                    <div className="font-body text-xs text-muted-foreground leading-relaxed">
                      {f.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 mt-8 pt-6 border-t border-border">
            {[
              { label: "Challenge Fee", value: "$30" },
              { label: "Max Drawdown", value: "10%" },
              { label: "Daily Drawdown", value: "5%" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-mono font-bold text-xl text-foreground">
                  {stat.value}
                </div>
                <div className="font-body text-xs text-muted-foreground mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card px-6 py-4 text-center">
        <p className="font-body text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
