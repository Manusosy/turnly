import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck, Loader2, Lock, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminAuthPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [, setLocation] = useLocation();
    const { user } = useAuth();
    const { toast } = useToast();

    // Redirect if already logged in
    useEffect(() => {
        if (user) {
            if (user.role === 'admin') {
                setLocation("/admin");
            } else {
                // If logged in as user but trying to access admin login, 
                // we technically could redirect to user dash, OR show "Access Denied".
                // Redirecting to user dash is smoother but less "secure" feeling.
                // Let's redirect to user dash for now to avoid loops.
                setLocation("/chama-dash");
            }
        }
    }, [user, setLocation]);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Registration State
    const [regEmail, setRegEmail] = useState("");
    const [regPassword, setRegPassword] = useState("");
    const [regFirstName, setRegFirstName] = useState("");
    const [regLastName, setRegLastName] = useState("");
    const [regPhone, setRegPhone] = useState("");
    const [emailError, setEmailError] = useState("");

    const validateAdminEmail = () => {
        if (regEmail && !regEmail.toLowerCase().endsWith("@averissystems.com")) {
            setEmailError("Wrong email");
        } else {
            setEmailError("");
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            // Check role immediately after login
            if (data.user?.user_metadata?.role === 'admin') {
                toast({ title: "Admin Access Granted", description: "Welcome back, Administrator." });
                setLocation("/admin");
            } else {
                toast({
                    title: "Access Restricted",
                    description: "This account does not have administrative privileges.",
                    variant: "destructive"
                });
                // Optional: Sign them out if you want to strictly block non-admins here
                // await supabase.auth.signOut();
                setLocation("/chama-dash");
            }

        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Login failed';
            toast({ title: "Authentication Failed", description: message, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        // Strict Domain Check
        if (!regEmail.toLowerCase().endsWith("@averissystems.com")) {
            toast({
                title: "Invalid Email",
                description: "You entered a wrong email.",
                variant: "destructive"
            });
            return;
        }

        setIsLoading(true);

        try {
            // Format phone (simple for now)
            const cleanPhone = regPhone.replace(/\D/g, '').replace(/^(0|254)/, '');
            const formattedPhone = `+254${cleanPhone}`;

            const { error } = await supabase.auth.signUp({
                email: regEmail,
                password: regPassword,
                options: {
                    data: {
                        first_name: regFirstName,
                        last_name: regLastName,
                        role: "admin", // Explicitly assigning admin since they passed the check
                        phone_number: formattedPhone,
                        is_kyc_verified: true, // Admins auto-verified? Or keep false. Let's say true for staff.
                    }
                }
            });

            if (error) throw error;

            toast({ title: "Admin Account Created", description: "Verifying credentials..." });

            // If session exists immediately (Auto-confirm enabled or not required)
            if (data.session) {
                setLocation("/admin");
                return;
            }

            // Auto Login Attempt
            const { error: loginError } = await supabase.auth.signInWithPassword({
                email: regEmail,
                password: regPassword
            });

            if (!loginError) {
                setLocation("/admin");
            } else {
                console.error("Auto-login failed:", loginError);
                if (loginError.message.toLowerCase().includes("email")) {
                    toast({
                        title: "Verification Required",
                        description: "Please check your email to confirm your account before logging in.",
                        variant: "default"
                    });
                } else {
                    toast({
                        title: "Login Required",
                        description: "Account created. Please log in manually.",
                    });
                    // Switch tab to login
                    const loginTab = document.querySelector('[value="login"]') as HTMLElement;
                    if (loginTab) loginTab.click();
                }
            }

        } catch (error: unknown) {
            console.error("Admin Registration Error:", error);

            // Network check hint
            if (error instanceof Error && error.message === "Failed to fetch") {
                toast({
                    title: "Connection Error",
                    description: "Unable to reach the server. Please check your internet connection or try again.",
                    variant: "destructive"
                });
            } else {
                const message = error instanceof Error ? error.message : 'Registration failed';
                toast({ title: "Registration Failed", description: message, variant: "destructive" });
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-turnly-light text-slate-900 p-4">
            {/* Background pattern */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-50 via-turnly-light to-turnly-light opacity-80" />
                <div className="absolute top-0 left-0 w-full h-full opacity-10"
                    style={{ backgroundImage: 'linear-gradient(rgba(53, 168, 57, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(53, 168, 57, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}
                />
            </div>

            <Card className="w-full max-w-md z-10 border-green-100 bg-white/80 backdrop-blur-xl shadow-2xl">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto h-12 w-12 bg-turnly/10 text-turnly rounded-xl flex items-center justify-center mb-2 shadow-sm">
                        <Lock size={24} />
                    </div>
                    <CardTitle className="text-2xl font-bold text-turnly-dark tracking-tight">Turnly Admin Portal</CardTitle>
                    <CardDescription className="text-slate-500">
                        Secure Access Gateway
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-100 border border-slate-200">
                            <TabsTrigger value="login" className="data-[state=active]:bg-white data-[state=active]:text-turnly-dark data-[state=active]:shadow-sm">Login</TabsTrigger>
                            <TabsTrigger value="register" className="data-[state=active]:bg-white data-[state=active]:text-turnly-dark data-[state=active]:shadow-sm">Register</TabsTrigger>
                        </TabsList>

                        <TabsContent value="login">
                            <form onSubmit={handleLogin} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-slate-700">Email system</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="name@company.com"
                                        className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-turnly focus:border-turnly"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="password" className="text-slate-700">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        className="bg-white border-slate-200 text-slate-900 focus:ring-turnly focus:border-turnly"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full bg-turnly hover:bg-green-700 text-white font-bold py-2 mt-4" disabled={isLoading}>
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Authenticate"}
                                </Button>
                            </form>
                        </TabsContent>

                        <TabsContent value="register">

                            <form onSubmit={handleRegister} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="reg-first" className="text-slate-700">First Name</Label>
                                        <Input
                                            id="reg-first"
                                            className="bg-white border-slate-200 text-slate-900 focus:ring-turnly focus:border-turnly"
                                            value={regFirstName} onChange={(e) => setRegFirstName(e.target.value)} required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="reg-last" className="text-slate-700">Last Name</Label>
                                        <Input
                                            id="reg-last"
                                            className="bg-white border-slate-200 text-slate-900 focus:ring-turnly focus:border-turnly"
                                            value={regLastName} onChange={(e) => setRegLastName(e.target.value)} required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="reg-email" className="text-slate-700">Admin Email</Label>
                                    <div className="relative">
                                        <Input
                                            id="reg-email"
                                            type="email"
                                            placeholder="name@company.com"
                                            className={`bg-white border-slate-200 text-slate-900 focus:ring-turnly focus:border-turnly ${emailError ? 'border-red-500 focus:ring-red-500' : ''}`}
                                            value={regEmail}
                                            onChange={(e) => {
                                                setRegEmail(e.target.value);
                                                if (emailError) setEmailError("");
                                            }}
                                            onBlur={validateAdminEmail}
                                            required
                                        />
                                    </div>
                                    {emailError && (
                                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                                            <AlertTriangle size={12} /> {emailError}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="reg-phone" className="text-slate-700">Secure Phone</Label>
                                    <Input
                                        id="reg-phone"
                                        placeholder="+254..."
                                        className="bg-white border-slate-200 text-slate-900 focus:ring-turnly focus:border-turnly"
                                        value={regPhone} onChange={(e) => setRegPhone(e.target.value)} required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="reg-password" className="text-slate-700">Password</Label>
                                    <Input
                                        id="reg-password"
                                        type="password"
                                        className="bg-white border-slate-200 text-slate-900 focus:ring-turnly focus:border-turnly"
                                        value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required
                                    />
                                </div>
                                <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 mt-4" disabled={isLoading}>
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Request Access"}
                                </Button>
                            </form>
                        </TabsContent>
                    </Tabs>
                </CardContent>
                <CardFooter className="flex justify-center border-t border-slate-100 p-4">
                    <p className="text-xs text-slate-400">
                        Authorized Use Only. System activity is monitored.
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
