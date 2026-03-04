import { Route, Switch } from "wouter";
import { useAuth } from "@/hooks/use-auth"; // Keep authentication check
import { AdminLayout } from "@/components/AdminLayout";
import { AdminDashboard } from "@/components/AdminDashboard";
import APIConfigPage from "./admin/APIConfigPage";
import WhiteLabelSettingsPage from "./admin/WhiteLabelSettingsPage";
import RevenuePage from "./admin/RevenuePage";
import ChamasManagementPage from "./admin/ChamasManagementPage";
import MembersManagementPage from "./admin/MembersManagementPage";
import ContributionsPage from "./admin/ContributionsPage";
import LoansPage from "./admin/LoansPage";
import WalletPage from "./admin/WalletPage";
import DisputesPage from "./admin/DisputesPage";
import ReportsPage from "./admin/ReportsPage";
import NotificationsPage from "./admin/NotificationsPage";
import SettingsPage from "./admin/SettingsPage";
import IntegrationsPage from "./admin/IntegrationsPage";
import CompliancePage from "./admin/CompliancePage";
import MonitoringPage from "./admin/MonitoringPage";
import { PayoutApprovalQueue } from "@/components/PayoutApprovalQueue";
import { KYCApprovalQueue } from "@/components/KYCApprovalQueue";

export default function AdminPortal() {
    const { user } = useAuth();

    // Double check (though AdminRoute should handle this)
    if (user?.role !== 'admin') {
        return (
            <div className="container p-20 text-center">
                <h1 className="text-4xl font-bold text-destructive">Access Denied</h1>
                <p className="text-slate-500 mt-4 text-xl">This portal is only for platform administrators.</p>
            </div>
        );
    }

    return (
        <AdminLayout>
            <Switch>
                <Route path="/admin/:sub?" component={AdminDashboard} />

                {/* Management */}
                <Route path="/admin/chamas/:sub?" component={ChamasManagementPage} />
                <Route path="/admin/members/:sub?" component={MembersManagementPage} />
                <Route path="/admin/contributions/:sub?" component={ContributionsPage} />
                <Route path="/admin/loans/:sub?" component={LoansPage} />

                {/* Finance */}
                <Route path="/admin/payouts/:sub?">
                    {(params) => <PayoutApprovalQueue isAdmin={true} userId={user.id} />}
                </Route>
                <Route path="/admin/revenue/:sub?" component={RevenuePage} />
                <Route path="/admin/wallet/:sub?" component={WalletPage} />

                {/* Operations */}
                <Route path="/admin/kyc/:sub?">
                    {(params) => <KYCApprovalQueue isAdmin={true} userId={user.id} />}
                </Route>
                <Route path="/admin/disputes/:sub?" component={DisputesPage} />
                <Route path="/admin/reports/:sub?" component={ReportsPage} />
                <Route path="/admin/notifications/:sub?" component={NotificationsPage} />

                {/* System */}
                <Route path="/admin/settings/:sub?" component={SettingsPage} />
                <Route path="/admin/api-config" component={APIConfigPage} />
                <Route path="/admin/integrations/:sub?" component={IntegrationsPage} />
                <Route path="/admin/white-label" component={WhiteLabelSettingsPage} />
                <Route path="/admin/compliance/:sub?" component={CompliancePage} />
                <Route path="/admin/monitoring/:sub?" component={MonitoringPage} />

                {/* Fallback for unknown admin routes */}
                <Route>
                    <div className="p-10 text-center text-slate-500 font-medium">
                        Page not found in Admin Portal
                    </div>
                </Route>
            </Switch>
        </AdminLayout>
    );
}
