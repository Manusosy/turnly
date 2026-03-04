import { useChamas } from "@/hooks/use-chamas";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Search, Plus, ShieldCheck, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function ChamasManagementPage() {
    const [location, setLocation] = useLocation();
    const { data: chamas } = useChamas();
    const [searchTerm, setSearchTerm] = useState("");

    const activeTab = location.split('/').pop() === 'chamas' ? 'all' : location.split('/').pop() || 'all';

    const handleTabChange = (value: string) => {
        if (value === 'all') {
            setLocation('/admin/chamas');
        } else {
            setLocation(`/admin/chamas/${value}`);
        }
    };

    const filteredChamas = chamas?.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.id.toString().includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark">Chama Governance</h1>
                    <p className="text-slate-600">Monitor and moderate all financial groups and cycles.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="Find a chama..."
                            className="pl-8 bg-white border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="all" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">All Chamas</TabsTrigger>
                    <TabsTrigger value="pending" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Pending</TabsTrigger>
                    <TabsTrigger value="suspended" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Suspended</TabsTrigger>
                    <TabsTrigger value="archived" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Archived</TabsTrigger>
                    <TabsTrigger value="categories" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Categories</TabsTrigger>
                    <TabsTrigger value="risk" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Risk Levels</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-0 outline-none">
                    {renderChamaTable(filteredChamas)}
                </TabsContent>

                <TabsContent value="pending" className="mt-0 outline-none">
                    {renderChamaTable(filteredChamas?.filter(c => c.status === 'draft'))}
                </TabsContent>

                <TabsContent value="suspended" className="mt-0 outline-none">
                    {renderChamaTable(filteredChamas?.filter(c => c.status === 'paused' || c.status === 'frozen'))}
                </TabsContent>

                <TabsContent value="archived" className="mt-0 outline-none">
                    {renderChamaTable(filteredChamas?.filter(c => c.status === 'completed'))}
                </TabsContent>

                <TabsContent value="categories" className="mt-0 outline-none">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { name: 'Standard', desc: 'SME & Personal Savings', range: 'KES 0 - 5k' },
                            { name: 'Premium', desc: 'Professional Groups', range: 'KES 5k - 20k' },
                            { name: 'Investment', desc: 'Wealth Generation', range: 'KES 20k+' },
                            { name: 'Welfare', desc: 'Social Support', range: 'Fixed' }
                        ].map(cat => (
                            <Card key={cat.name} className="bg-white border-slate-100 hover:border-emerald-200 transition-all cursor-pointer">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <Badge className="mb-2 bg-slate-100 text-slate-700 hover:bg-slate-200 border-none">{cat.name}</Badge>
                                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tight">{cat.range}</span>
                                    </div>
                                    <CardTitle className="text-lg">{cat.name} Tier</CardTitle>
                                    <CardDescription>{cat.desc}</CardDescription>
                                </CardHeader>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="risk" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead>Chama</TableHead>
                                    <TableHead>Health Score</TableHead>
                                    <TableHead>Risk Classification</TableHead>
                                    <TableHead>Action Required</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredChamas?.map(chama => (
                                    <TableRow key={chama.id}>
                                        <TableCell className="font-medium text-slate-900">{chama.name}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-emerald-500" style={{ width: '95%' }} />
                                                </div>
                                                <span className="text-xs font-bold text-emerald-600">95%</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">LOW_RISK</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-xs text-slate-400 italic">None - Performing Well</span>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {(!filteredChamas || filteredChamas.length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center py-12 text-slate-500">
                                            No risk data available.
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

    function renderChamaTable(list: any[] | undefined) {
        return (
            <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead>Chama Name</TableHead>
                            <TableHead>Capacity</TableHead>
                            <TableHead>Contribution</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {list?.map((chama) => (
                            <TableRow key={chama.id} className="hover:bg-slate-50/50 transition-colors">
                                <TableCell>
                                    <div className="font-semibold text-slate-900">{chama.name}</div>
                                    <div className="text-xs text-slate-400 font-mono">ID: {chama.id}</div>
                                </TableCell>
                                <TableCell>
                                    <div className="text-slate-600">{chama.maxMembers} Members</div>
                                </TableCell>
                                <TableCell className="font-bold text-slate-700">
                                    KES {chama.amount.toLocaleString()}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={chama.status === 'active' ? 'default' : 'secondary'} className="capitalize border-none">
                                        {chama.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-sm text-slate-500">
                                    {chama.createdAt ? new Date(chama.createdAt).toLocaleDateString() : '-'}
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm">Audit</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {(!list || list.length === 0) && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                                    No Chamas found in this category.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Card>
        );
    }
}
