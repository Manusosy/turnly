import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
    LayoutDashboard,
    Wallet,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    ChevronLeft,
    ChevronRight,
    Users,
    ShieldCheck,
    BarChart3,
    Code,
    Palette,
    FileText,
    Coins,
    User,
    HandCoins,
    CreditCard,
    AlertTriangle,
    PieChart,
    Link as LinkIcon,
    Scale,
    Activity,
    ChevronDown,
    ChevronUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
    children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [location] = useLocation();
    const { user, logout } = useAuth();

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

    // Admin-specific Navigation Items
    // Admin-specific Navigation Items with Sub-items
    const navItems = [
        // 1. Dashboard
        {
            icon: LayoutDashboard,
            label: "Dashboard",
            href: "/admin",
            subItems: [
                { label: "Overview", href: "/admin" },
                { label: "Analytics", href: "/admin/analytics" },
                { label: "Revenue Snapshot", href: "/admin/revenue" },
                { label: "Active Chamas", href: "/admin/chamas" }
            ]
        },
        // 2. Chamas Management
        {
            icon: Users,
            label: "Chamas",
            href: "/admin/chamas",
            subItems: [
                { label: "All Chamas", href: "/admin/chamas" },
                { label: "Pending Approvals", href: "/admin/chamas/pending" },
                { label: "Suspended", href: "/admin/chamas/suspended" },
                { label: "Archived", href: "/admin/chamas/archived" },
                { label: "Categories", href: "/admin/chamas/categories" },
                { label: "Risk Levels", href: "/admin/chamas/risk" }
            ]
        },
        // 3. Members Management
        {
            icon: User,
            label: "Members",
            href: "/admin/members",
            subItems: [
                { label: "All Members", href: "/admin/members" },
                { label: "Active", href: "/admin/members/active" },
                { label: "Suspended", href: "/admin/members/suspended" },
                { label: "Blacklisted", href: "/admin/members/blacklisted" },
                { label: "KYC Verification", href: "/admin/members/kyc" }
            ]
        },
        // 4. Contributions
        {
            icon: Coins,
            label: "Contributions",
            href: "/admin/contributions",
            subItems: [
                { label: "All Payments", href: "/admin/contributions" },
                { label: "Pending", href: "/admin/contributions/pending" },
                { label: "Late Records", href: "/admin/contributions/late" },
                { label: "Default History", href: "/admin/contributions/defaults" },
                { label: "Cycles", href: "/admin/contributions/cycles" }
            ]
        },
        // 5. Payouts
        {
            icon: HandCoins,
            label: "Payouts",
            href: "/admin/payouts",
            subItems: [
                { label: "Queue", href: "/admin/payouts" },
                { label: "Completed", href: "/admin/payouts/completed" },
                { label: "Failed", href: "/admin/payouts/failed" }
            ]
        },
        // 6. Platform Revenue
        {
            icon: BarChart3,
            label: "Revenue",
            href: "/admin/revenue",
            subItems: [
                { label: "Overview", href: "/admin/revenue" },
                { label: "Breakdown", href: "/admin/revenue/breakdown" },
                { label: "Export", href: "/admin/revenue/export" }
            ]
        },
        // 7. Loans
        {
            icon: CreditCard,
            label: "Loans",
            href: "/admin/loans",
            subItems: [
                { label: "Applications", href: "/admin/loans" },
                { label: "Active", href: "/admin/loans/active" },
                { label: "Repayments", href: "/admin/loans/repayments" },
                { label: "Defaults", href: "/admin/loans/defaults" }
            ]
        },
        // 8. Wallet & Transactions
        {
            icon: Wallet,
            label: "Wallet",
            href: "/admin/wallet",
            subItems: [
                { label: "Ledger", href: "/admin/wallet" },
                { label: "Payouts", href: "/admin/wallet/payouts" },
                { label: "Fees", href: "/admin/wallet/fees" },
                { label: "Reconciliation", href: "/admin/wallet/reconciliation" }
            ]
        },
        // 9. Disputes & Issues
        {
            icon: AlertTriangle,
            label: "Disputes",
            href: "/admin/disputes",
            subItems: [
                { label: "Pending", href: "/admin/disputes" },
                { label: "Resolved", href: "/admin/disputes/resolved" },
                { label: "Fraud Alerts", href: "/admin/disputes/fraud" }
            ]
        },
        // 10. Analytics & Reports
        {
            icon: PieChart,
            label: "Reports",
            href: "/admin/reports",
            subItems: [
                { label: "Analytics", href: "/admin/reports" },
                { label: "Statements", href: "/admin/reports/statements" },
                { label: "Audit Logs", href: "/admin/reports/audit" },
                { label: "Exports", href: "/admin/reports/exports" }
            ]
        },
        // 11. Notifications
        {
            icon: Bell,
            label: "Notifications",
            href: "/admin/notifications",
            subItems: [
                { label: "Broadcast", href: "/admin/notifications" },
                { label: "Alerts", href: "/admin/notifications/alerts" },
                { label: "History", href: "/admin/notifications/history" }
            ]
        },
        // 12. Settings
        {
            icon: Settings,
            label: "Settings",
            href: "/admin/settings",
            subItems: [
                { label: "General", href: "/admin/settings" },
                { label: "API", href: "/admin/settings/api" },
                { label: "White Label", href: "/admin/settings/white-label" },
                { label: "Security", href: "/admin/settings/security" }
            ]
        },
        // 13. Integrations
        {
            icon: LinkIcon,
            label: "Integrations",
            href: "/admin/integrations",
            subItems: [
                { label: "Gateways", href: "/admin/integrations" },
                { label: "Communications", href: "/admin/integrations/communications" },
                { label: "Webhooks", href: "/admin/integrations/webhooks" },
                { label: "Logs", href: "/admin/integrations/logs" }
            ]
        },
        // 14. Compliance & Legal
        {
            icon: Scale,
            label: "Compliance",
            href: "/admin/compliance",
            subItems: [
                { label: "KYC Pipeline", href: "/admin/compliance" },
                { label: "Risk Monitoring", href: "/admin/compliance/risk" },
                { label: "Documents", href: "/admin/compliance/docs" },
                { label: "SAR Reports", href: "/admin/compliance/sar" }
            ]
        },
        // 15. System Monitoring
        {
            icon: Activity,
            label: "Monitoring",
            href: "/admin/monitoring",
            subItems: [
                { label: "Health", href: "/admin/monitoring" },
                { label: "Logs", href: "/admin/monitoring/logs" },
                { label: "Errors", href: "/admin/monitoring/errors" },
                { label: "Metrics", href: "/admin/monitoring/metrics" }
            ]
        },
    ];

    const CollapsibleNavItem = ({ item, isSidebarOpen, location }: { item: any, isSidebarOpen: boolean, location: string }) => {
        const [isOpen, setIsOpen] = useState(location.startsWith(item.href));
        const isActive = location === item.href || (item.subItems && item.subItems.some((s: any) => location === s.href));

        return (
            <div className="space-y-1">
                <div
                    onClick={() => isSidebarOpen && setIsOpen(!isOpen)}
                    className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative cursor-pointer",
                        isActive && !isOpen
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "text-slate-200 hover:text-white hover:bg-slate-800"
                    )}
                >
                    {isActive && !isOpen && (
                        <motion.div
                            layoutId="activeNav"
                            className="absolute left-0 w-1 h-6 bg-emerald-500 rounded-r-full"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        />
                    )}
                    <item.icon className={cn("h-5 w-5 shrink-0 transition-colors", isActive ? "text-emerald-500" : "text-slate-300 group-hover:text-white")} />
                    {isSidebarOpen && (
                        <>
                            <span className="font-medium text-sm whitespace-nowrap flex-1">{item.label}</span>
                            {item.subItems && (
                                <div>
                                    {isOpen ? <ChevronUp size={14} className="text-slate-500" /> : <ChevronDown size={14} className="text-slate-500" />}
                                </div>
                            )}
                        </>
                    )}
                </div>

                <AnimatePresence>
                    {isOpen && isSidebarOpen && item.subItems && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden bg-slate-900/40 rounded-lg ml-2"
                        >
                            <div className="py-1 pl-9 pr-2 space-y-1">
                                {item.subItems.map((sub: any) => {
                                    const isSubActive = location === sub.href;
                                    return (
                                        <Link key={sub.label} href={sub.href}>
                                            <div
                                                className={cn(
                                                    "text-sm py-2 px-3 rounded-md transition-colors cursor-pointer",
                                                    isSubActive
                                                        ? "text-emerald-400 bg-emerald-500/10 font-bold border-l-2 border-emerald-500 rounded-none rounded-r-md ml-[-36px] pl-9"
                                                        : "text-slate-300 hover:text-white hover:bg-white/5"
                                                )}
                                            >
                                                {sub.label}
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-turnly-dark text-white">
            {/* Logo Area */}
            <div className={cn("h-16 flex items-center border-b border-slate-800 transition-all duration-300", isSidebarOpen ? "px-6" : "justify-center px-2")}>
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-turnly flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-green-900/20">
                        A
                    </div>
                    {isSidebarOpen && (
                        <span className="font-display font-bold text-xl tracking-tight">Turnly Admin</span>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 space-y-2 px-3 overflow-y-auto overflow-x-hidden">
                {navItems.map((item) => (
                    <CollapsibleNavItem
                        key={item.label}
                        item={item}
                        isSidebarOpen={isSidebarOpen}
                        location={location}
                    />
                ))}
            </nav>

            {/* Admin Profile Card */}
            <div className="p-4 mt-auto">
                <Card className={cn("bg-slate-800/50 border-slate-700/50 transition-all duration-300 overflow-hidden", !isSidebarOpen && "p-0 bg-transparent border-none")}>
                    {isSidebarOpen ? (
                        <CardContent className="p-4 flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-white/20">
                                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.firstName} ${user?.lastName}`} />
                                <AvatarFallback className="bg-turnly-dark text-turnly">{user?.firstName?.[0]}</AvatarFallback>
                            </Avatar>
                            <div className="overflow-hidden">
                                <p className="text-sm font-bold text-white truncate">{user?.firstName}</p>
                                <p className="text-xs text-slate-400 truncate">Administrator</p>
                            </div>
                        </CardContent>
                    ) : (
                        <div className="flex justify-center">
                            <Avatar className="h-8 w-8 border border-slate-600">
                                <AvatarFallback className="bg-slate-700 text-slate-300">A</AvatarFallback>
                            </Avatar>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-turnly-light flex text-slate-900">
            {/* Desktop Sidebar */}
            <aside
                className={cn(
                    "hidden lg:block h-screen sticky top-0 bg-turnly-dark border-r border-slate-800 transition-all duration-300 z-30",
                    isSidebarOpen ? "w-64" : "w-20"
                )}
            >
                <SidebarContent />

                {/* Toggle Button */}
                <button
                    onClick={toggleSidebar}
                    className="absolute -right-3 top-20 bg-turnly text-white p-1 rounded-full shadow-lg hover:bg-green-600 transition-transform"
                >
                    {isSidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                </button>
            </aside>

            {/* Mobile Sidebar (Drawer) */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={toggleMobileMenu}
                            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
                        />
                        <motion.aside
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                            className="fixed top-0 left-0 bottom-0 w-64 bg-turnly-dark z-50 lg:hidden shadow-2xl"
                        >
                            <div className="absolute top-4 right-4 z-50">
                                <Button variant="ghost" size="icon" onClick={toggleMobileMenu} className="text-slate-400 hover:text-white">
                                    <X size={24} />
                                </Button>
                            </div>
                            <SidebarContent />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-h-screen overflow-hidden bg-turnly-light">
                {/* Top Header */}
                <header className="h-16 bg-white/80 backdrop-blur-md border-b border-green-100 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="lg:hidden text-slate-500" onClick={toggleMobileMenu}>
                            <Menu size={24} />
                        </Button>
                        <h2 className="text-lg font-display font-semibold text-turnly-dark capitalize">
                            {navItems.find(i => location === i.href || location.startsWith(`${i.href}/`))?.label || "Admin Portal"}
                        </h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-turnly rounded-full text-xs font-bold border border-green-100">
                            <ShieldCheck size={14} />
                            Admin Access
                        </div>

                        <div className="h-8 w-[1px] bg-slate-200 mx-1 hidden sm:block"></div>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-2 p-1.5 rounded-full hover:bg-white transition-colors">
                                    <Avatar className="h-8 w-8 border border-green-100">
                                        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.firstName} ${user?.lastName}`} />
                                        <AvatarFallback className="bg-turnly-dark text-white">{user?.firstName?.[0]}</AvatarFallback>
                                    </Avatar>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 mt-2 bg-white border border-slate-200 shadow-xl z-50">
                                <DropdownMenuLabel>Admin Account</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="text-red-600 focus:text-red-700 focus:bg-red-50 cursor-pointer font-medium"
                                    onClick={() => logout()}
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-turnly-light p-4 lg:p-8">
                    <div className="max-w-7xl mx-auto space-y-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
