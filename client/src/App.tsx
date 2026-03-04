import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Navigation } from "@/components/Navigation"; // Keep for public pages if needed, or remove if unused in PrivateRoute
import { ScrollToTop } from "@/components/ScrollToTop";
import { Loader2 } from "lucide-react";
import { ErrorBoundary } from "@/components/ErrorBoundary";

import Dashboard from "@/pages/Dashboard";
import ChamaDetails from "@/pages/ChamaDetails";
import LandingPage from "@/pages/LandingPage";
import UserProfile from "@/pages/UserProfile";
import AdminPortal from "@/pages/AdminPortal";
import AdminAuthPage from "@/pages/AdminAuthPage";
import PrivacyPage from "@/pages/PrivacyPage";
import TermsPage from "@/pages/TermsPage";
import DPAPage from "@/pages/DPAPage";
import SecurityPage from "@/pages/SecurityPage";
import CompliancePage from "@/pages/CompliancePage";
import CookiesPage from "@/pages/CookiesPage";
import HowItWorksPage from "@/pages/HowItWorksPage";
import KYCPage from "@/pages/KYCPage";
import AuthPage from "@/pages/AuthPage";
import WalletPage from "@/pages/WalletPage";
import ReportsPage from "@/pages/ReportsPage";
import SettingsPage from "@/pages/SettingsPage";
import NotFound from "@/pages/not-found";

function PrivateRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <LandingPage />;
  }

  return (
    <DashboardLayout>
      <Component />
    </DashboardLayout>
  );
}

function LandingRoute() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user) {
    setLocation("/chama-dash");
    return null;
  }

  return <LandingPage />;
}

function AdminRoute() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // If not logged in, show AdminAuthPage (Restricted Interface)
  if (!user) {
    return <AdminAuthPage />;
  }

  // If logged in but not admin, redirect to user dashboard
  if (user.role !== 'admin') {
    setLocation("/chama-dash");
    return null;
  }

  // If logged in and admin, show Admin Portal
  return <AdminPortal />;
}

function Router() {

  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={LandingRoute} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/dpa" component={DPAPage} />
      <Route path="/security" component={SecurityPage} />
      <Route path="/compliance" component={CompliancePage} />
      <Route path="/cookies" component={CookiesPage} />
      <Route path="/how-it-works" component={HowItWorksPage} />
      <Route path="/auth" component={AuthPage} />

      {/* Chama Dashboard Routes (Bank-Grade Layout) */}
      <Route path="/chama-dash" component={() => <PrivateRoute component={Dashboard} />} />
      <Route path="/chama-dash/chamas" component={() => <PrivateRoute component={Dashboard} />} />
      <Route path="/chama-dash/wallet" component={() => <PrivateRoute component={WalletPage} />} />
      <Route path="/chama-dash/reports" component={() => <PrivateRoute component={ReportsPage} />} />
      <Route path="/chama-dash/settings" component={() => <PrivateRoute component={SettingsPage} />} />

      {/* Detail Routes - Keep these top-level or move if requested, but "chama-dash/chamas/:id" might be deep. 
          For now keeping detail pages as is or should they be /chama-dash/chama/:id? 
          User said "chama-dash/page". Let's try to keep them consistent if possible, 
          but technically they are sub-apps. I'll leave them at /chamas/:id for now 
          unless explicitly asked to move DETAIL pages. The user asked for dashboard pages.
      */}
      <Route path="/chamas/:id" component={() => <PrivateRoute component={ChamaDetails} />} />
      <Route path="/profile" component={() => <PrivateRoute component={UserProfile} />} />
      <Route path="/admin" component={AdminRoute} />
      <Route path="/admin/:rest*" component={AdminRoute} />
      <Route path="/kyc" component={() => <PrivateRoute component={KYCPage} />} />

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <TooltipProvider>
          <Toaster />
          <ScrollToTop />
          <Router />
        </TooltipProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}

export default App;
