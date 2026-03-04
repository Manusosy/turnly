import { useAllPayouts, useAllContributions } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Wallet, ArrowDownLeft, ArrowUpRight, Landmark, Receipt, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function WalletPage() {
    const [location, setLocation] = useLocation();
    const { data: payouts, isLoading: loadingPayouts } = useAllPayouts();
    const { data: contributions, isLoading: loadingContributions } = useAllContributions();
    const [searchTerm, setSearchTerm] = useState("");

    const activeTab = location.split('/').pop() === 'wallet' ? 'ledger' : location.split('/').pop() || 'ledger';

    const handleTabChange = (value: string) => {
        if (value === 'ledger') {
            setLocation('/admin/wallet');
        } else {
            setLocation(`/admin/wallet/${value}`);
        }
    };

    const formatKES = (amount: number) =>
        new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(amount);

    const isLoading = loadingPayouts || loadingContributions;

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-10 w-64" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                </div>
                <Skeleton className="h-80 w-full" />
            </div>
        );
    }

    const totalInflow = contributions?.filter(c => c.status === 'paid').reduce((acc, c) => acc + (c.amount || 0), 0) || 0;
    const totalOutflow = payouts?.filter(p => p.status === 'paid').reduce((acc, p) => acc + (p.amount || 0), 0) || 0;
    const totalFees = payouts?.filter(p => p.status === 'paid').reduce((acc, p) => acc + (p.platform_fee || 0), 0) || 0;
    const escrowBalance = totalInflow - totalOutflow;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark">Financial Ledger</h1>
                    <p className="text-slate-600">Consolidated view of platform liquidity, fee collection, and bank settlements.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="Search ledger..."
                            className="pl-8 bg-white border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Escrow Balance</CardDescription>
                        <CardTitle className="text-2xl font-bold text-turnly-dark">{formatKES(escrowBalance)}</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Inflows</CardDescription>
                        <CardTitle className="text-2xl font-bold text-emerald-600">+{formatKES(totalInflow)}</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Outflows</CardDescription>
                        <CardTitle className="text-2xl font-bold text-blue-600">-{formatKES(totalOutflow)}</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100 bg-emerald-50/30">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-emerald-700">Platform Revenue</CardDescription>
                        <CardTitle className="text-2xl font-bold text-emerald-700">{formatKES(totalFees)}</CardTitle>
                    </CardHeader>
                </Card>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="ledger" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">General Ledger</TabsTrigger>
                    <TabsTrigger value="payouts" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Payouts</TabsTrigger>
                    <TabsTrigger value="fees" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Platform Fees</TabsTrigger>
                    <TabsTrigger value="reconciliation" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Reconciliation</TabsTrigger>
                </TabsList>

                <TabsContent value="ledger" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead className="w-10"></TableHead>
                                    <TableHead>Entity/TXID</TableHead>
                                    <TableHead>Chama</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {/* Combined Inflow/Outflow List */}
                                {contributions?.slice(0, 10).map(c => (
                                    <TableRow key={`in-${c.id}`} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell><ArrowDownLeft className="text-emerald-500 h-4 w-4" /></TableCell>
                                        <TableCell>
                                            <div className="font-medium text-slate-900">{c.member?.user?.full_name || c.member?.user?.fullName || 'Member Payment'}</div>
                                            <div className="text-[10px] text-slate-400 font-mono uppercase">{c.transaction_id || c.transactionId || 'MPESA_REF'}</div>
                                        </TableCell>
                                        <TableCell className="text-slate-600 font-medium">{c.chama?.name}</TableCell>
                                        <TableCell className="font-bold text-emerald-600">+{formatKES(c.amount)}</TableCell>
                                        <TableCell><Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 uppercase text-[10px] font-bold border-none h-5">{c.status}</Badge></TableCell>
                                        <TableCell className="text-sm text-slate-500">{new Date(c.paid_at || c.paidAt || c.created_at || c.createdAt).toLocaleDateString()}</TableCell>
                                    </TableRow>
                                ))}
                                {payouts?.slice(0, 10).map(p => (
                                    <TableRow key={`out-${p.id}`} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell><ArrowUpRight className="text-blue-500 h-4 w-4" /></TableCell>
                                        <TableCell>
                                            <div className="font-medium text-slate-900">{p.member?.user?.full_name || p.member?.user?.fullName || 'Group Payout'}</div>
                                            <div className="text-[10px] text-slate-400 font-mono uppercase">PO-{p.id.toString().padStart(6, '0')}</div>
                                        </TableCell>
                                        <TableCell className="text-slate-600 font-medium">{p.chama?.name}</TableCell>
                                        <TableCell className="font-bold text-blue-600">-{formatKES(p.amount)}</TableCell>
                                        <TableCell><Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 uppercase text-[10px] font-bold border-none h-5">{p.status}</Badge></TableCell>
                                        <TableCell className="text-sm text-slate-500">{new Date(p.paid_at || p.paidAt || p.created_at || p.createdAt).toLocaleDateString()}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>

                <TabsContent value="payouts" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead>Recipient</TableHead>
                                    <TableHead>Group</TableHead>
                                    <TableHead>Gross Amount</TableHead>
                                    <TableHead>Fee Retained</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payouts?.map(p => (
                                    <TableRow key={p.id}>
                                        <TableCell className="font-medium text-slate-900">{p.member?.user?.full_name || p.member?.user?.fullName}</TableCell>
                                        <TableCell>{p.chama?.name}</TableCell>
                                        <TableCell className="font-bold text-slate-700">{formatKES(p.amount)}</TableCell>
                                        <TableCell className="text-emerald-600">-{formatKES(p.platform_fee || p.platformFee || 0)}</TableCell>
                                        <TableCell><Badge className="uppercase text-[10px]">{p.status}</Badge></TableCell>
                                        <TableCell className="text-right"><Button variant="ghost" size="sm">Audit</Button></TableCell>
                                    </TableRow>
                                ))}
                                {(!payouts || payouts.length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12 text-slate-500">No payout records found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>

                <TabsContent value="fees" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <div className="mx-auto h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
                            <Receipt className="h-8 w-8 text-emerald-500" />
                        </div>
                        <CardTitle className="text-slate-900">Platform Revenue Breakdown</CardTitle>
                        <CardDescription>Daily commission logs from processed payouts. Current Month: {formatKES(totalFees)}</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="reconciliation" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <div className="mx-auto h-16 w-16 bg-purple-50 rounded-full flex items-center justify-center mb-4">
                            <Landmark className="h-8 w-8 text-purple-500" />
                        </div>
                        <CardTitle className="text-slate-900">Bank Reconciliation</CardTitle>
                        <CardDescription>Match internal ledger with MPESA/Bank settlement reports.</CardDescription>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
