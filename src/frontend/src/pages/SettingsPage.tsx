import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Activity, LogOut, Shield, User } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "../hooks/use-account";
import { AccountStatus, Phase } from "../types";

export default function SettingsPage() {
  const { clear, identity, isAuthenticated } = useInternetIdentity();
  const { data: account } = useAccount();

  const principal = identity?.getPrincipal().toText() ?? "—";
  const principalShort =
    principal !== "—" ? `${principal.slice(0, 8)}…${principal.slice(-6)}` : "—";

  const handleLogout = () => {
    clear();
    toast.success("Signed out successfully.");
  };

  return (
    <div className="p-6 max-w-2xl space-y-6" data-ocid="settings.page">
      <div>
        <h1 className="font-display font-bold text-xl text-foreground">
          Account Settings
        </h1>
        <p className="font-body text-sm text-muted-foreground mt-0.5">
          Manage your trading account and identity
        </p>
      </div>

      {/* Identity card */}
      <div className="card-elevated p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <User className="w-4 h-4 text-muted-foreground" />
          <span className="font-display font-semibold text-sm text-foreground">
            Identity
          </span>
        </div>
        <Separator className="bg-border" />
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="metric-label mb-1">Status</div>
            <Badge
              variant="outline"
              className={cn(
                "font-display text-xs",
                isAuthenticated
                  ? "text-primary border-primary/30 bg-primary/5"
                  : "text-muted-foreground border-border",
              )}
            >
              {isAuthenticated ? "Connected" : "Disconnected"}
            </Badge>
          </div>
          <div>
            <div className="metric-label mb-1">Principal</div>
            <div className="font-mono text-xs text-foreground bg-muted/30 rounded-sm px-2 py-1 inline-block">
              {principalShort}
            </div>
          </div>
        </div>
      </div>

      {/* Account card */}
      {account && (
        <div className="card-elevated p-5 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-muted-foreground" />
            <span className="font-display font-semibold text-sm text-foreground">
              Trading Account
            </span>
          </div>
          <Separator className="bg-border" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="metric-label mb-1">Account ID</div>
              <div className="font-mono text-sm text-foreground">
                #{account.id.toString()}
              </div>
            </div>
            <div>
              <div className="metric-label mb-1">Phase</div>
              <Badge
                variant="outline"
                className={cn(
                  "font-display text-xs",
                  account.phase === Phase.Phase1 &&
                    "text-primary border-primary/30 bg-primary/5",
                  account.phase === Phase.Phase2 &&
                    "text-accent border-accent/30 bg-accent/5",
                  account.phase === Phase.Funded &&
                    "text-primary border-primary/30 bg-primary/5",
                )}
              >
                {account.phase === Phase.Phase1
                  ? "Phase 1"
                  : account.phase === Phase.Phase2
                    ? "Phase 2"
                    : "Funded"}
              </Badge>
            </div>
            <div>
              <div className="metric-label mb-1">Status</div>
              <Badge
                variant="outline"
                className={cn(
                  "font-display text-xs",
                  account.status === AccountStatus.Active &&
                    "text-primary border-primary/30 bg-primary/5",
                  account.status === AccountStatus.PendingPayment &&
                    "text-secondary border-secondary/30 bg-secondary/5",
                  account.status === AccountStatus.Failed &&
                    "text-destructive border-destructive/30 bg-destructive/5",
                )}
              >
                {account.status}
              </Badge>
            </div>
            <div>
              <div className="metric-label mb-1">Starting Balance</div>
              <div className="font-mono text-sm text-foreground">
                $
                {account.startingBalance.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </div>
            </div>
            <div>
              <div className="metric-label mb-1">Current Balance</div>
              <div className="font-mono text-sm font-bold text-foreground">
                $
                {account.balance.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </div>
            </div>
            <div>
              <div className="metric-label mb-1">Payment Confirmed</div>
              <Badge
                variant="outline"
                className={cn(
                  "font-display text-xs",
                  account.paymentConfirmed
                    ? "text-primary border-primary/30 bg-primary/5"
                    : "text-muted-foreground border-border",
                )}
              >
                {account.paymentConfirmed ? "✓ Paid" : "Pending"}
              </Badge>
            </div>
          </div>
        </div>
      )}

      {/* Danger zone */}
      <div className="card-elevated p-5 border-secondary/20">
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-4 h-4 text-secondary" />
          <span className="font-display font-semibold text-sm text-foreground">
            Session
          </span>
        </div>
        <Separator className="bg-border my-3" />
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display font-medium text-sm text-foreground">
              Sign Out
            </div>
            <div className="font-body text-xs text-muted-foreground mt-0.5">
              Disconnect your Internet Identity from this app.
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="font-display text-secondary border-secondary/30 hover:bg-secondary/10 rounded-sm"
            data-ocid="settings.logout.button"
          >
            <LogOut className="w-3.5 h-3.5 mr-1.5" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
