import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Activity, Server, Cpu, Database, Bug, ActivitySquare, Terminal, Search, Filter, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function MonitoringPage() {
    const [location, setLocation] = useLocation();
    const [searchTerm, setSearchTerm] = useState("");
    const [uptime, setUptime] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => setUptime(prev => prev + 1), 1000);
        return () => clearInterval(interval);
    }, []);

    const activeTab = location.split('/').pop() === 'monitoring' ? 'health' : location.split('/').pop() || 'health';

    const handleTabChange = (value: string) => {
        if (value === 'health') {
            setLocation('/admin/monitoring');
        } else {
            setLocation(`/admin/monitoring/${value}`);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold text-turnly-dark flex items-center gap-3">
                        <Activity className="text-emerald-500" size={32} /> Infrastructure Hub
                    </h1>
                    <p className="text-slate-600 mt-1">Real-time health monitoring, error tracking, and platform performance metrics.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="search"
                            placeholder="Find logs or metrics..."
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
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">System Status</CardDescription>
                        <CardTitle className="text-xl font-bold text-emerald-600">Operational</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold">
                            <Activity size={12} /> Live Metrics
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">CPU Load</CardDescription>
                        <CardTitle className="text-xl font-bold text-slate-900">12%</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-1 text-xs text-blue-600 font-bold">
                            <Cpu size={12} /> Optimization Stable
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">DB Healthy</CardDescription>
                        <CardTitle className="text-xl font-bold text-slate-900">99.9%</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-1 text-xs text-purple-600 font-bold">
                            <Database size={12} /> Replicated Nodes
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-none bg-white border border-slate-100">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Errors</CardDescription>
                        <CardTitle className="text-xl font-bold text-emerald-600">0</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-1 text-xs text-emerald-500 font-bold">
                            <Shield size={12} /> Security Clear
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="health" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">System Health</TabsTrigger>
                    <TabsTrigger value="logs" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Server Logs</TabsTrigger>
                    <TabsTrigger value="errors" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Error Tracking</TabsTrigger>
                    <TabsTrigger value="metrics" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">API Metrics</TabsTrigger>
                </TabsList>

                <TabsContent value="health" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="border-none shadow-none bg-white border border-slate-100">
                            <CardHeader>
                                <CardTitle className="text-lg font-bold">Latency Statistics</CardTitle>
                                <CardDescription>Response times from edge locations globally.</CardDescription>
                            </CardHeader>
                            <CardContent className="h-48 flex items-center justify-center border-t border-slate-50">
                                <ActivitySquare className="h-12 w-12 text-slate-100" />
                            </CardContent>
                        </Card>
                        <Card className="border-none shadow-none bg-white border border-slate-100">
                            <CardHeader>
                                <CardTitle className="text-lg font-bold">Resource Utilization</CardTitle>
                                <CardDescription>Database and Serverless Function consumption.</CardDescription>
                            </CardHeader>
                            <CardContent className="h-48 flex items-center justify-center border-t border-slate-50">
                                <Server className="h-12 w-12 text-slate-100" />
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="logs" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 overflow-hidden">
                        <div className="bg-slate-900 p-4 font-mono text-xs text-emerald-400 min-h-[400px]">
                            <div>[INFO] System startup successful...</div>
                            <div>[INFO] Supabase connection established...</div>
                            <div>[INFO] Edge Functions warmed up...</div>
                            <div className="animate-pulse">_</div>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="errors" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center text-slate-400">
                        <Bug className="mx-auto h-12 w-12 opacity-20 mb-4" />
                        <CardTitle>No Active Errors Detected</CardTitle>
                        <CardDescription>All system components are reporting stable health.</CardDescription>
                    </Card>
                </TabsContent>

                <TabsContent value="metrics" className="mt-0">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <Terminal className="mx-auto h-12 w-12 text-blue-100 mb-4" />
                        <CardTitle className="text-slate-900">API Performance Metrics</CardTitle>
                        <CardDescription>Detailed latency and throughput data for each platform endpoint.</CardDescription>
                        <Button variant="outline" className="mt-6 bg-white">View Full Metrics</Button>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
