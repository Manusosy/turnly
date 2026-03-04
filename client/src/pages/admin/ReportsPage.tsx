import { useAuditLogs, useAllPayouts, useAllContributions } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, FileText, History, Download, Filter, Search, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function ReportsPage() {
    const [location, setLocation] = useLocation();
    const { data: auditLogs, isLoading: loadingAudits } = useAuditLogs();
    const { data: payouts } = useAllPayouts();
    const { data: contributions } = useAllContributions();
    const [searchTerm, setSearchTerm] = useState("");

    const activeTab = location.split('/').pop() === 'reports' ? 'analytics' : location.split('/').pop() || 'analytics';

    const handleTabChange = (value: string) => {
        if (value === 'analytics') {
            setLocation('/admin/reports');
        } else {
            setLocation(`/admin/reports/${value}`);
        }
    };

    const isLoading = loadingAudits;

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

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark flex items-center gap-3">
                        <BarChart3 className="text-emerald-500" size={32} /> Intelligence Hub
                    </h1>
                    <p className="text-slate-600 mt-1">Analyze platform health, financial performance, and system-wide activity.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="Find report or log..."
                            className="pl-8 bg-white border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="analytics" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Analytics Overview</TabsTrigger>
                    <TabsTrigger value="statements" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Financial Statements</TabsTrigger>
                    <TabsTrigger value="audit" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Audit Logs</TabsTrigger>
                    <TabsTrigger value="exports" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Data Exports</TabsTrigger>
                </TabsList>

                <TabsContent value="analytics" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Card className="border-none shadow-none bg-white border border-slate-100 p-6 flex items-center gap-4">
                            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
                                <BarChart3 size={24} />
                            </div>
                            <div>
                                <div className="text-xs font-bold uppercase text-slate-400">Churn Rate</div>
                                <div className="text-xl font-bold text-slate-900">1.2%</div>
                            </div>
                        </Card>
                        <Card className="border-none shadow-none bg-white border border-slate-100 p-6 flex items-center gap-4">
                            <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                                <FileText size={24} />
                            </div>
                            <div>
                                <div className="text-xs font-bold uppercase text-slate-400">Total Reports</div>
                                <div className="text-xl font-bold text-slate-900">42</div>
                            </div>
                        </Card>
                    </div>
                    <Card className="mt-6 border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <BarChart3 className="mx-auto h-12 w-12 text-slate-200 mb-4" />
                        <CardTitle className="text-slate-900">Advanced Analytics</CardTitle>
                        <CardDescription>Visualizing growth trends, member retention, and liquidity heatmaps. (Integration in progress)</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="financial" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <ShieldCheck className="mx-auto h-12 w-12 text-emerald-100 mb-4" />
                        <CardTitle className="text-slate-900">Financial Transparency</CardTitle>
                        <CardDescription>Monthly profit and loss statements, fee collection summaries, and settlement reports.</CardDescription>
                        <div className="mt-6 flex justify-center gap-3">
                            <Button variant="outline" className="bg-white">Download Q1 Report</Button>
                            <Button variant="outline" className="bg-white">Monthly Summary</Button>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="audit" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead>Timestamp</TableHead>
                                    <TableHead>Action</TableHead>
                                    <TableHead>Entity</TableHead>
                                    <TableHead>Actor</TableHead>
                                    <TableHead>Details</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {auditLogs?.map((log) => (
                                    <TableRow key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="text-xs text-slate-500 font-mono">
                                            {new Date(log.created_at).toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="uppercase text-[10px]">
                                                {log.action}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium text-slate-900">{log.entity_type}</div>
                                            <div className="text-xs text-slate-400 font-mono">#{log.entity_id}</div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="capitalize text-[10px]">
                                                {log.actor_type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="max-w-[300px] truncate text-sm text-slate-600">
                                            {JSON.stringify(log.metadata)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {(!auditLogs || auditLogs.length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-12 text-slate-500">
                                            No system audit logs found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>

                <TabsContent value="exports" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <Download className="mx-auto h-12 w-12 text-blue-100 mb-4" />
                        <CardTitle className="text-slate-900">Bulk Data Export</CardTitle>
                        <CardDescription>Export platform data in CSV, Excel, or JSON format for external processing.</CardDescription>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <Button className="bg-emerald-600 hover:bg-emerald-700">Export All Transactions</Button>
                            <Button variant="outline" className="bg-white">Export Member Directory</Button>
                            <Button variant="outline" className="bg-white">Export Compliance Logs</Button>
                        </div>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
