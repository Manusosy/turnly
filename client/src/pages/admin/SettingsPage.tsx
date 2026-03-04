import { usePlatformConfig, useUpdatePlatformConfig } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Save, RefreshCcw, Percent, Lock, ShieldCheck, Settings, Key, Palette, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import APIConfigPage from "./APIConfigPage";
import WhiteLabelSettingsPage from "./WhiteLabelSettingsPage";

export default function SettingsPage() {
    const [location, setLocation] = useLocation();
    const { data: config, isLoading } = usePlatformConfig();
    const updateConfig = useUpdatePlatformConfig();
    const { toast } = useToast();
    const [commissionRate, setCommissionRate] = useState<string>("0.03");

    useEffect(() => {
        if (config?.value) {
            setCommissionRate(config.value);
        }
    }, [config]);

    const activeTab = location.split('/').pop() === 'settings' ? 'general' : location.split('/').pop() || 'general';

    const handleTabChange = (value: string) => {
        if (value === 'general') {
            setLocation('/admin/settings');
        } else {
            setLocation(`/admin/settings/${value}`);
        }
    };

    const handleSave = async () => {
        try {
            const rate = parseFloat(commissionRate);
            if (isNaN(rate) || rate < 0 || rate > 1) {
                throw new Error("Commission rate must be between 0 and 1 (e.g., 0.03 for 3%)");
            }
            await updateConfig.mutateAsync({ commission_rate: rate });
            toast({ title: "Settings Updated", description: "Platform commission rate has been saved." });
        } catch (err) {
            toast({ title: "Update Failed", description: (err as Error).message, variant: "destructive" });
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

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-display font-bold text-turnly-dark flex items-center gap-3">
                    <Settings className="text-emerald-500" size={32} /> Control Center
                </h1>
                <p className="text-slate-600 mt-1">Global platform configuration, security protocols, and branding management.</p>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap sm:flex-nowrap">
                    <TabsTrigger value="general" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">General Settings</TabsTrigger>
                    <TabsTrigger value="api" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">API Credentials</TabsTrigger>
                    <TabsTrigger value="white-label" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">White Labeling</TabsTrigger>
                    <TabsTrigger value="security" className="rounded-lg px-4 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Security & Roles</TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="mt-0 space-y-6 outline-none">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Financial Settings */}
                        <Card className="border-none shadow-none bg-white border border-slate-100">
                            <CardHeader className="border-b border-slate-50">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 bg-emerald-50 rounded-lg">
                                        <Percent className="w-5 h-5 text-emerald-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">Financial Configuration</CardTitle>
                                        <CardDescription>Manage transaction fees and payout schedules.</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="commission-rate" className="text-slate-700 font-semibold">Standard Commission Rate</Label>
                                    <div className="flex gap-4">
                                        <div className="relative flex-1">
                                            <Input
                                                id="commission-rate"
                                                type="number"
                                                step="0.001"
                                                min="0"
                                                max="1"
                                                value={commissionRate}
                                                onChange={(e) => setCommissionRate(e.target.value)}
                                                className="pl-3"
                                            />
                                            <div className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">
                                                {(parseFloat(commissionRate) * 100).toFixed(1)}%
                                            </div>
                                        </div>
                                        <Button
                                            onClick={handleSave}
                                            disabled={updateConfig.isPending}
                                            className="bg-emerald-600 hover:bg-emerald-700 gap-2"
                                        >
                                            {updateConfig.isPending ? <RefreshCcw size={16} className="animate-spin" /> : <Save size={16} />}
                                            Save Rate
                                        </Button>
                                    </div>
                                    <p className="text-xs text-slate-500 italic">
                                        This fee is automatically deducted from all chama payouts during the processing stage.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Stats Placeholder */}
                        <Card className="border-none shadow-none bg-white border border-slate-100 p-6 flex flex-col justify-center items-center text-center">
                            <Settings className="w-12 h-12 text-slate-100 mb-4" />
                            <CardTitle className="text-slate-900">System Defaults</CardTitle>
                            <CardDescription>Default grace periods and member limits are currently managed at the Chama level.</CardDescription>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="api" className="mt-0 outline-none">
                    <APIConfigPage />
                </TabsContent>

                <TabsContent value="white-label" className="mt-0 outline-none">
                    <WhiteLabelSettingsPage />
                </TabsContent>

                <TabsContent value="security" className="mt-0 outline-none">
                    <Card className="border-none shadow-none bg-white border border-slate-100 p-12 text-center">
                        <Shield className="mx-auto h-12 w-12 text-blue-100 mb-4" />
                        <CardTitle className="text-slate-900">Access Control</CardTitle>
                        <CardDescription>Manage administrator roles and IP whitelisting for the command center.</CardDescription>
                        <div className="mt-6 flex flex-col w-full max-w-md mx-auto gap-3">
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                                <div className="flex items-center gap-3 text-left">
                                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                                    <div>
                                        <div className="text-sm font-bold text-slate-900">Admin Email Guard</div>
                                        <div className="text-xs text-slate-500">Only @averissystems.com verified.</div>
                                    </div>
                                </div>
                                <Badge variant="outline" className="bg-white">Enforced</Badge>
                            </div>
                        </div>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
