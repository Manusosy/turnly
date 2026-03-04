import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { AdminConfigService, type WhiteLabelSettings } from '@/lib/admin-config-service';
import { Palette, CheckCircle2, Loader2, Upload } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

export default function WhiteLabelSettingsPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState<Partial<WhiteLabelSettings>>({
        platformName: 'Turnly',
        primaryColor: '#10b981',
        secondaryColor: '#0ea5e9',
        supportEmail: 'support@turnly.co.ke',
        supportPhone: '+254700000000',
        companyAddress: '',
        socialLinks: {},
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        setLoading(true);
        try {
            const data = await AdminConfigService.getWhiteLabelSettings();
            if (data) {
                setSettings({
                    platformName: data.platformName,
                    logoUrl: data.logoUrl,
                    logoDarkUrl: data.logoDarkUrl,
                    faviconUrl: data.faviconUrl,
                    primaryColor: data.primaryColor,
                    secondaryColor: data.secondaryColor,
                    supportEmail: data.supportEmail,
                    supportPhone: data.supportPhone,
                    companyAddress: data.companyAddress,
                    socialLinks: data.socialLinks || {},
                    termsOfService: data.termsOfService,
                    privacyPolicy: data.privacyPolicy,
                    dataProtectionAgreement: data.dataProtectionAgreement,
                });
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to load white label settings',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const saveSettings = async () => {
        if (!user) return;
        setSaving(true);
        try {
            const result = await AdminConfigService.updateWhiteLabelSettings(settings, user.id);

            if (result.success) {
                toast({
                    title: 'Success',
                    description: 'White label settings saved successfully. Refresh to see changes.',
                });
            } else {
                throw new Error(result.error);
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to save settings',
                variant: 'destructive',
            });
        } finally {
            setSaving(false);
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
                        <Palette className="text-primary" />
                        White-Label Settings
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Customize platform branding and appearance
                    </p>
                </div>
                <Badge variant="outline">Admin Only</Badge>
            </div>

            <div className="grid gap-6">
                {/* Branding Section */}
                <Card>
                    <CardHeader>
                        <CardTitle>Platform Branding</CardTitle>
                        <CardDescription>
                            Customize the platform name, logo, and visual identity
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="platform-name">Platform Name</Label>
                            <Input
                                id="platform-name"
                                value={settings.platformName}
                                onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                                placeholder="Turnly"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="primary-color">Primary Color</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="primary-color"
                                        type="color"
                                        value={settings.primaryColor}
                                        onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                                        className="w-20 h-10"
                                    />
                                    <Input
                                        value={settings.primaryColor}
                                        onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                                        placeholder="#10b981"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="secondary-color">Secondary Color</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="secondary-color"
                                        type="color"
                                        value={settings.secondaryColor}
                                        onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                                        className="w-20 h-10"
                                    />
                                    <Input
                                        value={settings.secondaryColor}
                                        onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                                        placeholder="#0ea5e9"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Logo Upload</Label>
                            <div className="border-2 border-dashed rounded-lg p-8 text-center">
                                <Upload className="mx-auto h-12 w-12 text-slate-400" />
                                <p className="mt-2 text-sm text-slate-500">
                                    Logo upload feature coming soon
                                </p>
                                <p className="text-xs text-slate-400">
                                    For now, provide a URL below
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="logo-url">Logo URL (Light Mode)</Label>
                                <Input
                                    id="logo-url"
                                    value={settings.logoUrl || ''}
                                    onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                                    placeholder="https://..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="logo-dark-url">Logo URL (Dark Mode)</Label>
                                <Input
                                    id="logo-dark-url"
                                    value={settings.logoDarkUrl || ''}
                                    onChange={(e) => setSettings({ ...settings, logoDarkUrl: e.target.value })}
                                    placeholder="https://..."
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="favicon-url">Favicon URL</Label>
                            <Input
                                id="favicon-url"
                                value={settings.faviconUrl || ''}
                                onChange={(e) => setSettings({ ...settings, faviconUrl: e.target.value })}
                                placeholder="https://..."
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Contact Information */}
                <Card>
                    <CardHeader>
                        <CardTitle>Contact Information</CardTitle>
                        <CardDescription>
                            Support contact details displayed to users
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="support-email">Support Email</Label>
                                <Input
                                    id="support-email"
                                    type="email"
                                    value={settings.supportEmail}
                                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                                    placeholder="support@turnly.co.ke"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="support-phone">Support Phone</Label>
                                <Input
                                    id="support-phone"
                                    value={settings.supportPhone}
                                    onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                                    placeholder="+254700000000"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="company-address">Company Address</Label>
                            <Textarea
                                id="company-address"
                                value={settings.companyAddress || ''}
                                onChange={(e) => setSettings({ ...settings, companyAddress: e.target.value })}
                                placeholder="Enter company address"
                                rows={3}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Legal Documents */}
                <Card>
                    <CardHeader>
                        <CardTitle>Legal Documents</CardTitle>
                        <CardDescription>
                            Customize terms of service and privacy policy
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="terms">Terms of Service</Label>
                            <Textarea
                                id="terms"
                                value={settings.termsOfService || ''}
                                onChange={(e) => setSettings({ ...settings, termsOfService: e.target.value })}
                                placeholder="Enter terms of service..."
                                rows={6}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="privacy">Privacy Policy</Label>
                            <Textarea
                                id="privacy"
                                value={settings.privacyPolicy || ''}
                                onChange={(e) => setSettings({ ...settings, privacyPolicy: e.target.value })}
                                placeholder="Enter privacy policy..."
                                rows={6}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dpa">Data Protection Agreement</Label>
                            <Textarea
                                id="dpa"
                                value={settings.dataProtectionAgreement || ''}
                                onChange={(e) => setSettings({ ...settings, dataProtectionAgreement: e.target.value })}
                                placeholder="Enter data protection agreement..."
                                rows={6}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Save Button */}
                <div className="flex justify-end">
                    <Button onClick={saveSettings} disabled={saving} size="lg">
                        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                        Save All Settings
                    </Button>
                </div>
            </div>
        </div>
    );
}
