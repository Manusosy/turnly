import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Bell, Megaphone, Settings2, History, Send, Search, Filter, Mail, MessageSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotificationsPage() {
    const [location, setLocation] = useLocation();
    const [searchTerm, setSearchTerm] = useState("");

    const activeTab = location.split('/').pop() === 'notifications' ? 'broadcast' : location.split('/').pop() || 'broadcast';

    const handleTabChange = (value: string) => {
        if (value === 'broadcast') {
            setLocation('/admin/notifications');
        } else {
            setLocation(`/admin/notifications/${value}`);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark flex items-center gap-3">
                        <Bell className="text-emerald-500" size={32} /> Communications Hub
                    </h1>
                    <p className="text-slate-600 mt-1">Send broadcast messages, manage automated system alerts, and track delivery logs.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="Find campaigns or logs..."
                            className="pl-8 bg-white border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="broadcast" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Broadcast Center</TabsTrigger>
                    <TabsTrigger value="alerts" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Automated Alerts</TabsTrigger>
                    <TabsTrigger value="history" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Sent History</TabsTrigger>
                </TabsList>

                <TabsContent value="broadcast" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 flex flex-col items-center text-center">
                        <Megaphone className="h-12 w-12 text-blue-100 mb-4" />
                        <CardTitle className="text-slate-900 text-xl font-bold">Platform-Wide Broadcast</CardTitle>
                        <CardDescription className="max-w-md">Send instant push, SMS, or in-app notifications to all registered users or specific chama categories.</CardDescription>
                        <div className="mt-8 w-full max-w-xl space-y-4 text-left">
                            <div className="grid grid-cols-2 gap-4">
                                <Button variant="outline" className="h-auto py-4 flex flex-col gap-1 items-start bg-white border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/10 transition-all">
                                    <div className="font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Members Broadcast</div>
                                    <div className="text-xs text-slate-500">Target all platform members</div>
                                </Button>
                                <Button variant="outline" className="h-auto py-4 flex flex-col gap-1 items-start bg-white border-slate-200 hover:border-blue-500 hover:bg-blue-50/10 transition-all">
                                    <div className="font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500" /> Leader Broadcast</div>
                                    <div className="text-xs text-slate-500">Target only Chama officials</div>
                                </Button>
                            </div>
                            <Button className="w-full bg-turnly-dark py-6 text-lg">Compose New Broadcast</Button>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="alerts" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-6">
                        <CardHeader className="px-0 pt-0">
                            <CardTitle className="text-lg">Event-Driven Triggers</CardTitle>
                            <CardDescription>Configure which events trigger automatic notifications to users.</CardDescription>
                        </CardHeader>
                        <div className="space-y-4">
                            {[
                                { event: "Late Payment Alert", channel: "Sms + Push", active: true },
                                { event: "Payout Confirmation", channel: "Email + Push", active: true },
                                { event: "KYC Approval Needed", channel: "Push", active: true },
                                { event: "New Chama Request", channel: "Email", active: false }
                            ].map((trigger, i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-slate-50">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-slate-50 rounded text-slate-500"><Settings2 size={16} /></div>
                                        <div>
                                            <div className="font-medium text-sm text-slate-900">{trigger.event}</div>
                                            <div className="text-xs text-slate-400 font-mono">{trigger.channel}</div>
                                        </div>
                                    </div>
                                    <Badge variant={trigger.active ? "default" : "secondary"}>{trigger.active ? 'Active' : 'Disabled'}</Badge>
                                </div>
                            ))}
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="marketing" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <Mail className="mx-auto h-12 w-12 text-blue-100 mb-4" />
                        <CardTitle className="text-slate-900">Email Marketing</CardTitle>
                        <CardDescription>Design and schedule newsletters or promotional campaigns via SendGrid.</CardDescription>
                        <Button variant="outline" className="mt-6 bg-white">Open Designer</Button>
                    </Card>
                </TabsContent>

                <TabsContent value="logs" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Recipient</TableHead>
                                    <TableHead>Message Preview</TableHead>
                                    <TableHead>Channel</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow>
                                    <TableCell><Badge variant="secondary" className="uppercase text-[10px]">OTP</Badge></TableCell>
                                    <TableCell><div className="font-medium">+254 701 *** 001</div></TableCell>
                                    <TableCell className="max-w-[200px] truncate text-slate-500 text-xs italic">"Your Turnly verification code is 4429..."</TableCell>
                                    <TableCell><MessageSquare size={14} className="text-slate-400" /></TableCell>
                                    <TableCell><Badge className="bg-emerald-500">Delivered</Badge></TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell><Badge variant="outline" className="uppercase text-[10px]">System</Badge></TableCell>
                                    <TableCell><div className="font-medium">john@doe.com</div></TableCell>
                                    <TableCell className="max-w-[200px] truncate text-slate-500 text-xs italic">"Congratulations! Your Chama has been..."</TableCell>
                                    <TableCell><Mail size={14} className="text-slate-400" /></TableCell>
                                    <TableCell><Badge className="bg-emerald-500">Sent</Badge></TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
