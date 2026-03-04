import { useAllContributions } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Receipt, Clock, AlertTriangle, CheckCircle2, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function ContributionsPage() {
    const [location, setLocation] = useLocation();
    const { data: contributions, isLoading } = useAllContributions();
    const [searchTerm, setSearchTerm] = useState("");

    const activeTab = location.split('/').pop() === 'contributions' ? 'all' : location.split('/').pop() || 'all';

    const handleTabChange = (value: string) => {
        if (value === 'all') {
            setLocation('/admin/contributions');
        } else {
            setLocation(`/admin/contributions/${value}`);
        }
    };

    const filteredContributions = contributions?.filter(c =>
        c.chama?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.transaction_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.member?.user?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatKES = (amount: number) =>
        new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(amount);

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-10 w-64" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                </div>
                <Skeleton className="h-80 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark">Contributions Hub</h1>
                    <p className="text-slate-600">Global oversight of all chama contribution cycles and liquidity.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="TXID, Chama or Member..."
                            className="pl-8 bg-white border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" size="icon" className="shrink-0 bg-white">
                        <Filter className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Collected Volume</CardDescription>
                        <CardTitle className="text-2xl font-bold text-slate-900">
                            {formatKES(contributions?.filter(c => c.status === 'paid').reduce((acc, c) => acc + (c.amount || 0), 0) || 0)}
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Cycles</CardDescription>
                        <CardTitle className="text-2xl font-bold text-slate-900">
                            {contributions?.filter(c => c.status === 'pending').length || 0}
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Late Alerts</CardDescription>
                        <CardTitle className="text-2xl font-bold text-red-600">
                            {contributions?.filter(c => c.status === 'late').length || 0}
                        </CardTitle>
                    </CardHeader>
                </Card>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="all" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">All Payments</TabsTrigger>
                    <TabsTrigger value="pending" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Pending</TabsTrigger>
                    <TabsTrigger value="late" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Late</TabsTrigger>
                    <TabsTrigger value="defaults" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Defaults</TabsTrigger>
                    <TabsTrigger value="cycles" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Cycles</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-0 outline-none">
                    {renderContributionTable(filteredContributions)}
                </TabsContent>

                <TabsContent value="pending" className="mt-0 outline-none">
                    {renderContributionTable(filteredContributions?.filter(c => c.status === 'pending'))}
                </TabsContent>

                <TabsContent value="late" className="mt-0 outline-none">
                    {renderContributionTable(filteredContributions?.filter(c => c.status === 'late'))}
                </TabsContent>

                <TabsContent value="defaults" className="mt-0 outline-none">
                    {renderContributionTable(filteredContributions?.filter(c => c.status === 'missed'))}
                </TabsContent>

                <TabsContent value="cycles" className="mt-0 outline-none">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4].map(cycle => (
                            <Card key={cycle} className="bg-white border-slate-100">
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between items-center">
                                        <Badge variant="outline">Cycle {cycle}</Badge>
                                        <span className="text-xs text-slate-400">Active</span>
                                    </div>
                                    <CardTitle className="text-lg mt-2">Cycle #{cycle} Oversight</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">Participation</span>
                                            <span className="font-medium">100%</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">Volume</span>
                                            <span className="font-medium font-mono text-emerald-600">KES 45,000</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );

    function renderContributionTable(list: any[] | undefined) {
        return (
            <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead>Transaction</TableHead>
                            <TableHead>Member</TableHead>
                            <TableHead>Chama</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {list?.map((contribution) => (
                            <TableRow key={contribution.id} className="hover:bg-slate-50/50 transition-colors">
                                <TableCell>
                                    <div className="font-mono text-[10px] text-slate-500 uppercase tracking-tighter">
                                        {contribution.transactionId || contribution.transaction_id || 'manual_log'}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="font-medium text-slate-900">{contribution.member?.user?.fullName || contribution.member?.user?.full_name || 'Anonymous'}</div>
                                </TableCell>
                                <TableCell>
                                    <div className="text-slate-600 font-medium">{contribution.chama?.name || 'Unknown'}</div>
                                    <div className="text-[10px] text-slate-400">Cycle {contribution.cycleNumber || contribution.cycle_number}</div>
                                </TableCell>
                                <TableCell className="font-bold text-slate-700">
                                    {formatKES(contribution.amount)}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={contribution.status === 'paid' ? 'default' : contribution.status === 'late' ? 'destructive' : 'secondary'} className="capitalize gap-1 border-none">
                                        {contribution.status === 'paid' && <CheckCircle2 size={10} />}
                                        {contribution.status === 'late' && <AlertTriangle size={10} />}
                                        {contribution.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-sm text-slate-500">
                                    {new Date(contribution.paidAt || contribution.paid_at || contribution.createdAt || contribution.created_at).toLocaleDateString()}
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm">Receipt</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {(!list || list.length === 0) && (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                                    No contributions found matching your selection.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Card>
        );
    }
}
