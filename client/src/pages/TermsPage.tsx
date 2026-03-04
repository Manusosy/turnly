import { ContentLayout } from "@/components/ContentLayout";

export default function TermsPage() {
    return (
        <ContentLayout
            title="Terms of Service"
            subtitle="The governing rules for the Turnly platform"
        >
            <div className="prose prose-slate max-w-none">
                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">1. Acceptance of Terms</h2>
                    <p>
                        By accessing or using Turnly, you agree to be bound by these Terms of Service. If you are acting on behalf of a Chama (Savings Circle), you represent that you have the authority to bind that group to these terms.
                    </p>
                </section>

                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Platform Role & Disclaimer</h2>
                    <p className="bg-amber-50 p-6 rounded-2xl border border-amber-100 text-amber-900">
                        <strong>IMPORTANT:</strong> Turnly provides the digital infrastructure for record-keeping and rotation management. Turnly is <strong>not</strong> a bank, financial institution, or custodian of your funds. All monetary transactions occur between members directly or via third-party payment providers (like M-PESA). Turnly does not hold deposits.
                    </p>
                    <ul className="list-disc pl-6 space-y-2 mt-4 text-slate-600">
                        <li>The <strong>Chairperson</strong> is responsible for member conduct and resolving disputes.</li>
                        <li>The <strong>Treasurer</strong> is responsible for accurate entry of offline payments into the digital ledger.</li>
                        <li>Individual members are responsible for timely contributions according to the agreed rotation.</li>
                    </ul>
                </section>

                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">3. User Conduct & KYC</h2>
                    <p>
                        Users in leadership roles must complete KYC (Know Your Customer) verification. You agree to provide accurate information and refrain from using the platform for any illegal activities, including money laundering or financing terrorism.
                    </p>
                </section>

                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">4. Dispute Resolution</h2>
                    <p>
                        Turnly serves as an "automated witness" through its digital ledger. In the event of a contribution dispute, the digital records maintained on Turnly shall serve as the primary reference. Final resolution of group-level disputes rests with the Chama's own governing bylaws.
                    </p>
                </section>
            </div>
        </ContentLayout>
    );
}
