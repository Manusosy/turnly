import { ContentLayout } from "@/components/ContentLayout";

export default function CookiesPage() {
    return (
        <ContentLayout
            title="Cookie Policy"
            subtitle="How we use cookies to improve your experience"
        >
            <div className="prose prose-slate max-w-none">
                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">1. What are Cookies?</h2>
                    <p>
                        Cookies are small text files stored on your device when you visit our platform. They help us remember your authentication session and preferences to provide a seamless experience.
                    </p>
                </section>

                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Essential Cookies</h2>
                    <p>
                        These are required for the platform to function. They allow you to stay logged in while navigating different sections of your Chama dashboard. Without these, the platform would not be secure.
                    </p>
                    <table className="min-w-full text-sm mt-4 border-collapse border border-slate-200 rounded-xl overflow-hidden">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="p-4 text-left font-bold border-b border-slate-200">Cookie Name</th>
                                <th className="p-4 text-left font-bold border-b border-slate-200">Purpose</th>
                                <th className="p-4 text-left font-bold border-b border-slate-200">Duration</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="p-4 border-b border-slate-100">session_id</td>
                                <td className="p-4 border-b border-slate-100">Maintains login state</td>
                                <td className="p-4 border-b border-slate-100">30 days</td>
                            </tr>
                            <tr>
                                <td className="p-4 border-b border-slate-100">csrf_token</td>
                                <td className="p-4 border-b border-slate-100">Prevents form submission attacks</td>
                                <td className="p-4 border-b border-slate-100">Session</td>
                            </tr>
                        </tbody>
                    </table>
                </section>

                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">3. Analytics & Performance</h2>
                    <p>
                        We use anonymized analytics cookies to understand how users interact with our features. This helps us optimize the rotation animations and ensure the platform remains fast across various internet speeds.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">4. Managing Cookies</h2>
                    <p>
                        You can choose to disable cookies through your browser settings. However, please note that disabling essential cookies will prevent you from accessing the platform's core dashboard features.
                    </p>
                </section>
            </div>
        </ContentLayout>
    );
}
