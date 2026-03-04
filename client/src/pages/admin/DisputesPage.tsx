import { useRiskFlags } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Gavel, AlertTriangle, CheckCircle2, History, Search, Filter, MessageSquare, Scale, ShieldAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function DisputesPage() {
    const [location, setLocation] = useLocation();
    const { data: riskFlags, isLoading } = useRiskFlags();
    const [searchTerm, setSearchTerm] = useState("");

    const activeTab = location.split('/').pop() === 'disputes' ? 'pending' : location.split('/').pop() || 'pending';

    const handleTabChange = (value: string) => {
        if (value === 'pending') {
            setLocation('/admin/disputes');
        } else {
            setLocation(`/admin/disputes/${value}`);
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    const filteredFlags = riskFlags?.filter(f =>
        f.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.flagType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.entityId?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark">Conflict Resolution Hub</h1>
                    <p className="text-slate-600">Mediate member disputes, handle payment appeals, and manage platform-wide resolutions.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="TXID, Member or Chama..."
                            className="pl-8 bg-white border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="pending" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Pending Claims</TabsTrigger>
                    <TabsTrigger value="resolved" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Resolved</TabsTrigger>
                    <TabsTrigger value="fraud" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Fraud Alerts</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead>Reference</TableHead>
                                    <TableHead>Entity Type</TableHead>
                                    <TableHead>Issue Description</TableHead>
                                    <TableHead>Severity</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredFlags?.filter(f => f.status === 'active' || f.status === 'pending').map((flag) => (
                                    <TableRow key={flag.id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="font-mono text-[10px] text-slate-500">#{flag.entityId}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="uppercase text-[10px] font-bold py-0 h-5 bg-slate-100 text-slate-600 border-none">
                                                {flag.entityType}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm font-medium text-slate-900">{flag.flagType.replace(/_/g, ' ')}</div>
                                            <div className="text-xs text-slate-500 line-clamp-1">{flag.description}</div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={
                                                flag.severity === 'critical' ? 'bg-red-500' :
                                                    flag.severity === 'high' ? 'bg-orange-500' :
                                                        'bg-amber-500'
                                            }>
                                                {flag.severity}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 capitalize">
                                                {flag.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">Mediate</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {(!filteredFlags || filteredFlags.filter(f => f.status === 'active').length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                                            <div className="flex flex-col items-center">
                                                <CheckCircle2 className="h-12 w-12 text-emerald-100 mb-4" />
                                                <p className="font-medium">All clear! No pending disputes or flags.</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>

                <TabsContent value="resolved" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center text-slate-400">
                        <History className="mx-auto h-12 w-12 opacity-20 mb-4" />
                        <CardTitle className="text-slate-900">Resolution Archive</CardTitle>
                        <CardDescription>Historical record of all resolved disputes and system flags.</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="fraud" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <ShieldAlert className="mx-auto h-12 w-12 text-red-100 mb-4" />
                        <CardTitle className="text-slate-900">Fraud Monitoring</CardTitle>
                        <CardDescription>Automated detection for rapid joining/exiting, payment anomalies, and multi-accounting.</CardDescription>
                        <Button className="mt-6 bg-turnly-dark">Run Security Audit</Button>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
