import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Activity,
  Briefcase,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  TrendingUp,
  X,
} from "lucide-react";
import { useAccount } from "./hooks/use-account";
import { useCurrentPrice } from "./hooks/use-current-price";
import { useUIStore } from "./store";
import { AccountStatus, Phase } from "./types";

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Challenge", path: "/challenge", icon: TrendingUp },
  { label: "Positions", path: "/positions", icon: Briefcase },
  { label: "Settings", path: "/settings", icon: Settings },
];

function getPhaseBadge(phase: Phase, status: AccountStatus) {
  if (status === AccountStatus.PendingPayment) {
    return {
      label: "Payment Required",
      className: "bg-secondary/20 text-secondary border-secondary/40",
    };
  }
  if (status === AccountStatus.Failed) {
    return {
      label: "Failed",
      className: "bg-destructive/20 text-destructive border-destructive/40",
    };
  }
  if (status === AccountStatus.Passed) {
    return {
      label: "Passed",
      className: "bg-primary/20 text-primary border-primary/40",
    };
  }
  if (phase === Phase.Phase1) {
    return {
      label: "Phase 1",
      className: "bg-primary/15 text-primary border-primary/30",
    };
  }
  if (phase === Phase.Phase2) {
    return {
      label: "Phase 2",
      className: "bg-accent/15 text-accent border-accent/30",
    };
  }
  return {
    label: "Funded",
    className: "bg-primary/25 text-primary border-primary/50",
  };
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { sidebarOpen, setSidebarOpen, toggleSidebar } = useUIStore();
  const { clear, isAuthenticated } = useInternetIdentity();
  const { data: account } = useAccount();
  const { data: price } = useCurrentPrice();
  const location = useLocation();

  const phaseBadge = account
    ? getPhaseBadge(account.phase, account.status)
    : null;

  const principalShort = isAuthenticated ? "Account" : "Guest";

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar overlay on mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
          role="presentation"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-50 w-56 flex flex-col bg-sidebar border-r border-border",
          "transition-transform duration-200 ease-in-out",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-border h-14">
          <Link
            to="/dashboard"
            className="flex items-center gap-2"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="w-7 h-7 rounded-sm bg-primary flex items-center justify-center">
              <Activity className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-sm text-foreground tracking-tight">
              FundedTrader
            </span>
          </Link>
          <button
            type="button"
            className="lg:hidden text-muted-foreground hover:text-foreground transition-smooth"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-2 py-4 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              location.pathname.startsWith(`${item.path}/`);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                data-ocid={`nav.${item.label.toLowerCase()}.link`}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-display font-medium transition-smooth",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Live price ticker */}
        <div className="px-3 py-3 border-t border-border">
          <div className="flex items-center justify-between px-2 py-1.5 rounded-sm bg-muted/40">
            <span className="font-mono text-xs text-muted-foreground">
              XAU/USD
            </span>
            <span className="font-mono text-xs font-bold text-primary">
              {price ? `$${price.toFixed(2)}` : "—"}
            </span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-14 flex items-center gap-3 px-4 bg-card border-b border-border shrink-0">
          {/* Mobile hamburger */}
          <button
            type="button"
            className="lg:hidden text-muted-foreground hover:text-foreground transition-smooth p-1"
            onClick={toggleSidebar}
            aria-label="Open sidebar"
            data-ocid="nav.menu.toggle"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Phase badge */}
          {phaseBadge && (
            <Badge
              variant="outline"
              className={cn(
                "font-display text-xs font-semibold shrink-0",
                phaseBadge.className,
              )}
              data-ocid="header.phase.badge"
            >
              {phaseBadge.label}
            </Badge>
          )}

          {/* Balance */}
          {account && (
            <div className="hidden sm:flex items-center gap-1.5 text-sm">
              <span className="text-muted-foreground font-body text-xs">
                Balance
              </span>
              <span className="font-mono font-bold text-foreground">
                $
                {account.balance.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </span>
              <span className="text-muted-foreground mx-1">·</span>
              <span className="text-muted-foreground font-body text-xs">
                Equity
              </span>
              <span
                className={cn(
                  "font-mono font-bold text-sm",
                  account.equity >= account.startingBalance
                    ? "text-primary"
                    : "text-secondary",
                )}
              >
                $
                {account.equity.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          )}

          <div className="flex-1" />

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 font-display text-xs text-muted-foreground hover:text-foreground"
                data-ocid="header.user.menu"
              >
                <div className="w-6 h-6 rounded-sm bg-muted flex items-center justify-center">
                  <span className="text-xs font-bold text-foreground">
                    {principalShort[0]}
                  </span>
                </div>
                {principalShort}
                <ChevronDown className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44 bg-popover border-border"
            >
              <DropdownMenuItem asChild>
                <Link
                  to="/settings"
                  className="cursor-pointer font-display text-sm"
                >
                  Account Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={clear}
                className="text-secondary cursor-pointer font-display text-sm"
                data-ocid="header.logout.button"
              >
                <LogOut className="w-3.5 h-3.5 mr-2" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-background">{children}</main>
      </div>
    </div>
  );
}
