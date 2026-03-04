
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { Loader2, ShieldCheck, ArrowRight, Eye, HeartHandshake, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AuthPage() {
    const [, setLocation] = useLocation();
    const { user } = useAuth();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    // Visibility State
    const [showLoginPass, setShowLoginPass] = useState(false);
    const [showRegPass, setShowRegPass] = useState(false);

    // Registration State
    const [registerStep, setRegisterStep] = useState<"details" | "phone" | "otp">("details");
    const [regData, setRegData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        phone: ""
    });
    const [otp, setOtp] = useState("");
    const [countdown, setCountdown] = useState(60);
    const [canResend, setCanResend] = useState(false);

    // Timer logic
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (registerStep === "otp" && countdown > 0) {
            timer = setTimeout(() => setCountdown(c => c - 1), 1000);
        } else if (countdown === 0) {
            setCanResend(true);
        }
        return () => clearTimeout(timer);
    }, [countdown, registerStep]);

    // Password Strength - Enhanced requirements
    const getPasswordStrength = (pass: string) => {
        let strength = 0;
        if (!pass) return 0;
        if (pass.length > 7) strength += 20;  // Minimum 8 characters
        if (pass.length > 11) strength += 20; // Bonus for longer passwords
        if (/[A-Z]/.test(pass)) strength += 20; // Uppercase
        if (/[a-z]/.test(pass)) strength += 10; // Lowercase
        if (/[0-9]/.test(pass)) strength += 15; // Numbers
        if (/[^A-Za-z0-9]/.test(pass)) strength += 15; // Special characters
        return Math.min(strength, 100);
    };

    const isPasswordValid = (pass: string): boolean => {
        // Enforce minimum requirements
        return pass.length >= 8 &&
            /[A-Z]/.test(pass) &&
            /[a-z]/.test(pass) &&
            /[0-9]/.test(pass) &&
            /[^A-Za-z0-9]/.test(pass);
    };

    const passwordStrength = getPasswordStrength(regData.password);

    // If already logged in, redirect based on role
    if (user) {
        if (user.role === 'admin') {
            setLocation("/admin");
        } else {
            setLocation("/chama-dash");
        }
        return null;
    }

    const handleRegChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setRegData({ ...regData, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        const formData = new FormData(e.currentTarget);
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        try {
            const { data, error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;

            toast({ title: "Success", description: "Welcome back to Turnly!" });

            // Check for admin role
            const role = data.user?.user_metadata?.role;
            if (role === 'admin') {
                setLocation("/admin");
            } else {
                setLocation("/chama-dash");
            }
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Login failed';
            toast({ title: "Login Failed", description: message, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        // Basic validation
        if (!regData.firstName || !regData.lastName || !regData.email || !regData.password || !regData.phone) {
            toast({ title: "Missing Fields", description: "Please fill in all fields.", variant: "destructive" });
            return;
        }

        // Validate password strength
        if (!isPasswordValid(regData.password)) {
            toast({
                title: "Weak Password",
                description: "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
                variant: "destructive"
            });
            return;
        }

        setIsLoading(true);
        try {
            // Format phone number to E.164 (Standardize, even if verification is skipped)
            const cleanPhone = regData.phone.replace(/\D/g, '').replace(/^(0|254)/, '');
            const formattedPhone = `+254${cleanPhone}`;

            // Determine Role based on Email Domain (Strict Admin Policy)
            // Only emails ending in @averissystems.com can be admins.
            const isAdminEmail = regData.email.toLowerCase().endsWith("@averissystems.com");
            const role = isAdminEmail ? "admin" : "user";

            // Signup directly
            const { error: signUpError } = await supabase.auth.signUp({
                email: regData.email,
                password: regData.password,
                options: {
                    data: {
                        first_name: regData.firstName,
                        last_name: regData.lastName,
                        role: role, // Assigned based on strict domain check
                        phone_number: formattedPhone,
                        is_kyc_verified: false // Default KYC status
                    }
                }
            });

            if (signUpError) throw signUpError;

            // If signup successful, try to auto-login (if not auto-confirmed, this might fail or require email check)
            // But for now, we assume success or inform user.

            // Explicitly sign in to be sure
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email: regData.email,
                password: regData.password
            });

            if (signInError) {
                // Maybe email confirmation is required?
                toast({ title: "Account Created", description: "Please check your email to confirm your account." });
            } else {
                toast({ title: "Welcome!", description: "Account created successfully." });
                // Redirect based on the assigned role
                if (role === 'admin') {
                    setLocation("/admin");
                } else {
                    setLocation("/chama-dash");
                }
            }

        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Registration failed';
            toast({ title: "Registration Error", description: message, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-background">
            {/* Left Side: Visual / Hero */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-slate-900/90 z-10" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent z-10" />
                    <img
                        src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=2070"
                        alt="Community Savings"
                        className="w-full h-full object-cover grayscale-[0.2]"
                    />
                </div>

                <div className="relative z-20 w-full p-16 flex flex-col justify-center text-white h-full">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="space-y-8"
                    >
                        <div className="mb-6">
                            <img src="/logo.png" alt="Turnly Logo" className="h-16 w-auto object-contain" />
                        </div>
                        <h1 className="text-5xl font-display font-bold leading-tight text-white mb-6">
                            Digitizing Chamas <br />
                            <span className="text-white/80">one group at a time.</span>
                        </h1>

                        <div className="space-y-8 max-w-lg">
                            <p className="text-xl text-white/90 leading-relaxed font-light">
                                Join <span className="font-semibold text-white">22,700+ Kenyans</span> using Turnly to streamline their group contributions tailored to their needs.
                            </p>

                            <div className="space-y-4">
                                <p className="text-sm font-medium text-white/50 uppercase tracking-wider">
                                    Our system is
                                </p>
                                {/* Horizontal Linear Layout with Icons */}
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/30">
                                            <ShieldCheck className="h-5 w-5 text-emerald-400" />
                                        </div>
                                        <span className="text-lg text-white/90 font-medium">Secure</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-blue-500/20 backdrop-blur-sm border border-blue-500/30">
                                            <Eye className="h-5 w-5 text-blue-400" />
                                        </div>
                                        <span className="text-lg text-white/90 font-medium">Transparent</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-amber-500/20 backdrop-blur-sm border border-amber-500/30">
                                            <HeartHandshake className="h-5 w-5 text-amber-400" />
                                        </div>
                                        <span className="text-lg text-white/90 font-medium">Honest</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-10 border-t border-white/10 mt-auto">
                            <div className="flex flex-col gap-2">
                                <p className="text-sm text-white/70 font-medium">
                                    Trusted by Kenyan Banks
                                </p>
                                <p className="text-xs text-white/40 font-medium tracking-wide uppercase">
                                    Powered by Upeo Africa Technologies
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side: Auth Forms */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50">
                <div className="w-full max-w-md space-y-8">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="lg:hidden flex justify-center mb-8">
                            <div className="flex items-center gap-2">
                                <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-2xl shadow-lg">
                                    T
                                </div>
                                <span className="font-display font-bold text-2xl tracking-tight text-slate-900">Turnly</span>
                            </div>
                        </div>

                        <Card className="border-none shadow-2xl shadow-slate-200/60 rounded-3xl overflow-hidden">
                            <CardHeader className="space-y-1 pb-8 text-center bg-white border-b border-slate-100">
                                <CardTitle className="text-3xl font-display font-bold">Welcome to Turnly</CardTitle>
                                <CardDescription className="text-base">
                                    Manage your community savings with confidence
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="pt-8 px-8 bg-white">
                                <Tabs defaultValue="login" className="w-full">
                                    <TabsList className="grid w-full grid-cols-2 mb-8 bg-slate-50 p-1 rounded-2xl h-12">
                                        <TabsTrigger value="login" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Sign In</TabsTrigger>
                                        <TabsTrigger value="register" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Register</TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="login" className="space-y-6">
                                        <form onSubmit={handleLogin} className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="email">Email address</Label>
                                                <Input id="email" name="email" type="email" placeholder="name@example.com" required className="h-12 bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-xl" />
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <Label htmlFor="password">Password</Label>
                                                    <Button variant="ghost" className="px-0 h-auto text-xs font-semibold text-primary hover:bg-transparent">Forgot password?</Button>
                                                </div>
                                                <div className="relative">
                                                    <Input
                                                        id="password"
                                                        name="password"
                                                        type={showLoginPass ? "text" : "password"}
                                                        required
                                                        className="h-12 bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-xl pr-10"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowLoginPass(!showLoginPass)}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                                                    >
                                                        {showLoginPass ? <EyeOff size={20} /> : <Eye size={20} />}
                                                    </button>
                                                </div>
                                            </div>
                                            <Button type="submit" className="w-full h-12 font-bold text-lg rounded-xl shadow-lg shadow-primary/20" disabled={isLoading}>
                                                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Sign In"}
                                            </Button>
                                        </form>
                                    </TabsContent>

                                    <TabsContent value="register" className="space-y-6 text-slate-900">
                                        <form onSubmit={handleRegister} className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="firstName">First Name</Label>
                                                    <Input
                                                        id="firstName"
                                                        name="firstName"
                                                        placeholder="Jane"
                                                        required
                                                        className="h-12 bg-slate-50 border-slate-200 rounded-xl"
                                                        value={regData.firstName}
                                                        onChange={handleRegChange}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="lastName">Last Name</Label>
                                                    <Input
                                                        id="lastName"
                                                        name="lastName"
                                                        placeholder="Doe"
                                                        required
                                                        className="h-12 bg-slate-50 border-slate-200 rounded-xl"
                                                        value={regData.lastName}
                                                        onChange={handleRegChange}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="reg-email">Email address</Label>
                                                <Input
                                                    id="reg-email"
                                                    name="email"
                                                    type="email"
                                                    placeholder="name@example.com"
                                                    required
                                                    className="h-12 bg-slate-50 border-slate-200 rounded-xl"
                                                    value={regData.email}
                                                    onChange={handleRegChange}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="phone">Mobile Number</Label>
                                                <div className="relative">
                                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">+254</span>
                                                    <Input
                                                        id="phone"
                                                        name="phone"
                                                        placeholder="712 345 678"
                                                        required
                                                        className="h-12 pl-16 bg-slate-50 border-slate-200 rounded-xl"
                                                        value={regData.phone}
                                                        onChange={handleRegChange}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="reg-password">Create Password</Label>
                                                <div className="relative">
                                                    <Input
                                                        id="reg-password"
                                                        name="password"
                                                        type={showRegPass ? "text" : "password"}
                                                        required
                                                        className="h-12 bg-slate-50 border-slate-200 rounded-xl pr-10"
                                                        value={regData.password}
                                                        onChange={handleRegChange}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowRegPass(!showRegPass)}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                                                    >
                                                        {showRegPass ? <EyeOff size={20} /> : <Eye size={20} />}
                                                    </button>
                                                </div>
                                                {/* Password Strength Indicator */}
                                                {regData.password && (
                                                    <div className="space-y-1 pt-1">
                                                        <div className="flex justify-between text-xs">
                                                            <span className={passwordStrength < 60 ? "text-red-500 font-medium" : "text-emerald-500 font-medium"}>
                                                                {passwordStrength < 40 ? "Weak" : passwordStrength < 80 ? "Medium" : "Strong"}
                                                            </span>
                                                            <span className="text-slate-400">{passwordStrength}%</span>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full transition-all duration-300 ${passwordStrength < 60 ? "bg-red-500" : "bg-emerald-500"}`}
                                                                style={{ width: `${passwordStrength}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <Button type="submit" className="w-full h-12 font-bold text-lg rounded-xl shadow-lg shadow-primary/20" disabled={isLoading}>
                                                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Create Account"}
                                            </Button>
                                        </form>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                            <div className="p-6 bg-slate-50/50 border-t border-slate-100 text-center">
                                <p className="text-xs text-slate-500">
                                    By continuing, you agree to our <a href="/terms" className="underline font-medium hover:text-primary transition-colors">Terms of Service</a> and <a href="/privacy" className="underline font-medium hover:text-primary transition-colors">Privacy Policy</a>.
                                </p>
                            </div>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
