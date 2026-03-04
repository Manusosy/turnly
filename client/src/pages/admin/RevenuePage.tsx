import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Clock, Activity, Download } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";

export default function RevenuePage() {
    const [location, setLocation] = useLocation();
    const { data: payouts, isLoading } = useQuery({
        queryKey: ['admin-revenue-payouts'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('payouts')
                .select(`
                    *,
                    chama:chamas(name),
                    member:chama_members(
                        user:profiles(full_name)
                    )
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data;
        }
    });

    // Calculate Metrics
    const totalRevenue = payouts
        ?.filter((p: any) => p.status === 'paid')
        .reduce((sum: number, p: any) => sum + (p.platform_fee || 0), 0) || 0;

    const pendingRevenue = payouts
        ?.filter((p: any) => p.status === 'pending' || p.status === 'processing')
        .reduce((sum: number, p: any) => sum + (p.platform_fee || 0), 0) || 0;

    // Estimate MRR (Monthly Recurring Revenue)
    const last30DaysRevenue = payouts
        ?.filter((p: any) => p.status === 'paid' && p.paid_at && new Date(p.paid_at!).getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000)
        .reduce((sum: number, p: any) => sum + (p.platform_fee || 0), 0) || 0;

    const mrr = last30DaysRevenue;

    // Format currency
    const formatKES = (amount: number) =>
        new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(amount);

    // CSV Export Logic
    const handleExport = () => {
        if (!payouts) return;

        const headers = ['Date', 'Chama', 'Cycle', 'Gross Amount', 'Platform Fee', 'Net Payout', 'Status'];
        const rows = payouts.map((p: any) => {
            const gross = (p.amount || 0) + (p.platform_fee || 0);
            return [
                new Date(p.created_at || p.due_date || Date.now()).toLocaleDateString(),
                p.chama?.name || 'Unknown',
                p.cycle_number,
                gross,
                p.platform_fee || 0,
                p.amount,
                p.status
            ];
        });

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `revenue_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const activeTab = location.split('/').pop() === 'revenue' ? 'overview' : location.split('/').pop() || 'overview';

    const handleTabChange = (value: string) => {
        if (value === 'overview') {
            setLocation('/admin/revenue');
        } else {
            setLocation(`/admin/revenue/${value}`);
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-10 w-32" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-32" />
                    <Skeleton className="h-32" />
                    <Skeleton className="h-32" />
                </div>
                <Skeleton className="h-96" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark flex items-center gap-3">
                        <TrendingUp className="text-emerald-500" size={32} /> Financial Control Center
                    </h1>
                    <p className="text-slate-600 mt-1">
                        Track platform revenue, retention fees, and recurring income.
                    </p>
                </div>
                <Button onClick={handleExport} variant="outline" className="gap-2 shrink-0">
                    <Download className="w-4 h-4" />
                    Export CSV
                </Button>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="overview" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Overview</TabsTrigger>
                    <TabsTrigger value="breakdown" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Breakdown</TabsTrigger>
                    <TabsTrigger value="export" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Export</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-8 mt-0 outline-none">
                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="border-none shadow-none bg-white border border-slate-100">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Revenue</CardDescription>
                                <CardTitle className="text-2xl font-bold text-slate-900">{formatKES(totalRevenue)}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50/50 px-2 py-1 rounded">
                                    <TrendingUp size={12} />
                                    <span>+3.0% retention rate</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-none bg-white border border-slate-100">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Clearance</CardDescription>
                                <CardTitle className="text-2xl font-bold text-slate-900">{formatKES(pendingRevenue)}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 bg-blue-50/50 px-2 py-1 rounded">
                                    <Clock size={12} />
                                    <span>Processing payouts</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-none bg-white border border-slate-100">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">30-Day Revenue (MRR)</CardDescription>
                                <CardTitle className="text-2xl font-bold text-slate-900">{formatKES(mrr)}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="inline-flex items-center gap-2 text-xs font-bold text-purple-600 bg-purple-50/50 px-2 py-1 rounded">
                                    <Activity size={12} />
                                    <span>Actual realized fees</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Revenue Stream Table */}
                    <Card className="border-none shadow-none bg-white border border-slate-100">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold text-turnly-dark">Recent Revenue Events</CardTitle>
                            <CardDescription>Log of platform fees retained from processed payouts.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Source (Chama)</TableHead>
                                        <TableHead>Gross Amount</TableHead>
                                        <TableHead>Fee (3%)</TableHead>
                                        <TableHead>Net Payout</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payouts?.slice(0, 10).map((payout: any) => {
                                        const gross = (payout.amount || 0) + (payout.platform_fee || 0);
                                        return (
                                            <TableRow key={payout.id}>
                                                <TableCell className="text-slate-500 text-sm">
                                                    {new Date(payout.created_at || payout.due_date || Date.now()).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium text-slate-900">{payout.chama?.name || 'Unknown Chama'}</div>
                                                    <div className="text-xs text-slate-400">Cycle {payout.cycle_number}</div>
                                                </TableCell>
                                                <TableCell className="text-slate-500">
                                                    {formatKES(gross)}
                                                </TableCell>
                                                <TableCell className="font-bold text-emerald-600">
                                                    +{formatKES(payout.platform_fee || 0)}
                                                </TableCell>
                                                <TableCell className="font-medium text-slate-700">
                                                    {formatKES(payout.amount)}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={payout.status === 'paid' ? 'default' : 'secondary'} className="capitalize">
                                                        {payout.status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                    {(!payouts || payouts.length === 0) && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                                                No recent revenue events found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="chama" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold text-turnly-dark">Revenue by Chama</CardTitle>
                            <CardDescription>Performance breakdown across different savings groups.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Chama Name</TableHead>
                                        <TableHead>Payouts</TableHead>
                                        <TableHead>Total Volume</TableHead>
                                        <TableHead>Platform Revenue</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {Object.entries(payouts?.reduce((acc: any, p: any) => {
                                        const name = p.chama?.name || 'Unknown';
                                        if (!acc[name]) acc[name] = { count: 0, volume: 0, revenue: 0 };
                                        acc[name].count += 1;
                                        acc[name].volume += (p.amount + p.platform_fee);
                                        if (p.status === 'paid') acc[name].revenue += p.platform_fee;
                                        return acc;
                                    }, {}) || {}).map(([name, stats]: [string, any]) => (
                                        <TableRow key={name}>
                                            <TableCell className="font-semibold text-slate-900">{name}</TableCell>
                                            <TableCell>{stats.count}</TableCell>
                                            <TableCell>{formatKES(stats.volume)}</TableCell>
                                            <TableCell className="text-emerald-600 font-bold">{formatKES(stats.revenue)}</TableCell>
                                            <TableCell className="text-right"><Button variant="ghost" size="sm">Details</Button></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="member" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold text-turnly-dark">Revenue by Member</CardTitle>
                            <CardDescription>Individual member contribution to platform earnings.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Member Name</TableHead>
                                        <TableHead>Payouts Received</TableHead>
                                        <TableHead>Total Fees Paid</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {Object.entries(payouts?.reduce((acc: any, p: any) => {
                                        const name = p.member?.user?.full_name || 'Anonymous User';
                                        if (!acc[name]) acc[name] = { count: 0, fees: 0 };
                                        if (p.status === 'paid') {
                                            acc[name].count += 1;
                                            acc[name].fees += p.platform_fee;
                                        }
                                        return acc;
                                    }, {}) || {}).map(([name, stats]: [string, any]) => (
                                        <TableRow key={name}>
                                            <TableCell className="font-semibold text-slate-900">{name}</TableCell>
                                            <TableCell>{stats.count}</TableCell>
                                            <TableCell className="text-emerald-600 font-bold">{formatKES(stats.fees)}</TableCell>
                                            <TableCell className="text-right"><Button variant="ghost" size="sm">Audit</Button></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="month" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center text-slate-400">
                        <Clock className="mx-auto h-12 w-12 opacity-20 mb-4" />
                        <CardTitle className="text-slate-900">Monthly Projections</CardTitle>
                        <CardDescription>Aggregate monthly revenue and growth curves are under construction.</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="settings" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <TrendingUp className="mx-auto h-12 w-12 text-emerald-100 mb-4" />
                        <CardTitle className="text-slate-900">Commission Management</CardTitle>
                        <CardDescription>The current platform commission is locked at **3.0%**. You can manage global and granular overrides in System Settings.</CardDescription>
                        <div className="mt-6">
                            <Button variant="outline" className="bg-white border-slate-200" onClick={() => setLocation('/admin/settings')}>Configure Rules</Button>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="ledger" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <CardHeader className="border-b border-slate-50">
                            <CardTitle className="text-xl font-bold text-turnly-dark">Consolidated Transaction Ledger</CardTitle>
                            <CardDescription>Immutable audit-ready log of all platform fee realizations.</CardDescription>
                        </CardHeader>
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead>Reference ID</TableHead>
                                    <TableHead>Timestamp</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Debit (Payout)</TableHead>
                                    <TableHead>Credit (Fee)</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payouts?.map((p: any) => (
                                    <TableRow key={p.id}>
                                        <TableCell className="font-mono text-xs text-slate-500 uppercase">TXN-{p.id.toString().padStart(6, '0')}</TableCell>
                                        <TableCell className="text-xs text-slate-400">{new Date(p.created_at).toLocaleString()}</TableCell>
                                        <TableCell><Badge variant="outline" className="text-[10px]">PLATFORM_FEE</Badge></TableCell>
                                        <TableCell className="text-slate-500 font-mono">-{formatKES(p.amount)}</TableCell>
                                        <TableCell className="text-emerald-600 font-bold font-mono">+{formatKES(p.platform_fee)}</TableCell>
                                        <TableCell><Badge variant={p.status === 'paid' ? 'default' : 'secondary'}>{p.status}</Badge></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
