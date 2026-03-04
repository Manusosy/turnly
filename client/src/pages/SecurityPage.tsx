import { ContentLayout } from "@/components/ContentLayout";
import { ShieldCheck, Lock, Eye, Key } from "lucide-react";

export default function SecurityPage() {
    return (
        <ContentLayout
            title="Security Overview"
            subtitle="How we keep your savings circle safe"
        >
            <div className="space-y-16">
                <section className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                        <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                            <ShieldCheck size={32} />
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 leading-tight">Bank-Level Encryption</h2>
                        <p className="text-lg text-slate-600 leading-relaxed">
                            Every data point in your Chama—from contribution amounts to national ID details—is encrypted using AES-256 standard. Your data is scrambled before it even hits our database, ensuring it remains unreadable to unauthorized parties.
                        </p>
                    </div>
                    <div className="p-8 bg-slate-50 rounded-[40px] border border-slate-100 flex items-center justify-center">
                        <div className="space-y-4 w-full">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-4 bg-slate-200 rounded-full animate-pulse first:w-3/4 last:w-1/2" />
                            ))}
                            <div className="flex justify-center py-4">
                                <Lock size={48} className="text-primary" />
                            </div>
                            <div className="h-4 bg-slate-200 rounded-full animate-pulse w-full" />
                        </div>
                    </div>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="p-8 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 border-t-4 border-t-emerald-500">
                        <Eye className="text-emerald-500 mb-4" size={32} />
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Transparent Ledger</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">Audit-ready contribution history that members can view but not alter without group consensus.</p>
                    </div>
                    <div className="p-8 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 border-t-4 border-t-blue-500">
                        <Key className="text-blue-500 mb-4" size={32} />
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Identity Verification</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">Rigorous KYC checks for Treasurers ensure that individuals managing funds are verified and accountable.</p>
                    </div>
                    <div className="p-8 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 border-t-4 border-t-purple-500">
                        <ShieldCheck className="text-purple-500 mb-4" size={32} />
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Supabase Security</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">Leveraging enterprise-grade cloud infrastructure with Row-Level Security (RLS) to prevent cross-group data leakage.</p>
                    </div>
                </div>

                <section className="bg-slate-900 rounded-[40px] p-12 text-white text-center space-y-6">
                    <h2 className="text-3xl font-bold">Continuous Monitoring</h2>
                    <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
                        Our systems are monitored 24/7 for suspicious activity. We perform regular penetration testing and vulnerability scans to ensure our defenses are always ahead of emerging threats.
                    </p>
                </section>
            </div>
        </ContentLayout>
    );
}
