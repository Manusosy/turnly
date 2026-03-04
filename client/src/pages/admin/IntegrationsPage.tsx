import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Zap, Mail, MessageSquare, Webhook, Link2, Search, Filter, Globe, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function IntegrationsPage() {
    const [location, setLocation] = useLocation();
    const [searchTerm, setSearchTerm] = useState("");

    const activeTab = location.split('/').pop() === 'integrations' ? 'gateways' : location.split('/').pop() || 'gateways';

    const handleTabChange = (value: string) => {
        if (value === 'gateways') {
            setLocation('/admin/integrations');
        } else {
            setLocation(`/admin/integrations/${value}`);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark">Connectivity Hub</h1>
                    <p className="text-slate-600">Manage payment gateways, communication channels, and third-party API connections.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="Find integration..."
                            className="pl-8 bg-white border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="gateways" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Payment Gateways</TabsTrigger>
                    <TabsTrigger value="communications" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">SMS & Email</TabsTrigger>
                    <TabsTrigger value="webhooks" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Webhooks</TabsTrigger>
                    <TabsTrigger value="logs" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">API Logs</TabsTrigger>
                </TabsList>

                <TabsContent value="gateways" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="border-none shadow-none bg-white border border-slate-100 p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
                                    <Zap size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">M-Pesa Daraja</h3>
                                    <p className="text-sm text-slate-500">Live Production Gateway</p>
                                </div>
                            </div>
                            <Badge className="bg-emerald-500">Connected</Badge>
                        </Card>
                        <Card className="border-none shadow-none bg-white border border-slate-100 p-6 flex items-center justify-between opacity-50">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-slate-50 rounded-lg text-slate-400">
                                    <Globe size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">Stripe Payments</h3>
                                    <p className="text-sm text-slate-500">International Settlement</p>
                                </div>
                            </div>
                            <Badge variant="secondary">Unavailable</Badge>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="communications" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="border-none shadow-none bg-white border border-slate-100 p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                                    <MessageSquare size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">Twilio SMS</h3>
                                    <p className="text-sm text-slate-500">Authentication & Alerts</p>
                                </div>
                            </div>
                            <Badge className="bg-emerald-500">Connected</Badge>
                        </Card>
                        <Card className="border-none shadow-none bg-white border border-slate-100 p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                                    <Mail size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">SendGrid</h3>
                                    <p className="text-sm text-slate-500">Transactional Emails</p>
                                </div>
                            </div>
                            <Badge className="bg-emerald-500">Connected</Badge>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="webhooks" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <Webhook className="mx-auto h-12 w-12 text-blue-100 mb-4" />
                        <CardTitle className="text-slate-900">Active Webhooks</CardTitle>
                        <CardDescription>Deliver platform events to your external systems in real-time.</CardDescription>
                        <Button className="mt-6 bg-emerald-600 hover:bg-emerald-700">Add New Endpoint</Button>
                    </Card>
                </TabsContent>

                <TabsContent value="logs" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead>Service</TableHead>
                                    <TableHead>Endpoint</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Latency</TableHead>
                                    <TableHead>Timestamp</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow>
                                    <TableCell className="font-medium text-slate-900 font-mono">MPESA_C2B</TableCell>
                                    <TableCell className="text-sm text-slate-500">/v1/payment/callback</TableCell>
                                    <TableCell><Badge className="bg-emerald-500">200 OK</Badge></TableCell>
                                    <TableCell className="text-sm text-slate-600 font-mono">145ms</TableCell>
                                    <TableCell className="text-xs text-slate-400">Just now</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell className="font-medium text-slate-900 font-mono">SMS_OTR</TableCell>
                                    <TableCell className="text-sm text-slate-500">/v1/auth/otp</TableCell>
                                    <TableCell><Badge className="bg-emerald-500">200 OK</Badge></TableCell>
                                    <TableCell className="text-sm text-slate-600 font-mono">89ms</TableCell>
                                    <TableCell className="text-xs text-slate-400">2 mins ago</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
