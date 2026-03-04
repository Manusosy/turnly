import { useRiskFlags } from "@/hooks/use-admin";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, AlertOctagon, Scale, FileSignature, Search, Filter, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { KYCApprovalQueue } from "@/components/KYCApprovalQueue";

export default function CompliancePage() {
    const [location, setLocation] = useLocation();
    const { user } = useAuth();
    const { data: riskFlags, isLoading: loadingRisk } = useRiskFlags();
    const [searchTerm, setSearchTerm] = useState("");

    const activeTab = location.split('/').pop() === 'compliance' ? 'kyc' : location.split('/').pop() || 'kyc';

    const handleTabChange = (value: string) => {
        if (value === 'kyc') {
            setLocation('/admin/compliance');
        } else {
            setLocation(`/admin/compliance/${value}`);
        }
    };

    if (loadingRisk) {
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
                    <h1 className="text-3xl font-display font-bold text-turnly-dark flex items-center gap-3">
                        <Scale className="text-emerald-500" size={32} /> Compliance Center
                    </h1>
                    <p className="text-slate-600 mt-1">Coordinate KYC verification, monitor platform risk, and maintain regulatory standards.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="Find records..."
                            className="pl-8 bg-white border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="kyc" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">KYC Pipeline</TabsTrigger>
                    <TabsTrigger value="risk" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Risk Monitoring</TabsTrigger>
                    <TabsTrigger value="legal" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Legal Documents</TabsTrigger>
                    <TabsTrigger value="sar" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">SAR Reporting</TabsTrigger>
                </TabsList>

                <TabsContent value="kyc" className="mt-0 outline-none">
                    {user && <KYCApprovalQueue isAdmin={true} userId={user.id} />}
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
                                <CheckCircle2 size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">Tiered Verification Logic</h3>
                                <p className="text-sm text-slate-500">System automatically upgrades members from Tier 1 (Basic) to Tier 2 (Leader) upon approval.</p>
                            </div>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="risk" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-red-50/30">
                                <TableRow>
                                    <TableHead>Severity</TableHead>
                                    <TableHead>Entity</TableHead>
                                    <TableHead>Flag Type</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Detected</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {riskFlags?.map((flag) => (
                                    <TableRow key={flag.id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell>
                                            <Badge variant={flag.severity === 'critical' ? 'destructive' : 'secondary'} className="uppercase text-[10px]">
                                                {flag.severity}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium text-slate-900">{flag.entity_type}</div>
                                            <div className="text-xs text-slate-400 font-mono">ID: {flag.entity_id}</div>
                                        </TableCell>
                                        <TableCell className="text-sm text-slate-700 font-medium">
                                            {flag.flag_type.replace('_', ' ')}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="capitalize">
                                                {flag.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm text-slate-500">
                                            {new Date(flag.created_at).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button size="sm" variant="outline" className="bg-white">Review</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {(!riskFlags || riskFlags.length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                                            No platform-wide risk flags detected.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>

                <TabsContent value="legal" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <FileSignature className="mx-auto h-12 w-12 text-blue-100 mb-4" />
                        <CardTitle className="text-slate-900">Legal Document Repository</CardTitle>
                        <CardDescription>Manage terms of service, privacy policies, and data protection agreements.</CardDescription>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <Button variant="outline" className="bg-white">Update Terms</Button>
                            <Button variant="outline" className="bg-white">Manage Privacy Policy</Button>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="sar" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center bg-red-50/10">
                        <AlertOctagon className="mx-auto h-12 w-12 text-red-100 mb-4" />
                        <CardTitle className="text-slate-900">Suspicious Activity Reports (SAR)</CardTitle>
                        <CardDescription>Legally mandated reports for regulatory financial authorities regarding flagged transactions.</CardDescription>
                        <Button className="mt-6 bg-red-600 hover:bg-red-700">Generate SAR Report</Button>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
