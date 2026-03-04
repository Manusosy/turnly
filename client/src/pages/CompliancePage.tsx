import { ContentLayout } from "@/components/ContentLayout";
import { CheckCircle2, AlertTriangle, FileText } from "lucide-react";

export default function CompliancePage() {
    return (
        <ContentLayout
            title="Compliance & Regulation"
            subtitle="Adhering to financial standards in the digital age"
        >
            <div className="prose prose-slate max-w-none space-y-12">
                <section>
                    <div className="flex items-start gap-4 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <FileText size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 m-0">Regulatory Framework</h2>
                            <p className="text-slate-600 mt-2">
                                Turnly is designed to align with the <strong>Microfinance Act</strong> and <strong>Co-operative Societies Act</strong> of Kenya, providing the digital transparency required for communal savings activities.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
                    <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <CheckCircle2 size={24} className="text-emerald-500" /> AML/CFT Compliance
                    </h3>
                    <p className="text-slate-600 mb-4">
                        We implement strict Anti-Money Laundering (AML) and Counter-Funding of Terrorism (CFT) protocols, including:
                    </p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none p-0">
                        {[
                            "Electronic National ID Verification",
                            "Automated Transaction Monitoring",
                            "Sanctions List Screening",
                            "Suspicious Activity Reporting (SAR)",
                            "Member Risk Profiling",
                            "Audit Trail Preservation"
                        ].map((item, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm font-medium text-slate-700 bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                                <div className="h-1.5 w-1.5 rounded-full bg-primary" /> {item}
                            </li>
                        ))}
                    </ul>
                </section>

                <section>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Data Protection</h3>
                    <p className="text-slate-600 mb-6">
                        As a registered Data Controller/Processor with the <strong>Office of the Data Protection Commissioner (ODPC)</strong>, we ensure that every member has the right to access, rectify, and delete their data as stipulated by the Data Protection Act 2019.
                    </p>
                    <div className="p-6 rounded-2xl bg-amber-50 border border-amber-100 flex gap-4">
                        <AlertTriangle className="text-amber-600 shrink-0" size={24} />
                        <p className="text-sm text-amber-900 m-0 italic">
                            Notice: Turnly does not operate as a Deposit Taking Microfinance Institution. We are a technology provider facilitating the digitisation of private table-banking activities.
                        </p>
                    </div>
                </section>
            </div>
        </ContentLayout>
    );
}
