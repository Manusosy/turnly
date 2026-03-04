import { useAllContributions, useAllPayouts, useRiskFlags } from "@/hooks/use-admin";
import { useChamas } from "@/hooks/use-chamas";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Users, Wallet, AlertCircle, BarChart3, TrendingUp, TrendingDown, Activity, Globe } from "lucide-react";

export function AdminDashboard() {
    const { data: chamas, isLoading: loadingChamas } = useChamas();
    const { data: contributions, isLoading: loadingContributions } = useAllContributions();
    const { data: payouts, isLoading: loadingPayouts } = useAllPayouts();
    const { data: riskFlags } = useRiskFlags();

    const isLoading = loadingChamas || loadingContributions || loadingPayouts;

    const formatKES = (amount: number) =>
        new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(amount);

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
                </div>
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    const totalVolume = contributions?.reduce((acc, c) => acc + (c.amount || 0), 0) || 0;
    const totalRevenue = payouts?.reduce((acc, p) => acc + (p.platform_fee || 0), 0) || 0;
    const activeRiskFlags = riskFlags?.filter(f => f.status === 'active').length || 0;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark flex items-center gap-3">
                        <Activity className="text-emerald-500" size={32} /> Command Center
                    </h1>
                    <p className="text-slate-600 mt-1">
                        Real-time synthesis of platform liquidity, member growth, and risk oversight.
                    </p>
                </div>
                <div className="flex gap-2 bg-white border border-slate-200 p-1 rounded-lg">
                    <Badge variant="outline" className="text-[10px] font-bold text-slate-500 gap-1 uppercase border-none">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Infrastructure Live
                    </Badge>
                </div>
            </div>

            {/* Core KPI Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Gross Volume (GMV)</CardDescription>
                        <CardTitle className="text-2xl font-bold text-slate-900">{formatKES(totalVolume)}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold">
                            <TrendingUp size={12} /> +12.5% vs Last Period
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Platform Yield</CardDescription>
                        <CardTitle className="text-2xl font-bold text-emerald-600">{formatKES(totalRevenue)}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                            3% Standard Commission
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Members</CardDescription>
                        <CardTitle className="text-2xl font-bold text-slate-900">{chamas?.reduce((acc, c) => acc + (c.maxMembers || 0), 0) || 0}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                            {chamas?.length || 0} Registered Groups
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Risk Threshold</CardDescription>
                        <CardTitle className={`text-2xl font-bold ${activeRiskFlags > 0 ? 'text-red-600' : 'text-slate-900'}`}>
                            {activeRiskFlags} Active Flags
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className={`flex items-center gap-1 text-xs font-bold ${activeRiskFlags > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                            {activeRiskFlags > 0 ? <AlertCircle size={12} /> : <ShieldCheck size={12} />}
                            {activeRiskFlags > 0 ? 'Requires Mediation' : 'Security Clear'}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Visual Chart Placeholder */}
                <Card className="lg:col-span-2 border-none shadow-none bg-white border border-slate-100 pb-0">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-xl font-bold">Liquidity Trends</CardTitle>
                            <CardDescription>Inflow vs Outflow velocity over 30 days.</CardDescription>
                        </div>
                        <Button variant="outline" size="sm" className="bg-white border-slate-200 text-xs">Full Analysis</Button>
                    </CardHeader>
                    <CardContent className="h-[300px] flex items-end gap-2 px-6">
                        {[40, 60, 45, 80, 55, 90, 70, 85, 60, 75, 50, 95].map((h, i) => (
                            <div key={i} className="flex-1 space-y-2">
                                <div className="flex gap-0.5 h-[200px] items-end">
                                    <div className="w-full bg-emerald-500/80 rounded-t-sm" style={{ height: `${h}%` }} />
                                    <div className="w-full bg-blue-500/80 rounded-t-sm" style={{ height: `${h * 0.7}%` }} />
                                </div>
                                <div className="text-[10px] text-slate-400 text-center uppercase tracking-tighter">W{i + 1}</div>
                            </div>
                        ))}
                    </CardContent>
                    <div className="px-6 py-4 bg-slate-50/50 border-t flex justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Contributions</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-blue-500" />
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Payouts</span>
                            </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">Auto-refreshing in 4s...</span>
                    </div>
                </Card>

                {/* System Health / Global Reach */}
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader>
                        <CardTitle className="text-xl font-bold">Platform Reach</CardTitle>
                        <CardDescription>Geographic and sector distribution.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {[
                            { label: "Nairobi County", val: 65 },
                            { label: "Mombasa County", val: 15 },
                            { label: "Kisumu County", val: 12 },
                            { label: "Other Regions", val: 8 },
                        ].map((reg, i) => (
                            <div key={i} className="space-y-1">
                                <div className="flex justify-between text-xs font-medium">
                                    <span>{reg.label}</span>
                                    <span className="text-slate-500">{reg.val}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500" style={{ width: `${reg.val}%` }} />
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
