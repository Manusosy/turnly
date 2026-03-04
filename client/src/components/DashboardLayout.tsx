
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
    LayoutDashboard,
    Wallet,
    PieChart,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    ChevronLeft,
    ChevronRight,
    Users,
    Landmark,
    FileText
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

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [location] = useLocation();
    const { user, logoutMutation } = useAuth();

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

    const [expandedItems, setExpandedItems] = useState<string[]>(["My Chama", "Wallet"]);

    const toggleExpand = (label: string) => {
        setIsSidebarOpen(true); // Open sidebar if it was collapsed
        setExpandedItems(prev =>
            prev.includes(label) ? prev.filter(i => i !== label) : [...prev, label]
        );
    };

    const navItems = [
        { icon: LayoutDashboard, label: "Overview", href: "/chama-dash" },
        {
            icon: Landmark,
            label: "My Chama",
            href: "/chama-dash/chamas",
            subItems: [
                { icon: Users, label: "Members", href: "/chama-dash/chamas#members" },
            ]
        },
        {
            icon: Wallet,
            label: "Wallet",
            href: "/chama-dash/wallet",
            subItems: [
                { icon: FileText, label: "My Contributions", href: "/chama-dash/wallet#transactions" },
                { icon: PieChart, label: "My Payouts", href: "/chama-dash/wallet#payouts" },
            ]
        },
        { icon: Settings, label: "Settings", href: "/chama-dash/settings" },
    ];

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-slate-900 text-white">
            {/* Logo Area */}
            <div className={cn("h-16 flex items-center border-b border-slate-800 transition-all duration-300", isSidebarOpen ? "px-6" : "justify-center px-2")}>
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-900/20">
                        T
                    </div>
                    {isSidebarOpen && (
                        <span className="font-display font-bold text-xl tracking-tight">Turnly</span>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 space-y-1 px-3 overflow-y-auto overflow-x-hidden">
                {navItems.map((item) => {
                    const hasSubItems = item.subItems && item.subItems.length > 0;
                    const isExpanded = expandedItems.includes(item.label);
                    const isParentActive = location === item.href;
                    const isAnyChildActive = item.subItems?.some(sub =>
                        location === sub.href || (sub.href.includes('#') && location + window.location.hash === sub.href)
                    );
                    const isActive = isParentActive || isAnyChildActive;

                    return (
                        <div key={item.label} className="space-y-1">
                            <Link href={hasSubItems ? undefined : item.href}>
                                <div
                                    onClick={() => hasSubItems && toggleExpand(item.label)}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative cursor-pointer",
                                        isActive
                                            ? "bg-emerald-500/10 text-emerald-400"
                                            : "text-slate-400 hover:text-white hover:bg-slate-800"
                                    )}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeNav"
                                            className="absolute left-0 w-1 h-6 bg-emerald-500 rounded-r-full"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                        />
                                    )}
                                    <item.icon className={cn("h-5 w-5 shrink-0", isActive ? "text-emerald-400" : "text-slate-400 group-hover:text-white")} />
                                    {isSidebarOpen && (
                                        <>
                                            <span className="font-medium text-sm whitespace-nowrap flex-1">{item.label}</span>
                                            {hasSubItems && (
                                                <ChevronRight className={cn("h-4 w-4 transition-transform duration-200", isExpanded && "rotate-90")} />
                                            )}
                                        </>
                                    )}
                                </div>
                            </Link>

                            {/* Sub Items */}
                            <AnimatePresence>
                                {isSidebarOpen && hasSubItems && isExpanded && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden space-y-1 ml-4 border-l border-slate-800"
                                    >
                                        {item.subItems.map((sub) => {
                                            const isSubActive = location === sub.href || (sub.href.includes('#') && location + window.location.hash === sub.href);
                                            return (
                                                <Link key={sub.label} href={sub.href}>
                                                    <div className={cn(
                                                        "flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 group ml-2",
                                                        isSubActive
                                                            ? "text-emerald-400 bg-emerald-500/5 shadow-sm"
                                                            : "text-slate-500 hover:text-white hover:bg-slate-800/50"
                                                    )}>
                                                        <sub.icon className={cn("h-4 w-4 shrink-0", isSubActive ? "text-emerald-400" : "text-slate-500 group-hover:text-slate-300")} />
                                                        <span className="text-xs font-medium whitespace-nowrap">{sub.label}</span>
                                                    </div>
                                                </Link>
                                            )
                                        })}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </nav>

            {/* Needs Help Card */}
            <div className="p-4 mt-auto">
                <Card className={cn("bg-slate-800/50 border-slate-700/50 transition-all duration-300 overflow-hidden", !isSidebarOpen && "p-0 bg-transparent border-none")}>
                    {isSidebarOpen ? (
                        <CardContent className="p-4 space-y-3">
                            <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                <Bell className="h-4 w-4 text-emerald-400" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-white">Needs Help?</h4>
                                <p className="text-xs text-slate-400">Contact our team for support.</p>
                            </div>
                            <Link href="/how-it-works">
                                <Button variant="secondary" size="sm" className="w-full bg-slate-700 hover:bg-slate-600 text-white border-none h-8 text-xs gap-2">
                                    Contact Support
                                    <ChevronRight className="h-3 w-3" />
                                </Button>
                            </Link>
                        </CardContent>
                    ) : (
                        <div className="flex justify-center">
                            <Link href="/how-it-works">
                                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white">
                                    <Bell className="h-5 w-5" />
                                </Button>
                            </Link>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Desktop Sidebar */}
            <aside
                className={cn(
                    "hidden lg:block h-screen sticky top-0 bg-slate-900 border-r border-slate-800 transition-all duration-300 z-30",
                    isSidebarOpen ? "w-64" : "w-20"
                )}
            >
                <SidebarContent />

                {/* Toggle Button */}
                <button
                    onClick={toggleSidebar}
                    className="absolute -right-3 top-20 bg-emerald-500 text-white p-1 rounded-full shadow-lg hover:bg-emerald-600 transition-transform"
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
                            className="fixed top-0 left-0 bottom-0 w-64 bg-slate-900 z-50 lg:hidden shadow-2xl"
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
            <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
                {/* Top Header */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="lg:hidden text-slate-500" onClick={toggleMobileMenu}>
                            <Menu size={24} />
                        </Button>
                        <h2 className="text-lg font-display font-semibold text-slate-800 capitalize">
                            {navItems.find(i => i.href === location)?.label || "Dashboard"}
                        </h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600 relative hidden sm:flex">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </Button>

                        <div className="h-8 w-[1px] bg-slate-200 mx-1 hidden sm:block"></div>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 transition-colors">
                                    <Avatar className="h-8 w-8 border border-slate-200">
                                        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.firstName} ${user?.lastName}`} />
                                        <AvatarFallback className="bg-emerald-100 text-emerald-700">{user?.firstName?.[0]}{user?.lastName?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="hidden md:block text-left mr-2">
                                        <p className="text-xs font-bold text-slate-900 truncate">{user?.firstName} {user?.lastName}</p>
                                        <p className="text-[10px] text-slate-500 truncate leading-none capitalize">{user?.role || "Member"}</p>
                                    </div>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 mt-2">
                                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <Link href="/chama-dash/settings">
                                    <DropdownMenuItem className="cursor-pointer">
                                        <Users className="mr-2 h-4 w-4" />
                                        <span>Profile Settings</span>
                                    </DropdownMenuItem>
                                </Link>
                                <Link href="/chama-dash/settings#account">
                                    <DropdownMenuItem className="cursor-pointer">
                                        <Settings className="mr-2 h-4 w-4" />
                                        <span>Account Security</span>
                                    </DropdownMenuItem>
                                </Link>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="text-red-600 focus:text-red-700 focus:bg-red-50 cursor-pointer font-medium"
                                    onClick={() => logoutMutation.mutate()}
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50/50 p-4 lg:p-8">
                    <div className="max-w-7xl mx-auto space-y-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
