import { ContentLayout } from "@/components/ContentLayout";
import { motion } from "framer-motion";
import { Users, CreditCard, RefreshCw, CheckCircle2 } from "lucide-react";

export default function HowItWorksPage() {
    const steps = [
        {
            title: "1. Create or Join a Chama",
            description: "A Chairperson sets up the Chama, defining the contribution amount, frequency, and rotation rules. Members are then invited via email.",
            icon: Users,
            color: "blue"
        },
        {
            title: "2. Verify & KYC",
            description: "Chairpersons and Treasurers undergo enhanced KYC verification to ensure trust and compliance for the community's funds.",
            icon: CheckCircle2,
            color: "green"
        },
        {
            title: "3. Monthly Contributions",
            description: "Members contribute fixed amounts through secure channels. Our digital ledger tracks every cent in real-time.",
            icon: CreditCard,
            color: "purple"
        },
        {
            title: "4. Smart Rotations",
            description: "Each period, the total pool is paid out to one member following a pre-defined or randomized schedule until everyone has received their share.",
            icon: RefreshCw,
            color: "orange"
        }
    ];

    const colorClasses: Record<string, string> = {
        blue: "bg-blue-100 text-blue-600",
        green: "bg-emerald-100 text-emerald-600",
        purple: "bg-purple-100 text-purple-600",
        orange: "bg-orange-100 text-orange-600"
    };

    return (
        <ContentLayout
            title="How Turnly Works"
            subtitle="Transparent, secure, and automated rotational savings for your group"
        >
            <div className="space-y-16 py-8">
                {steps.map((step, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        className="flex flex-col md:flex-row gap-8 items-center"
                    >
                        <div className={`h-24 w-24 rounded-3xl flex-shrink-0 flex items-center justify-center ${colorClasses[step.color]}`}>
                            <step.icon size={48} />
                        </div>
                        <div className="flex-1 text-center md:text-left">
                            <h3 className="text-2xl font-display font-bold text-slate-900 mb-2">{step.title}</h3>
                            <p className="text-lg text-slate-600 leading-relaxed">{step.description}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="mt-20 p-8 rounded-3xl bg-slate-900 text-white relative overflow-hidden">
                <div className="relative z-10 max-w-2xl">
                    <h2 className="text-3xl font-display font-bold mb-4 text-white">Gamified Rotations</h2>
                    <p className="text-slate-300 text-lg mb-6">
                        Gone are the days of manual tracking. See who's next in line with our interactive rotation board. Members get notified when it's their turn to 'eat'!
                    </p>
                    <div className="flex gap-4">
                        <div className="h-12 w-12 rounded-full border-2 border-primary flex items-center justify-center font-bold text-primary">1</div>
                        <div className="h-12 w-12 rounded-full border-2 border-slate-700 flex items-center justify-center font-bold text-slate-500">2</div>
                        <div className="h-12 w-12 rounded-full border-2 border-slate-700 flex items-center justify-center font-bold text-slate-500">3</div>
                        <div className="flex items-center text-primary text-sm font-semibold animate-pulse">
                            Current Payout
                        </div>
                    </div>
                </div>
                <div className="absolute right-[-10%] bottom-[-20%] opacity-10">
                    <RefreshCw size={400} />
                </div>
            </div>
        </ContentLayout>
    );
}
