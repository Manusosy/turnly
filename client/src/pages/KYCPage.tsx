import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, User, MapPin, CheckCircle2, ArrowRight, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { useSubmitKYC } from "@/hooks/use-kyc";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function KYCPage() {
    const { user } = useAuth();
    const [, setLocation] = useLocation();
    const { toast } = useToast();
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        fullName: "",
        idNumber: "",
        kraPin: "",
        dateOfBirth: "",
        phoneNumber: "",
        address: "",
        signature: "",
    });

    const submitKYC = useSubmitKYC();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
    };

    const nextStep = () => setStep(prev => prev + 1);
    const prevStep = () => setStep(prev => prev - 1);

    const handleSubmit = async () => {
        if (!user) return;
        setIsSubmitting(true);
        try {
            // Determine Tier
            // Tier 2 requires KRA PIN, Address, and Signature
            const isTier2 = formData.kraPin && formData.address && formData.signature;
            const kycTier = isTier2 ? 2 : 1;

            await submitKYC.mutateAsync({
                userId: user.id,
                fullName: formData.fullName,
                idNumber: formData.idNumber,
                kraPin: formData.kraPin,
                dateOfBirth: formData.dateOfBirth,
                phoneNumber: formData.phoneNumber,
                address: formData.address,
                signatureUrl: formData.signature, // Using text signature for MVP
                kycTier: kycTier,
            });

            toast({
                title: kycTier === 2 ? "KYC Submitted for Approval" : "Verification Successful",
                description: kycTier === 2
                    ? "Your leadership verification is pending admin review."
                    : "You have been verified as a Member.",
            });
            setLocation("/");
        } catch (error: any) {
            toast({
                title: "Submission Failed",
                description: error.message || "Please check your details and try again.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const steps = [
        { title: "Personal Details", icon: User },
        { title: "Verification", icon: ShieldCheck },
        { title: "Contact Info", icon: MapPin },
        { title: "Confirm", icon: CheckCircle2 },
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="max-w-xl w-full">
                {/* Progress Bar */}
                <div className="mb-8 flex justify-between gap-2">
                    {steps.map((s, i) => (
                        <div key={i} className="flex-1">
                            <div className={`h-1.5 rounded-full transition-all duration-500 ${step > i ? "bg-primary" : "bg-slate-200"}`} />
                            <p className={`text-[10px] uppercase tracking-wider font-bold mt-2 ${step > i ? "text-primary" : "text-slate-400"}`}>
                                {s.title}
                            </p>
                        </div>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <Card className="shadow-xl border-none">
                            <CardHeader>
                                <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                                    {step === 1 && <User />}
                                    {step === 2 && <ShieldCheck />}
                                    {step === 3 && <MapPin />}
                                    {step === 4 && <CheckCircle2 />}
                                </div>
                                <CardTitle className="text-2xl font-display font-bold">
                                    {steps[step - 1].title}
                                </CardTitle>
                                <CardDescription>
                                    {step === 1 && "Please provide your official identification details."}
                                    {step === 2 && "Enter your tax and id numbers for verification."}
                                    {step === 3 && "Where can we reach you and where do you stay?"}
                                    {step === 4 && "Review your details before final submission."}
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                {step === 1 && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="fullName">Full Official Name</Label>
                                            <Input id="fullName" placeholder="As it appears on ID" value={formData.fullName} onChange={handleChange} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="dateOfBirth">Date of Birth</Label>
                                            <Input id="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleChange} />
                                        </div>
                                    </>
                                )}

                                {step === 2 && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="idNumber">National ID Number</Label>
                                            <Input id="idNumber" placeholder="12345678" value={formData.idNumber} onChange={handleChange} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="kraPin">KRA PIN</Label>
                                            <Input id="kraPin" placeholder="A000000000X" value={formData.kraPin} onChange={handleChange} />
                                        </div>
                                    </>
                                )}

                                {step === 3 && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="phoneNumber">Phone Number (M-Pesa)</Label>
                                            <Input id="phoneNumber" placeholder="+254..." value={formData.phoneNumber} onChange={handleChange} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="address">Physical Address</Label>
                                            <Input id="address" placeholder="Estate, House No, City" value={formData.address} onChange={handleChange} />
                                        </div>
                                    </>
                                )}



                                {step === 4 && (
                                    <div className="space-y-4">
                                        <div className="space-y-3 bg-slate-50 p-4 rounded-xl text-sm border border-slate-100">
                                            <div className="flex justify-between border-b border-slate-200 pb-2">
                                                <span className="text-slate-500">Name</span>
                                                <span className="font-semibold text-slate-900">{formData.fullName}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-200 pb-2">
                                                <span className="text-slate-500">ID Number</span>
                                                <span className="font-semibold text-slate-900">{formData.idNumber}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-200 pb-2">
                                                <span className="text-slate-500">Tier</span>
                                                <span className="font-semibold text-primary">
                                                    {(formData.kraPin && formData.address) ? "Tier 2 (Leadership)" : "Tier 1 (Member)"}
                                                </span>
                                            </div>
                                        </div>

                                        {(formData.kraPin && formData.address) ? (
                                            <div className="space-y-4">
                                                <Alert className="bg-amber-50 border-amber-200">
                                                    <ShieldCheck className="h-4 w-4 text-amber-600" />
                                                    <AlertTitle className="text-amber-800 font-bold">Leadership Verification</AlertTitle>
                                                    <AlertDescription className="text-amber-700 text-xs">
                                                        You are applying for a leadership role (Chairperson/Treasurer). This requires admin approval.
                                                    </AlertDescription>
                                                </Alert>
                                                <div className="space-y-2">
                                                    <Label htmlFor="signature">Digital Signature</Label>
                                                    <Input
                                                        id="signature"
                                                        placeholder="Type your full name to sign"
                                                        value={formData.signature}
                                                        onChange={handleChange}
                                                        className="font-handwriting text-lg"
                                                    />
                                                    <p className="text-[10px] text-slate-500">
                                                        By typing your name, you certify that the information provided is accurate.
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <Alert className="bg-blue-50 border-blue-200">
                                                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                                                <AlertTitle className="text-blue-800 font-bold">Standard Verification</AlertTitle>
                                                <AlertDescription className="text-blue-700 text-xs">
                                                    You are applying as a regular member. Approval is instant.
                                                </AlertDescription>
                                            </Alert>
                                        )}
                                    </div>
                                )}
                            </CardContent>

                            <CardFooter className="flex justify-between gap-4">
                                {step > 1 && (
                                    <Button variant="outline" onClick={prevStep} disabled={isSubmitting}>
                                        <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                    </Button>
                                )}
                                {step < 4 ? (
                                    <Button className="ml-auto" onClick={nextStep}>
                                        Next Step <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                ) : (
                                    <Button className="ml-auto" onClick={handleSubmit} disabled={isSubmitting}>
                                        {isSubmitting ? "Submitting..." : "Finish Onboarding"}
                                    </Button>
                                )}
                            </CardFooter>
                        </Card>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div >
    );
}
