import { ContentLayout } from "@/components/ContentLayout";

export default function DPAPage() {
    return (
        <ContentLayout
            title="Data Processing Addendum (DPA)"
            subtitle="Ensuring compliance with data protection regulations"
        >
            <div className="prose prose-slate max-w-none">
                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">1. Scope and Applicability</h2>
                    <p>
                        This DPA applies to the processing of personal data by Turnly (as a Data Processor) on behalf of the Chama (as the Data Controller). It honors the requirements of the Kenyan Data Protection Act and international best practices.
                    </p>
                </section>

                <section className="mb-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 mb-2">The Chama (Controller)</h3>
                        <p className="text-sm text-slate-600">
                            Determines the purpose of the savings circle, invites members, and collects KYC data for social verification.
                        </p>
                    </div>
                    <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Turnly (Processor)</h3>
                        <p className="text-sm text-slate-600">
                            Processes the ledger data, manages the rotation algorithm, and secures the digital records according to the Controller's instructions.
                        </p>
                    </div>
                </section>

                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Processing Instructions</h2>
                    <p>
                        Turnly shall process Personal Data only on documented instructions from the Chama leadership, including with regard to transfers of personal data to a third country or an international organization.
                    </p>
                </section>

                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">3. Security Measures</h2>
                    <p>
                        We implement technical and organizational measures to ensure a level of security appropriate to the risk, including:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 mt-4 text-slate-600">
                        <li>End-to-end encryption for sensitive financial records.</li>
                        <li>Role-based access control (RBAC) ensuring only members see group data.</li>
                        <li>Regular security patching and vulnerability assessments.</li>
                    </ul>
                </section>
            </div>
        </ContentLayout>
    );
}
