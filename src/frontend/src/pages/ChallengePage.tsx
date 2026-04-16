import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Crown,
  Lock,
  ShieldCheck,
  Star,
  TrendingUp,
  Trophy,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import {
  useAccount,
  useAdvancePhase,
  usePhaseProgress,
} from "../hooks/use-account";
import { AccountStatus, Phase } from "../types";

// ─── Animated progress bar ───────────────────────────────────────────────────
function ProgressBar({
  value,
  max,
  colorClass,
  animate = true,
}: {
  value: number;
  max: number;
  colorClass: string;
  animate?: boolean;
}) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100);
  return (
    <div className="h-2.5 rounded-full bg-muted overflow-hidden">
      <motion.div
        className={cn("h-full rounded-full", colorClass)}
        initial={animate ? { width: 0 } : { width: `${pct}%` }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
    </div>
  );
}

// ─── Rule pill ────────────────────────────────────────────────────────────────
function RulePill({
  label,
  value,
  passing,
  current,
}: {
  label: string;
  value: string;
  passing: boolean;
  current?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between px-4 py-3 rounded-sm border transition-smooth",
        passing
          ? "border-primary/20 bg-primary/5"
          : "border-secondary/30 bg-secondary/5",
      )}
    >
      <div className="flex items-center gap-2.5">
        {passing ? (
          <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
        ) : (
          <XCircle className="w-4 h-4 text-secondary flex-shrink-0" />
        )}
        <span className="font-body text-sm text-foreground">{label}</span>
      </div>
      <div className="flex items-center gap-3 ml-4">
        {current !== undefined && (
          <span
            className={cn(
              "font-mono text-xs font-semibold",
              passing ? "text-primary" : "text-secondary",
            )}
          >
            {current}
          </span>
        )}
        <Badge
          variant="outline"
          className={cn(
            "font-mono text-xs border",
            passing
              ? "border-primary/30 text-primary"
              : "border-secondary/30 text-secondary",
          )}
        >
          {value}
        </Badge>
      </div>
    </div>
  );
}

// ─── Confetti particles ───────────────────────────────────────────────────────
function ConfettiParticles() {
  const particles = Array.from({ length: 20 }, (_, i) => i);
  const colors = [
    "bg-primary",
    "bg-accent",
    "bg-chart-4",
    "bg-chart-5",
    "bg-secondary",
  ];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-sm">
      {particles.map((i) => (
        <motion.div
          key={i}
          className={cn(
            "absolute w-1.5 h-1.5 rounded-full opacity-70",
            colors[i % colors.length],
          )}
          style={{ left: `${5 + i * 4.5}%`, top: "0%" }}
          animate={{
            y: ["0%", `${60 + (i % 3) * 15}%`],
            x: [0, (i % 2 === 0 ? 1 : -1) * (8 + (i % 5) * 6)],
            opacity: [0.8, 0],
            rotate: [0, 360],
          }}
          transition={{
            duration: 1.8 + (i % 4) * 0.3,
            delay: i * 0.07,
            repeat: Number.POSITIVE_INFINITY,
            repeatDelay: 1.2,
          }}
        />
      ))}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ChallengePage() {
  const navigate = useNavigate();
  const { data: account, isLoading: accountLoading } = useAccount();
  const { data: progress, isLoading: progressLoading } = usePhaseProgress();
  const { mutate: advance, isPending: advancing } = useAdvancePhase();
  const hasRedirected = useRef(false);

  // Redirect if no account
  useEffect(() => {
    if (!accountLoading && account === null && !hasRedirected.current) {
      hasRedirected.current = true;
      navigate({ to: "/dashboard" });
    }
  }, [account, accountLoading, navigate]);

  const handleAdvance = () => {
    advance(undefined, {
      onSuccess: () =>
        toast.success("Congratulations! You've advanced to the next phase.", {
          duration: 5000,
        }),
      onError: () =>
        toast.error("Unable to advance phase. Please check requirements."),
    });
  };

  const isLoading = accountLoading || progressLoading;

  // ─ Phase metadata
  const currentPhase = account?.phase ?? Phase.Phase1;
  const isPhase1 = currentPhase === Phase.Phase1;
  const isPhase2 = currentPhase === Phase.Phase2;
  const isFunded = currentPhase === Phase.Funded;
  const isPendingPayment = account?.status === AccountStatus.PendingPayment;

  const phaseLabel = isPhase1 ? "Phase 1" : isPhase2 ? "Phase 2" : "Funded";

  const phaseBadgeClass = isPhase1
    ? "border-primary/30 bg-primary/10 text-primary"
    : isPhase2
      ? "border-accent/30 bg-accent/10 text-accent"
      : "border-chart-4/30 bg-chart-4/10 text-chart-4";

  const progressBarColor = isPhase1 ? "bg-primary" : "bg-accent";

  // ─ Rule checks (from progress)
  const profitableDaysNum = progress ? Number(progress.profitableDays) : 0;
  const minProfitableDaysNum = progress
    ? Number(progress.minProfitableDays)
    : 3;
  const meetsMinDays = profitableDaysNum >= minProfitableDaysNum;
  const noDrawdownViolation =
    progress &&
    !progress.isDrawdownViolated &&
    !progress.isDailyDrawdownViolated;

  const isPhase1Complete =
    isPhase1 && progress?.isTargetMet && noDrawdownViolation && meetsMinDays;

  const isPhase2Complete =
    isPhase2 && progress?.isTargetMet && noDrawdownViolation && meetsMinDays;

  // ─ Skeleton loading
  if (isLoading) {
    return (
      <div className="p-6 space-y-5" data-ocid="challenge.loading_state">
        <Skeleton className="h-8 w-56 bg-muted/40" />
        <Skeleton className="h-5 w-80 bg-muted/40" />
        <Skeleton className="h-12 w-full bg-muted/40" />
        <Skeleton className="h-40 w-full bg-muted/40" />
        <Skeleton className="h-40 w-full bg-muted/40" />
        <Skeleton className="h-32 w-full bg-muted/40" />
      </div>
    );
  }

  // ─ No account → redirect handled above, show nothing
  if (!account) return null;

  // ─ Pending payment locked state
  if (isPendingPayment) {
    return (
      <div
        className="p-6 flex flex-col items-center justify-center min-h-[60vh]"
        data-ocid="challenge.pending_state"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="card-elevated p-8 max-w-md w-full text-center border-secondary/20"
        >
          <div className="w-16 h-16 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center mx-auto mb-5">
            <Lock className="w-8 h-8 text-secondary" />
          </div>
          <h2 className="font-display font-bold text-xl text-foreground mb-2">
            Challenge Locked
          </h2>
          <p className="font-body text-sm text-muted-foreground mb-6 leading-relaxed">
            Complete a one-time payment of{" "}
            <span className="text-foreground font-semibold">$30</span> to
            activate your 2-phase trading challenge and unlock your funded
            account path.
          </p>
          <Button
            onClick={() => navigate({ to: "/payment" })}
            className="w-full bg-primary text-primary-foreground font-display font-semibold rounded-sm"
            data-ocid="challenge.payment.primary_button"
          >
            Activate Challenge — $30
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      </div>
    );
  }

  // ─ Funded account view
  if (isFunded) {
    return (
      <div className="p-6 space-y-6" data-ocid="challenge.funded.page">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display font-bold text-xl text-foreground">
              Trading Challenge
            </h1>
            <p className="font-body text-sm text-muted-foreground mt-0.5">
              You are a funded trader
            </p>
          </div>
          <Badge
            className={cn(
              "font-display font-semibold text-xs px-3 py-1.5 border",
              "border-chart-4/30 bg-chart-4/10 text-chart-4",
            )}
          >
            <Crown className="w-3.5 h-3.5 mr-1.5" />
            Funded
          </Badge>
        </div>

        {/* Congratulations card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="card-elevated p-8 text-center border-chart-4/30 relative overflow-hidden"
          data-ocid="challenge.funded.card"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-chart-4/5 to-transparent pointer-events-none" />
          <div className="w-20 h-20 rounded-full bg-chart-4/10 border border-chart-4/20 flex items-center justify-center mx-auto mb-5">
            <Trophy className="w-10 h-10 text-chart-4" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-3">
            Congratulations!
          </h2>
          <p className="font-body text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto mb-6">
            You are now a{" "}
            <span className="text-chart-4 font-semibold">funded trader</span>.
            You have successfully completed both phases of the trading
            challenge. Trade with real capital and keep your profits.
          </p>
          <div className="flex justify-center gap-3">
            <div className="px-4 py-3 rounded-sm border border-chart-4/20 bg-chart-4/5">
              <div className="font-mono text-xs text-muted-foreground mb-1">
                Account Balance
              </div>
              <div className="font-mono text-xl font-bold text-chart-4">
                $
                {account.balance.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
            <div className="px-4 py-3 rounded-sm border border-primary/20 bg-primary/5">
              <div className="font-mono text-xs text-muted-foreground mb-1">
                Total P&L
              </div>
              <div
                className={cn(
                  "font-mono text-xl font-bold",
                  account.totalPnl >= 0 ? "text-primary" : "text-secondary",
                )}
              >
                {account.totalPnl >= 0 ? "+" : ""}$
                {account.totalPnl.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Funded milestones */}
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: "Phase 1",
              icon: <CheckCircle2 className="w-4 h-4 text-primary" />,
              color: "primary",
            },
            {
              label: "Phase 2",
              icon: <CheckCircle2 className="w-4 h-4 text-accent" />,
              color: "accent",
            },
            {
              label: "Funded",
              icon: <Star className="w-4 h-4 text-chart-4" />,
              color: "chart-4",
            },
          ].map((step) => (
            <div
              key={step.label}
              className="card-elevated p-3 flex flex-col items-center gap-2"
            >
              {step.icon}
              <span className="font-display text-xs font-semibold text-foreground">
                {step.label}
              </span>
              <span className="font-mono text-xs text-primary">Complete</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─── Active challenge view ──────────────────────────────────────────────────
  return (
    <div className="p-6 space-y-6" data-ocid="challenge.page">
      {/* Header with phase badge */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-xl text-foreground">
            Trading Challenge
          </h1>
          <p className="font-body text-sm text-muted-foreground mt-0.5">
            Complete both phases to unlock your funded account
          </p>
        </div>
        <Badge
          className={cn(
            "font-display font-semibold text-xs px-3 py-1.5 border",
            phaseBadgeClass,
          )}
          data-ocid="challenge.phase.badge"
        >
          {phaseLabel}
        </Badge>
      </div>

      {/* Phase roadmap */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="card-elevated p-4"
        data-ocid="challenge.roadmap.section"
      >
        <div className="flex items-center gap-2 flex-wrap">
          {[
            {
              phase: Phase.Phase1,
              label: "Phase 1",
              target: "8% target",
              colorClass: "border-primary/30 bg-primary/10 text-primary",
            },
            {
              phase: Phase.Phase2,
              label: "Phase 2",
              target: "5% target",
              colorClass: "border-accent/30 bg-accent/10 text-accent",
            },
          ].map((step, i) => {
            const isActive = currentPhase === step.phase;
            const isComplete =
              currentPhase === Phase.Phase2 && step.phase === Phase.Phase1;
            return (
              <div key={step.phase} className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-sm border font-display text-xs font-semibold transition-smooth",
                    isActive
                      ? step.colorClass
                      : isComplete
                        ? "border-primary/20 bg-primary/5 text-primary/60"
                        : "border-border text-muted-foreground",
                  )}
                >
                  {isComplete ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                  ) : isActive ? (
                    <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-muted-foreground/40" />
                  )}
                  {step.label}
                  <span className="opacity-70 font-normal">{step.target}</span>
                </div>
                {i < 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                )}
              </div>
            );
          })}
          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
          <div
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-sm border font-display text-xs font-semibold",
              "border-border text-muted-foreground",
            )}
          >
            <Crown className="w-3.5 h-3.5 opacity-50" />
            Funded
          </div>
        </div>
      </motion.div>

      {/* No progress data */}
      {!progress ? (
        <div
          className="card-elevated p-8 text-center"
          data-ocid="challenge.empty_state"
        >
          <TrendingUp className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
          <div className="font-display font-semibold text-foreground mb-1">
            No Progress Data
          </div>
          <div className="font-body text-sm text-muted-foreground">
            Start trading to track your challenge progress.
          </div>
        </div>
      ) : (
        <>
          {/* ── Active Phase Card ─────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className={cn(
              "card-elevated p-5",
              progress.isTargetMet
                ? isPhase1
                  ? "border-primary/30"
                  : "border-accent/30"
                : "",
            )}
            data-ocid="challenge.active_phase.card"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    "w-8 h-8 rounded-sm flex items-center justify-center",
                    isPhase1 ? "bg-primary/10" : "bg-accent/10",
                  )}
                >
                  <TrendingUp
                    className={cn(
                      "w-4 h-4",
                      isPhase1 ? "text-primary" : "text-accent",
                    )}
                  />
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-foreground">
                    {phaseLabel} Challenge
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    Profit Target: {progress.profitTargetPct}%
                  </div>
                </div>
              </div>

              {/* Status indicator */}
              <div
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-display font-semibold border",
                  progress.isDrawdownViolated ||
                    progress.isDailyDrawdownViolated
                    ? "border-secondary/30 bg-secondary/10 text-secondary"
                    : progress.isTargetMet && meetsMinDays
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-chart-4/30 bg-chart-4/10 text-chart-4",
                )}
                data-ocid="challenge.status.badge"
              >
                {progress.isDrawdownViolated ||
                progress.isDailyDrawdownViolated ? (
                  <>
                    <XCircle className="w-3 h-3" />
                    Rules Violated
                  </>
                ) : progress.isTargetMet && meetsMinDays ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    Target Met
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 rounded-full bg-chart-4 animate-pulse" />
                    On Track
                  </>
                )}
              </div>
            </div>

            {/* Profit progress bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-mono text-muted-foreground">
                  Current Profit
                </span>
                <span
                  className={cn(
                    "font-mono font-bold",
                    progress.currentProfitPct >= 0
                      ? isPhase1
                        ? "text-primary"
                        : "text-accent"
                      : "text-secondary",
                  )}
                >
                  {progress.currentProfitPct >= 0 ? "+" : ""}
                  {progress.currentProfitPct.toFixed(2)}%
                </span>
              </div>
              <ProgressBar
                value={Math.max(progress.currentProfitPct, 0)}
                max={progress.profitTargetPct}
                colorClass={progressBarColor}
              />
              <div className="flex justify-between text-xs text-muted-foreground font-mono">
                <span>0%</span>
                <span>Target: {progress.profitTargetPct}%</span>
              </div>
            </div>

            {/* Days profitable row */}
            <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
              <div>
                <div className="metric-label">Days Profitable</div>
                <div className="font-mono text-lg font-bold text-foreground mt-0.5">
                  <span
                    className={
                      meetsMinDays
                        ? isPhase1
                          ? "text-primary"
                          : "text-accent"
                        : "text-secondary"
                    }
                  >
                    {profitableDaysNum}
                  </span>
                  <span className="text-muted-foreground text-sm font-normal">
                    {" "}
                    / {minProfitableDaysNum} min
                  </span>
                </div>
              </div>
              <div
                className={cn(
                  "px-3 py-1.5 rounded-sm text-xs font-display font-semibold border",
                  meetsMinDays
                    ? "border-primary/20 bg-primary/5 text-primary"
                    : "border-secondary/20 bg-secondary/5 text-secondary",
                )}
              >
                {meetsMinDays
                  ? "✓ Days Met"
                  : `Need ${minProfitableDaysNum - profitableDaysNum} more`}
              </div>
            </div>
          </motion.div>

          {/* ── Challenge Rules ───────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="card-elevated p-5"
            data-ocid="challenge.rules.section"
          >
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-4 h-4 text-muted-foreground" />
              <span className="font-display font-semibold text-sm text-foreground">
                Challenge Rules
              </span>
            </div>
            <div className="space-y-2.5">
              <RulePill
                label="Max Drawdown"
                value={`Limit: ${progress.maxDrawdownPct}%`}
                passing={!progress.isDrawdownViolated}
                current={`${progress.currentDrawdownPct.toFixed(2)}%`}
              />
              <RulePill
                label="Daily Drawdown"
                value={`Limit: ${progress.dailyDrawdownPct}%`}
                passing={!progress.isDailyDrawdownViolated}
                current={`${progress.currentDailyDrawdownPct.toFixed(2)}%`}
              />
              <RulePill
                label="Max Open Trades Per Pair"
                value="Max: 4"
                passing={true}
              />
              <RulePill
                label="Min Profitable Days"
                value={`Min: ${minProfitableDaysNum} days`}
                passing={meetsMinDays}
                current={`${profitableDaysNum} days`}
              />
            </div>
          </motion.div>

          {/* ── Phase 1 Complete Banner ───────────────────────────────────── */}
          {isPhase1Complete && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="card-elevated p-5 border-primary/40 bg-primary/5 relative overflow-hidden"
              data-ocid="challenge.phase1_complete.card"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 pointer-events-none" />
              <div className="relative flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-foreground">
                      Phase 1 Complete! 🎉
                    </div>
                    <div className="font-body text-sm text-muted-foreground mt-0.5">
                      All requirements met. Ready to advance to Phase 2.
                    </div>
                  </div>
                </div>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      className="bg-primary text-primary-foreground font-display font-semibold rounded-sm flex-shrink-0"
                      data-ocid="challenge.advance.open_modal_button"
                    >
                      Advance to Phase 2
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent
                    className="bg-card border-border"
                    data-ocid="challenge.advance.dialog"
                  >
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-display font-bold text-foreground">
                        Advance to Phase 2?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="font-body text-muted-foreground">
                        You will move to Phase 2 with a{" "}
                        <strong className="text-foreground">
                          5% profit target
                        </strong>
                        . Your account metrics will reset for the new phase.
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel
                        className="font-display rounded-sm"
                        data-ocid="challenge.advance.cancel_button"
                      >
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleAdvance}
                        disabled={advancing}
                        className="bg-primary text-primary-foreground font-display rounded-sm"
                        data-ocid="challenge.advance.confirm_button"
                      >
                        {advancing ? "Advancing…" : "Confirm — Advance Phase"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </motion.div>
          )}

          {/* ── Phase 2 Complete Banner ───────────────────────────────────── */}
          {isPhase2Complete && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="card-elevated p-6 border-accent/40 relative overflow-hidden"
              data-ocid="challenge.phase2_complete.card"
            >
              <ConfettiParticles />
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/5 pointer-events-none" />
              <div className="relative text-center">
                <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-8 h-8 text-accent" />
                </div>
                <h2 className="font-display font-bold text-xl text-foreground mb-2">
                  Challenge Passed!
                </h2>
                <p className="font-body text-sm text-muted-foreground mb-5 max-w-xs mx-auto">
                  Outstanding performance. You've completed both phases.{" "}
                  <span className="text-accent font-semibold">
                    Your funded account is unlocked.
                  </span>
                </p>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      className="bg-accent text-accent-foreground font-display font-bold rounded-sm px-6"
                      data-ocid="challenge.claim_funded.open_modal_button"
                    >
                      <Crown className="w-4 h-4 mr-2" />
                      Claim Funded Account
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent
                    className="bg-card border-border"
                    data-ocid="challenge.claim_funded.dialog"
                  >
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-display font-bold text-foreground">
                        Claim Your Funded Account?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="font-body text-muted-foreground">
                        You will be upgraded to a{" "}
                        <strong className="text-foreground">
                          Funded Trader
                        </strong>{" "}
                        account. Trade with real capital and keep your profits.
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel
                        className="font-display rounded-sm"
                        data-ocid="challenge.claim_funded.cancel_button"
                      >
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleAdvance}
                        disabled={advancing}
                        className="bg-accent text-accent-foreground font-display rounded-sm"
                        data-ocid="challenge.claim_funded.confirm_button"
                      >
                        {advancing ? "Processing…" : "Claim Funded Account"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </motion.div>
          )}

          {/* ── Drawdown detail ───────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className={cn(
              "card-elevated p-5",
              progress.isDrawdownViolated || progress.isDailyDrawdownViolated
                ? "border-secondary/30"
                : "",
            )}
            data-ocid="challenge.drawdown.card"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <AlertTriangle
                  className={cn(
                    "w-4 h-4",
                    progress.isDrawdownViolated ||
                      progress.isDailyDrawdownViolated
                      ? "text-secondary"
                      : "text-muted-foreground",
                  )}
                />
                <span className="font-display font-semibold text-sm text-foreground">
                  Drawdown Limits
                </span>
              </div>
              {(progress.isDrawdownViolated ||
                progress.isDailyDrawdownViolated) && (
                <Badge className="bg-secondary/10 text-secondary border-secondary/20 text-xs border">
                  ⚠ Violated
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <div className="font-mono text-xs text-muted-foreground">
                  Max Drawdown
                </div>
                <ProgressBar
                  value={progress.currentDrawdownPct}
                  max={progress.maxDrawdownPct}
                  colorClass={
                    progress.isDrawdownViolated ? "bg-secondary" : "bg-chart-4"
                  }
                />
                <div className="flex justify-between">
                  <span className="font-mono text-xs text-secondary font-semibold">
                    -{progress.currentDrawdownPct.toFixed(2)}%
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    Max: {progress.maxDrawdownPct}%
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="font-mono text-xs text-muted-foreground">
                  Daily Drawdown
                </div>
                <ProgressBar
                  value={progress.currentDailyDrawdownPct}
                  max={progress.dailyDrawdownPct}
                  colorClass={
                    progress.isDailyDrawdownViolated
                      ? "bg-secondary"
                      : "bg-chart-4"
                  }
                />
                <div className="flex justify-between">
                  <span className="font-mono text-xs text-secondary font-semibold">
                    -{progress.currentDailyDrawdownPct.toFixed(2)}%
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    Max: {progress.dailyDrawdownPct}%
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}
