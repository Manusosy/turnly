import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/Navigation";
import { PublicNavigation } from "@/components/PublicNavigation";
import { useAuth } from "@/hooks/use-auth";

interface ContentLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export function ContentLayout({ children, title, subtitle }: ContentLayoutProps) {
    const { user } = useAuth();

    return (
        <div className="min-h-screen flex flex-col bg-background">
            {user ? (
                <Navigation />
            ) : (
                <PublicNavigation />
            )}

            <main className="flex-1">
                <section className="py-16 bg-slate-50 border-b">
                    <div className="container max-w-4xl mx-auto px-4">
                        <h1 className="text-4xl font-display font-bold tracking-tight text-slate-900 mb-4">{title}</h1>
                        {subtitle && <p className="text-xl text-slate-600">{subtitle}</p>}
                    </div>
                </section>

                <section className="py-16">
                    <div className="container max-w-4xl mx-auto px-4 prose prose-slate max-w-none">
                        {children}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
