import { ContentLayout } from "@/components/ContentLayout";

export default function PrivacyPage() {
    return (
        <ContentLayout
            title="Privacy Policy"
            subtitle="How we protect your community's data"
        >
            <div className="prose prose-slate max-w-none">
                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">1. Information We Collect</h2>
                    <p>
                        At Turnly, we collect information necessary to facilitate transparent savings circles while maintaining regulatory compliance. This includes:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 mt-4 text-slate-600">
                        <li><strong>Identity Data:</strong> Full name, national ID number (for KYC), and date of birth.</li>
                        <li><strong>Contact Data:</strong> Email address, phone number, and physical address for verification.</li>
                        <li><strong>Financial Data:</strong> Contribution history, payout schedules, and transaction receipts within the platform. We do not store full bank account or card details on our platform.</li>
                        <li><strong>Technical Data:</strong> IP address, device type, and login history for security auditing.</li>
                    </ul>
                </section>

                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">2. How We Use Your Data</h2>
                    <p>Your data is used strictly for the following purposes:</p>
                    <ul className="list-disc pl-6 space-y-2 mt-4 text-slate-600">
                        <li><strong>KYC Verification:</strong> To verify the identity of Chairperson and Treasurer roles as required by Kenyan financial regulations.</li>
                        <li><strong>Platform Operations:</strong> To manage Chama rotations, calculate contribution balances, and trigger payout notifications.</li>
                        <li><strong>Trust & Transparency:</strong> To maintain a tamper-proof digital ledger visible only to your Chama members.</li>
                        <li><strong>Security:</strong> To prevent fraud, money laundering, and unauthorized access to group funds.</li>
                    </ul>
                </section>

                <section className="mb-12 border-l-4 border-primary pl-6 bg-slate-50 py-4">
                    <h2 className="text-xl font-bold text-slate-900 mb-2 underline">Your Community's Privacy</h2>
                    <p className="italic text-slate-600">
                        Turnly is built on the principle of private group transparency. Your Chama's financial data is never shared with other groups or sold to third-party advertisers. Only members invited to your specific circle can view its activity.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">3. Data Retention & Security</h2>
                    <p>
                        We retain your data for as long as your Chama is active. Upon group dissolution, data is archived for a period required by tax and financial laws before being securely deleted. All data is encrypted at rest and in transit using industry-standard protocols.
                    </p>
                </section>
            </div>
        </ContentLayout>
    );
}
