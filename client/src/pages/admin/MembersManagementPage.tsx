import { useProfiles } from "@/hooks/use-profiles";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, UserCheck, UserX, Shield, Users, UserMinus, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function MembersManagementPage() {
    const [location, setLocation] = useLocation();
    const { data: profiles, isLoading } = useProfiles();
    const [searchTerm, setSearchTerm] = useState("");

    const filteredProfiles = profiles?.filter(p =>
        p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.phoneNumber?.includes(searchTerm) ||
        p.userId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const activeTab = location.split('/').pop() === 'members' ? 'all' : location.split('/').pop() || 'all';

    const handleTabChange = (value: string) => {
        if (value === 'all') {
            setLocation('/admin/members');
        } else {
            setLocation(`/admin/members/${value}`);
        }
    };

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
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark flex items-center gap-3">
                        <Users className="text-emerald-500" size={32} /> Member Control Center
                    </h1>
                    <p className="text-slate-600 mt-1">View and manage all registered platform members.</p>
                </div>
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                        type="search"
                        placeholder="Search users..."
                        className="pl-8 bg-white border-slate-200"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="all" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">All Members</TabsTrigger>
                    <TabsTrigger value="active" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Active</TabsTrigger>
                    <TabsTrigger value="suspended" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Suspended</TabsTrigger>
                    <TabsTrigger value="blacklisted" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Blacklisted</TabsTrigger>
                    <TabsTrigger value="kyc" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">KYC Status</TabsTrigger>
                    <TabsTrigger value="trusted" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Trusted</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="space-y-6 mt-0 outline-none">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="border-none shadow-none bg-white border border-slate-100">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Members</CardDescription>
                                <CardTitle className="text-2xl font-bold text-slate-900">{profiles?.length || 0}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-xs text-slate-400 italic">User distribution across tiers</div>
                            </CardContent>
                        </Card>
                        <Card className="border-none shadow-none bg-white border border-slate-100">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Verified KYC</CardDescription>
                                <CardTitle className="text-2xl font-bold text-emerald-600">
                                    {profiles?.filter(p => p.isVerified).length || 0}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Badge variant="outline" className="bg-emerald-50/50 text-emerald-700 border-emerald-100">Tier 2 Leaders</Badge>
                            </CardContent>
                        </Card>
                        <Card className="border-none shadow-none bg-white border border-slate-100">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Trust Level Avg</CardDescription>
                                <CardTitle className="text-2xl font-bold text-slate-900">
                                    {((profiles?.reduce((acc, p) => acc + (p.trustLevel || 0), 0) || 0) / (profiles?.length || 1)).toFixed(1)}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-1 text-xs text-amber-600 font-bold">
                                    <Shield size={12} /> System Health Score
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    {renderMemberTable(filteredProfiles)}
                </TabsContent>

                <TabsContent value="active" className="mt-0 outline-none">
                    {renderMemberTable(filteredProfiles?.filter(p => p.isVerified))}
                </TabsContent>

                <TabsContent value="suspended" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center text-slate-400">
                        <UserMinus className="mx-auto h-12 w-12 opacity-20 mb-4" />
                        <CardTitle className="text-slate-900">No Suspended Members</CardTitle>
                        <CardDescription>Platform security is currently high. No accounts are suspended.</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="blacklisted" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center text-slate-400">
                        <UserX className="mx-auto h-12 w-12 opacity-20 mb-4" />
                        <CardTitle className="text-slate-900">Compliance Clean</CardTitle>
                        <CardDescription>No members have been blacklisted from the platform.</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="kyc" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center text-slate-400">
                        <Shield className="mx-auto h-12 w-12 opacity-20 mb-4" />
                        <CardTitle className="text-slate-900">Identity Verification Hub</CardTitle>
                        <CardDescription>
                            {profiles?.filter(p => !p.isVerified).length || 0} members are pending verification.
                        </CardDescription>
                        <div className="mt-6 flex justify-center gap-4">
                            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setLocation('/admin/kyc')}>Open Verification Queue</Button>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="trusted" className="mt-0 outline-none">
                    {renderMemberTable(filteredProfiles?.filter(p => (p.trustLevel || 0) >= 3))}
                </TabsContent>
            </Tabs>
        </div>
    );

    function renderMemberTable(list: any[] | undefined) {
        return (
            <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead>Member</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Trust Level</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Joined</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {list?.map((profile) => (
                            <TableRow key={profile.id} className="hover:bg-slate-50/50 transition-colors">
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-9 w-9 border border-slate-200">
                                            <AvatarImage src={profile.avatarUrl || ""} />
                                            <AvatarFallback className="bg-emerald-50 text-emerald-700 font-bold">
                                                {profile.fullName?.split(' ').map((n: string) => n[0]).join('') || profile.userId.substring(0, 2).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="font-semibold text-slate-900">{profile.fullName || "Unnamed User"}</div>
                                            <div className="text-xs text-slate-400 font-mono">{profile.userId.substring(0, 8)}...</div>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-600 text-sm">
                                    {profile.phoneNumber || "No Phone"}
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-1">
                                        <Shield size={14} className={(profile.trustLevel || 0) >= 3 ? "text-emerald-500" : "text-amber-500"} />
                                        <span className="text-sm font-medium">{profile.trustLevel || 1}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={profile.isVerified ? "default" : "secondary"} className="gap-1 px-2 py-0.5 border-none">
                                        {profile.isVerified ? <UserCheck size={12} /> : <UserX size={12} />}
                                        {profile.isVerified ? "Verified" : "Unverified"}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-slate-500 text-sm">
                                    {profile.kycApprovedAt ? new Date(profile.kycApprovedAt).toLocaleDateString() : "Pending"}
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm">Manage</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {(!list || list.length === 0) && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                                    No members found matching your search.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Card>
        );
    }
}
