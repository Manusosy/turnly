import { useAllPenalties } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, CreditCard, Clock, AlertCircle, TrendingUp, Filter, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function LoansPage() {
    const [location, setLocation] = useLocation();
    const { data: penalties, isLoading } = useAllPenalties();
    const [searchTerm, setSearchTerm] = useState("");

    const activeTab = location.split('/').pop() === 'loans' ? 'applications' : location.split('/').pop() || 'applications';

    const handleTabChange = (value: string) => {
        if (value === 'applications') {
            setLocation('/admin/loans');
        } else {
            setLocation(`/admin/loans/${value}`);
        }
    };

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
                    <h1 className="text-3xl font-display font-bold text-turnly-dark">Credit Hub</h1>
                    <p className="text-slate-600">Monitor loan applications, active credit lines, and repayment compliance.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="Find application or member..."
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
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Credit Exposure</CardDescription>
                        <CardTitle className="text-2xl font-bold text-slate-900">KES 0.00</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Applications Pending</CardDescription>
                        <CardTitle className="text-2xl font-bold text-slate-900">0</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Portfolio at Risk (PAR)</CardDescription>
                        <CardTitle className="text-2xl font-bold text-red-600">
                            {formatKES(penalties?.filter(p => p.status === 'pending').reduce((acc, p) => acc + (p.amount || 0), 0) || 0)}
                        </CardTitle>
                    </CardHeader>
                </Card>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="applications" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Applications</TabsTrigger>
                    <TabsTrigger value="active" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Active Loans</TabsTrigger>
                    <TabsTrigger value="repayments" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Repayments</TabsTrigger>
                    <TabsTrigger value="defaults" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Defaults & Penalties</TabsTrigger>
                </TabsList>

                <TabsContent value="applications" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <div className="mx-auto h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                            <TrendingUp className="h-8 w-8 text-blue-500" />
                        </div>
                        <CardTitle className="text-slate-900">No Pending Applications</CardTitle>
                        <CardDescription>All credit requests have been processed. New member applications will appear here for review.</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="active" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <div className="mx-auto h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
                            <CreditCard className="h-8 w-8 text-emerald-500" />
                        </div>
                        <CardTitle className="text-slate-900">All Credit Lines Healthy</CardTitle>
                        <CardDescription>There are currently no active disbursed funds requiring manual intervention.</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="repayments" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <div className="mx-auto h-16 w-16 bg-amber-50 rounded-full flex items-center justify-center mb-4">
                            <Clock className="h-8 w-8 text-amber-500" />
                        </div>
                        <CardTitle className="text-slate-900">Next Repayment Cycle</CardTitle>
                        <CardDescription>The next batch of scheduled repayments is due on the 1st of next month.</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="defaults" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead>Member</TableHead>
                                    <TableHead>Chama</TableHead>
                                    <TableHead>Penalty Type</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {penalties?.map((penalty) => (
                                    <TableRow key={penalty.id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell>
                                            <div className="font-medium text-slate-900">{penalty.member?.user?.fullName || penalty.member?.user?.full_name || 'Anonymous'}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-slate-600 font-medium">{penalty.chama?.name || 'Unknown'}</div>
                                            <div className="text-[10px] text-slate-400">Cycle {penalty.cycleNumber || penalty.cycle_number}</div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="capitalize text-[10px] font-bold py-0 h-5 bg-slate-100 text-slate-600 border-none">
                                                {(penalty.penaltyType || penalty.penalty_type).replace('_', ' ')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="font-bold text-red-600">
                                            {formatKES(penalty.amount)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={penalty.status === 'paid' ? 'default' : 'destructive'} className="capitalize border-none">
                                                {penalty.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm text-slate-500">
                                            {new Date(penalty.createdAt || penalty.created_at).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">Resolve</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {(!penalties || penalties.length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                                            No defaults or active penalties detected. Portfolio at Risk is 0%.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
