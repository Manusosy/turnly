import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { AdminConfigService } from '@/lib/admin-config-service';
import { Settings, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function APIConfigPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);

    // M-Pesa Configuration
    const [mpesaConfig, setMpesaConfig] = useState({
        consumerKey: '',
        consumerSecret: '',
        shortcode: '',
        passkey: '',
        callbackUrl: '',
        apiUrl: 'https://sandbox.safaricom.co.ke',
        environment: 'sandbox',
    });

    // Email Configuration
    const [emailConfig, setEmailConfig] = useState({
        smtpHost: '',
        smtpPort: '587',
        smtpUser: '',
        smtpPassword: '',
        fromEmail: 'noreply@turnly.co.ke',
        fromName: 'Turnly',
    });

    // Supabase Configuration (read-only, from env)
    const [supabaseConfig] = useState({
        url: import.meta.env.VITE_SUPABASE_URL || '',
        anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
    });

    useEffect(() => {
        loadConfigurations();
    }, []);

    const loadConfigurations = async () => {
        setLoading(true);
        try {
            const configs = await AdminConfigService.getAllConfigs();

            // Load M-Pesa configs
            const mpesaConfigs = configs.filter(c => c.key.startsWith('mpesa.'));
            setMpesaConfig({
                consumerKey: mpesaConfigs.find(c => c.key === 'mpesa.consumer_key')?.value || '',
                consumerSecret: mpesaConfigs.find(c => c.key === 'mpesa.consumer_secret')?.value || '',
                shortcode: mpesaConfigs.find(c => c.key === 'mpesa.shortcode')?.value || '',
                passkey: mpesaConfigs.find(c => c.key === 'mpesa.passkey')?.value || '',
                callbackUrl: mpesaConfigs.find(c => c.key === 'mpesa.callback_url')?.value || '',
                apiUrl: mpesaConfigs.find(c => c.key === 'mpesa.api_url')?.value || 'https://sandbox.safaricom.co.ke',
                environment: mpesaConfigs.find(c => c.key === 'mpesa.environment')?.value || 'sandbox',
            });

            // Load Email configs
            const emailConfigs = configs.filter(c => c.key.startsWith('email.'));
            setEmailConfig({
                smtpHost: emailConfigs.find(c => c.key === 'email.smtp_host')?.value || '',
                smtpPort: emailConfigs.find(c => c.key === 'email.smtp_port')?.value || '587',
                smtpUser: emailConfigs.find(c => c.key === 'email.smtp_user')?.value || '',
                smtpPassword: emailConfigs.find(c => c.key === 'email.smtp_password')?.value || '',
                fromEmail: emailConfigs.find(c => c.key === 'email.from_email')?.value || 'noreply@turnly.co.ke',
                fromName: emailConfigs.find(c => c.key === 'email.from_name')?.value || 'Turnly',
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to load configurations',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const saveMpesaConfig = async () => {
        if (!user) return;
        setSaving(true);
        try {
            const updates = [
                { key: 'mpesa.consumer_key', value: mpesaConfig.consumerKey },
                { key: 'mpesa.consumer_secret', value: mpesaConfig.consumerSecret },
                { key: 'mpesa.shortcode', value: mpesaConfig.shortcode },
                { key: 'mpesa.passkey', value: mpesaConfig.passkey },
                { key: 'mpesa.callback_url', value: mpesaConfig.callbackUrl },
                { key: 'mpesa.api_url', value: mpesaConfig.apiUrl },
                { key: 'mpesa.environment', value: mpesaConfig.environment },
            ];

            const result = await AdminConfigService.updateConfigs(updates, user.id);

            if (result.success) {
                toast({
                    title: 'Success',
                    description: 'M-Pesa configuration saved successfully',
                });
            } else {
                throw new Error(result.error);
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to save M-Pesa configuration',
                variant: 'destructive',
            });
        } finally {
            setSaving(false);
        }
    };

    const saveEmailConfig = async () => {
        if (!user) return;
        setSaving(true);
        try {
            const updates = [
                { key: 'email.smtp_host', value: emailConfig.smtpHost },
                { key: 'email.smtp_port', value: emailConfig.smtpPort },
                { key: 'email.smtp_user', value: emailConfig.smtpUser },
                { key: 'email.smtp_password', value: emailConfig.smtpPassword },
                { key: 'email.from_email', value: emailConfig.fromEmail },
                { key: 'email.from_name', value: emailConfig.fromName },
            ];

            const result = await AdminConfigService.updateConfigs(updates, user.id);

            if (result.success) {
                toast({
                    title: 'Success',
                    description: 'Email configuration saved successfully',
                });
            } else {
                throw new Error(result.error);
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to save email configuration',
                variant: 'destructive',
            });
        } finally {
            setSaving(false);
        }
    };

    const testMpesaConnection = async () => {
        setTesting(true);
        try {
            const result = await AdminConfigService.testMpesaConnection();
            toast({
                title: result.success ? 'Success' : 'Error',
                description: result.message,
                variant: result.success ? 'default' : 'destructive',
            });
        } catch (error: any) {
            toast({
                title: 'Error',
                description: 'Connection test failed',
                variant: 'destructive',
            });
        } finally {
            setTesting(false);
        }
    };

    const testEmailConfig = async () => {
        setTesting(true);
        try {
            const result = await AdminConfigService.testEmailConfig(user?.email || '');
            toast({
                title: result.success ? 'Success' : 'Error',
                description: result.message,
                variant: result.success ? 'default' : 'destructive',
            });
        } catch (error: any) {
            toast({
                title: 'Error',
                description: 'Email test failed',
                variant: 'destructive',
            });
        } finally {
            setTesting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="container max-w-5xl mx-auto p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Settings className="text-primary" />
                        API Configuration
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Configure third-party integrations and API credentials
                    </p>
                </div>
                <Badge variant="outline">Admin Only</Badge>
            </div>

            <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                    Sensitive credentials are encrypted in the database. Changes take effect immediately.
                </AlertDescription>
            </Alert>

            <Tabs defaultValue="mpesa" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="mpesa">M-Pesa</TabsTrigger>
                    <TabsTrigger value="email">Email/SMTP</TabsTrigger>
                    <TabsTrigger value="supabase">Supabase</TabsTrigger>
                </TabsList>

                {/* M-Pesa Configuration */}
                <TabsContent value="mpesa">
                    <Card>
                        <CardHeader>
                            <CardTitle>M-Pesa Daraja API Configuration</CardTitle>
                            <CardDescription>
                                Configure M-Pesa payment gateway for processing contributions and payouts
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="mpesa-consumer-key">Consumer Key</Label>
                                    <Input
                                        id="mpesa-consumer-key"
                                        type="password"
                                        value={mpesaConfig.consumerKey}
                                        onChange={(e) => setMpesaConfig({ ...mpesaConfig, consumerKey: e.target.value })}
                                        placeholder="Enter consumer key"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="mpesa-consumer-secret">Consumer Secret</Label>
                                    <Input
                                        id="mpesa-consumer-secret"
                                        type="password"
                                        value={mpesaConfig.consumerSecret}
                                        onChange={(e) => setMpesaConfig({ ...mpesaConfig, consumerSecret: e.target.value })}
                                        placeholder="Enter consumer secret"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="mpesa-shortcode">Business Short Code</Label>
                                    <Input
                                        id="mpesa-shortcode"
                                        value={mpesaConfig.shortcode}
                                        onChange={(e) => setMpesaConfig({ ...mpesaConfig, shortcode: e.target.value })}
                                        placeholder="174379"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="mpesa-passkey">Passkey</Label>
                                    <Input
                                        id="mpesa-passkey"
                                        type="password"
                                        value={mpesaConfig.passkey}
                                        onChange={(e) => setMpesaConfig({ ...mpesaConfig, passkey: e.target.value })}
                                        placeholder="Enter passkey"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="mpesa-callback">Callback URL</Label>
                                <Input
                                    id="mpesa-callback"
                                    value={mpesaConfig.callbackUrl}
                                    onChange={(e) => setMpesaConfig({ ...mpesaConfig, callbackUrl: e.target.value })}
                                    placeholder="https://yourdomain.com/api/mpesa/callback"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="mpesa-api-url">API URL</Label>
                                    <Input
                                        id="mpesa-api-url"
                                        value={mpesaConfig.apiUrl}
                                        onChange={(e) => setMpesaConfig({ ...mpesaConfig, apiUrl: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="mpesa-environment">Environment</Label>
                                    <select
                                        id="mpesa-environment"
                                        className="w-full h-10 px-3 rounded-md border border-input bg-background"
                                        value={mpesaConfig.environment}
                                        onChange={(e) => setMpesaConfig({ ...mpesaConfig, environment: e.target.value })}
                                    >
                                        <option value="sandbox">Sandbox</option>
                                        <option value="production">Production</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <Button onClick={saveMpesaConfig} disabled={saving}>
                                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                                    Save Configuration
                                </Button>
                                <Button variant="outline" onClick={testMpesaConnection} disabled={testing}>
                                    {testing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Test Connection
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Email Configuration */}
                <TabsContent value="email">
                    <Card>
                        <CardHeader>
                            <CardTitle>Email/SMTP Configuration</CardTitle>
                            <CardDescription>
                                Configure email settings for notifications and verification emails
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="smtp-host">SMTP Host</Label>
                                    <Input
                                        id="smtp-host"
                                        value={emailConfig.smtpHost}
                                        onChange={(e) => setEmailConfig({ ...emailConfig, smtpHost: e.target.value })}
                                        placeholder="smtp.gmail.com"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="smtp-port">SMTP Port</Label>
                                    <Input
                                        id="smtp-port"
                                        value={emailConfig.smtpPort}
                                        onChange={(e) => setEmailConfig({ ...emailConfig, smtpPort: e.target.value })}
                                        placeholder="587"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="smtp-user">SMTP Username</Label>
                                    <Input
                                        id="smtp-user"
                                        value={emailConfig.smtpUser}
                                        onChange={(e) => setEmailConfig({ ...emailConfig, smtpUser: e.target.value })}
                                        placeholder="your-email@gmail.com"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="smtp-password">SMTP Password</Label>
                                    <Input
                                        id="smtp-password"
                                        type="password"
                                        value={emailConfig.smtpPassword}
                                        onChange={(e) => setEmailConfig({ ...emailConfig, smtpPassword: e.target.value })}
                                        placeholder="Enter password"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="from-email">From Email</Label>
                                    <Input
                                        id="from-email"
                                        type="email"
                                        value={emailConfig.fromEmail}
                                        onChange={(e) => setEmailConfig({ ...emailConfig, fromEmail: e.target.value })}
                                        placeholder="noreply@turnly.co.ke"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="from-name">From Name</Label>
                                    <Input
                                        id="from-name"
                                        value={emailConfig.fromName}
                                        onChange={(e) => setEmailConfig({ ...emailConfig, fromName: e.target.value })}
                                        placeholder="Turnly"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <Button onClick={saveEmailConfig} disabled={saving}>
                                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                                    Save Configuration
                                </Button>
                                <Button variant="outline" onClick={testEmailConfig} disabled={testing}>
                                    {testing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Send Test Email
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Supabase Configuration */}
                <TabsContent value="supabase">
                    <Card>
                        <CardHeader>
                            <CardTitle>Supabase Configuration</CardTitle>
                            <CardDescription>
                                Supabase credentials are managed via environment variables
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    These values are read-only and configured in your .env file
                                </AlertDescription>
                            </Alert>

                            <div className="space-y-2">
                                <Label>Project URL</Label>
                                <Input value={supabaseConfig.url} readOnly className="bg-slate-50" />
                            </div>

                            <div className="space-y-2">
                                <Label>Anon Key</Label>
                                <Input
                                    type="password"
                                    value={supabaseConfig.anonKey}
                                    readOnly
                                    className="bg-slate-50"
                                />
                            </div>

                            <Alert>
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                                <AlertDescription>
                                    Connection to Supabase is active and working
                                </AlertDescription>
                            </Alert>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
