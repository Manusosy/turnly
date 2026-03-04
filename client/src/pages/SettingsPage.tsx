import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Shield, Smartphone, Bell, Landmark, CheckCircle2, ChevronRight, ArrowLeft } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

type WizardType = null | 'mpesa' | 'airtel' | 'bank';

export default function SettingsPage() {
    const { user } = useAuth();
    const [activeWizard, setActiveWizard] = useState<WizardType>(null);
    const [wizardStep, setWizardStep] = useState(1);

    const openWizard = (type: WizardType) => {
        setActiveWizard(type);
        setWizardStep(1);
    };

    const closeWizard = () => {
        setActiveWizard(null);
        setWizardStep(1);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-2xl font-display font-bold text-slate-900">Settings</h1>
                <p className="text-slate-500">Manage your profile, account security and payment preferences.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <aside className="lg:col-span-1">
                    <Card className="border-none shadow-sm bg-white p-2">
                        <nav className="flex flex-col space-y-1">
                            <button className="flex items-center gap-3 px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 font-medium text-sm text-left">
                                <User size={16} /> Profile Settings
                            </button>
                            <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-50 font-medium text-sm text-left">
                                <Shield size={16} /> Account Security
                            </button>
                            <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-50 font-medium text-sm text-left">
                                <Smartphone size={16} /> Payment Methods
                            </button>
                            <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-50 font-medium text-sm text-left">
                                <Bell size={16} /> Notifications
                            </button>
                        </nav>
                    </Card>
                </aside>

                <div className="lg:col-span-3 space-y-6">
                    <Card className="border-none shadow-sm bg-white">
                        <CardHeader className="border-b border-slate-50">
                            <CardTitle className="text-lg">Profile Information</CardTitle>
                            <CardDescription>Update your personal details and how others see you.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First Name</Label>
                                    <Input id="firstName" defaultValue={user?.firstName} placeholder="Enter your first name" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input id="lastName" defaultValue={user?.lastName} placeholder="Enter your last name" />
                                </div>
                                <div className="space-y-2 col-span-full">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input id="email" type="email" defaultValue={user?.email} disabled className="bg-slate-50" />
                                    <p className="text-[10px] text-slate-400 italic">Registered email address cannot be changed.</p>
                                </div>
                                <div className="space-y-2 col-span-full">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <div className="relative">
                                        <Smartphone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                        <Input id="phone" className="pl-10" defaultValue={user?.phoneNumber} placeholder="+254..." />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-sm bg-white">
                        <CardHeader className="border-b border-slate-50">
                            <CardTitle className="text-lg">Payment Methods</CardTitle>
                            <CardDescription>Configure how you receive payouts and make contributions.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 border border-emerald-100 rounded-xl bg-emerald-50/30">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 bg-white rounded-lg flex items-center justify-center border border-slate-100 overflow-hidden p-1 shadow-sm">
                                            <img src="/logos/mpesa.png" alt="M-Pesa" className="h-full w-full object-contain" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">M-Pesa Express</p>
                                            <p className="text-xs text-slate-500">{user?.phoneNumber || "Primary Phone"}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full uppercase">Primary</span>
                                        <Button variant="ghost" size="sm" className="h-8 text-slate-500 underline text-xs" onClick={() => openWizard('mpesa')}>Edit</Button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-4 border border-dashed border-slate-200 rounded-xl hover:border-emerald-300 hover:bg-emerald-50/10 transition-colors cursor-pointer group">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 bg-white rounded-lg flex items-center justify-center border border-slate-100 overflow-hidden p-1 group-hover:bg-red-50/50 transition-colors shadow-sm">
                                            <img src="/logos/airtel.png" alt="Airtel Money" className="h-full w-full object-contain" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">Airtel Money</p>
                                            <p className="text-xs text-slate-500">Not configured yet</p>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => openWizard('airtel')}>Add Method</Button>
                                </div>

                                <div className="flex items-center justify-between p-4 border border-dashed border-slate-200 rounded-xl hover:border-emerald-300 hover:bg-emerald-50/10 transition-colors cursor-pointer group">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                                            <Landmark size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">Bank Account</p>
                                            <p className="text-xs text-slate-500">Receive payouts via bank transfer</p>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => openWizard('bank')}>Connect</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end gap-3">
                        <Button variant="ghost">Discard Changes</Button>
                        <Button className="bg-emerald-600 hover:bg-emerald-700 font-bold px-8 shadow-lg shadow-emerald-900/10">Save Settings</Button>
                    </div>
                </div>
            </div>

            {/* Setup Wizards */}
            <Dialog open={activeWizard !== null} onOpenChange={(open) => !open && closeWizard()}>
                <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden border-none shadow-2xl">
                    <div className="bg-slate-900 p-8 text-white relative">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            {activeWizard === 'mpesa' || activeWizard === 'airtel' ? <Smartphone size={80} /> : <Landmark size={80} />}
                        </div>
                        <DialogHeader className="relative z-10">
                            <DialogTitle className="text-xl font-bold flex items-center gap-2">
                                {activeWizard === 'mpesa' && "Configure M-Pesa Express"}
                                {activeWizard === 'airtel' && "Setup Airtel Money"}
                                {activeWizard === 'bank' && "Verify Bank Account"}
                            </DialogTitle>
                            <DialogDescription className="text-slate-400">
                                Step {wizardStep} of 2: {wizardStep === 1 ? "Authentication" : "Finalization"}
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="p-8 bg-white">
                        {wizardStep === 1 && (
                            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                                {activeWizard === 'bank' ? (
                                    <>
                                        <div className="space-y-2">
                                            <Label>Select Your Bank</Label>
                                            <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                                                <option>KCB Bank</option>
                                                <option>Equity Bank</option>
                                                <option>Standard Chartered</option>
                                                <option>Absa Bank</option>
                                                <option>Co-operative Bank</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Account Number</Label>
                                            <Input placeholder="Enter 10-12 digit number" />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="p-4 bg-emerald-50 rounded-lg flex gap-3 border border-emerald-100">
                                            <div className="h-6 w-6 bg-emerald-500 rounded-full flex items-center justify-center text-white shrink-0">
                                                <CheckCircle2 size={14} />
                                            </div>
                                            <p className="text-xs text-emerald-800 leading-relaxed">
                                                We will use your registered phone number for STK push notifications.
                                            </p>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Confirm Phone Number</Label>
                                            <div className="relative">
                                                <Smartphone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                                <Input className="pl-10" defaultValue={user?.phoneNumber} placeholder="+254..." />
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        {wizardStep === 2 && (
                            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300 text-center py-4">
                                <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-emerald-50">
                                    <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">Almost there!</h3>
                                <p className="text-sm text-slate-500">
                                    By clicking finish, you authorize Turnly to use this as your primary payout method.
                                </p>
                                <div className="bg-slate-50 p-4 rounded-xl text-left border border-slate-100">
                                    <p className="text-[10px] uppercase font-bold text-slate-400 mb-1 tracking-wider">Estimated Setup Time</p>
                                    <p className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                                        Instant Verification <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter className="p-8 pt-0 bg-white">
                        <div className="flex w-full gap-3">
                            {wizardStep > 1 && (
                                <Button variant="outline" className="flex-1" onClick={() => setWizardStep(1)}>
                                    <ArrowLeft size={16} className="mr-2" /> Back
                                </Button>
                            )}
                            <Button
                                className="bg-slate-900 hover:bg-slate-800 text-white flex-1 font-bold"
                                onClick={() => wizardStep === 1 ? setWizardStep(2) : closeWizard()}
                            >
                                {wizardStep === 1 ? "Continue" : "Finish Setup"}
                                {wizardStep === 1 && <ChevronRight size={16} className="ml-2" />}
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
