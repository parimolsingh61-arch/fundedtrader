import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  Navigate,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Layout } from "./Layout";
import LoginPage from "./pages/LoginPage";

// Lazy pages
import { Suspense, lazy } from "react";
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ChallengePage = lazy(() => import("./pages/ChallengePage"));
const PositionsPage = lazy(() => import("./pages/PositionsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const PaymentPage = lazy(() => import("./pages/PaymentPage"));

function PageLoader() {
  return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-8 w-48 bg-muted/40" />
      <Skeleton className="h-64 w-full bg-muted/40" />
      <Skeleton className="h-32 w-full bg-muted/40" />
    </div>
  );
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { loginStatus, isAuthenticated } = useInternetIdentity();

  if (loginStatus === "initializing") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="font-mono text-xs text-muted-foreground">
            Connecting…
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  return <Layout>{children}</Layout>;
}

// Root
const rootRoute = createRootRoute({ component: Outlet });

// Login
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: function LoginRoute() {
    const { isAuthenticated } = useInternetIdentity();
    if (isAuthenticated) return <Navigate to="/dashboard" />;
    return <LoginPage />;
  },
});

// Dashboard
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: function DashboardRoute() {
    return (
      <AuthGuard>
        <Suspense fallback={<PageLoader />}>
          <DashboardPage />
        </Suspense>
      </AuthGuard>
    );
  },
});

// Challenge
const challengeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/challenge",
  component: function ChallengeRoute() {
    return (
      <AuthGuard>
        <Suspense fallback={<PageLoader />}>
          <ChallengePage />
        </Suspense>
      </AuthGuard>
    );
  },
});

// Positions
const positionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/positions",
  component: function PositionsRoute() {
    return (
      <AuthGuard>
        <Suspense fallback={<PageLoader />}>
          <PositionsPage />
        </Suspense>
      </AuthGuard>
    );
  },
});

// Settings
const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: function SettingsRoute() {
    return (
      <AuthGuard>
        <Suspense fallback={<PageLoader />}>
          <SettingsPage />
        </Suspense>
      </AuthGuard>
    );
  },
});

// Payment
const paymentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/payment",
  component: function PaymentRoute() {
    return (
      <AuthGuard>
        <Suspense fallback={<PageLoader />}>
          <PaymentPage />
        </Suspense>
      </AuthGuard>
    );
  },
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  dashboardRoute,
  challengeRoute,
  positionsRoute,
  settingsRoute,
  paymentRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
