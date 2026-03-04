import { Link } from "wouter";

export function Footer() {
    return (
        <footer className="bg-white text-slate-600 py-16 border-t border-slate-100">
            <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-12">
                    {/* Brand */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">
                                T
                            </div>
                            <span className="font-display font-bold text-xl tracking-tight text-slate-900">Turnly</span>
                        </div>
                        <p className="text-sm leading-relaxed max-w-xs">
                            Digitizing traditional savings circles for a modern, transparent Africa. Secure, automated, and community-driven.
                        </p>
                    </div>

                    {/* Navigation */}
                    <div>
                        <h4 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-wider">Navigation</h4>
                        <ul className="space-y-3 text-sm">
                            <li><Link href="/" className="hover:text-primary transition-colors">Dashboard</Link></li>
                            <li><Link href="/how-it-works" className="hover:text-primary transition-colors">How it works</Link></li>
                            <li><Link href="/security" className="hover:text-primary transition-colors">Security Overview</Link></li>
                            <li><Link href="/compliance" className="hover:text-primary transition-colors">Compliance</Link></li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h4 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-wider">Resources</h4>
                        <ul className="space-y-3 text-sm">
                            <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
                            <li><Link href="/dpa" className="hover:text-primary transition-colors">Data Processing Addendum</Link></li>
                            <li><Link href="/cookies" className="hover:text-primary transition-colors">Cookie Policy</Link></li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-wider">Support</h4>
                        <ul className="space-y-3 text-sm">
                            <li><a href="mailto:support@turnly.africa" className="hover:text-primary transition-colors">support@turnly.africa</a></li>
                            <li className="text-slate-400">Nairobi, Kenya</li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex flex-col md:flex-row items-center gap-4 text-sm text-slate-500">
                        <p>&copy; {new Date().getFullYear()} Turnly Chama. All rights reserved.</p>
                        <span className="hidden md:inline h-4 w-px bg-slate-200" />
                        <div className="flex items-center gap-2">
                            <span className="text-xs uppercase tracking-widest font-semibold text-slate-400">A product of</span>
                            <span className="font-bold text-slate-900">Upeo Africa Technologies</span>
                        </div>
                    </div>

                    <div className="flex gap-6 items-center">
                        <a href="#" className="text-slate-400 hover:text-primary transition-colors">
                            <span className="sr-only">Twitter</span>
                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477 4.072 4.072 0 01-1.859-.513v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
                        </a>
                        <a href="#" className="text-slate-400 hover:text-primary transition-colors">
                            <span className="sr-only">LinkedIn</span>
                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
