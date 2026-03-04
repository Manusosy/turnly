import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Users, ArrowRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function PublicNavigation() {
    const [location] = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    const navLinks = [
        { href: "/how-it-works", label: "How It Works" },
        { href: "/#features", label: "Features" },
        { href: "/#about", label: "About" },
    ];

    const isLanding = location === "/";

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
            <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 md:h-20">
                    {/* Logo - Left */}
                    <Link href="/">
                        <div className="flex items-center gap-2 cursor-pointer group">
                            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Users className="h-6 w-6 text-white" />
                            </div>
                            <span className="text-2xl font-display font-bold text-slate-900">Turnly</span>
                        </div>
                    </Link>

                    {/* Center Navigation - Hidden on mobile */}
                    <div className="hidden md:flex items-center gap-8">
                        {navLinks.map((link) => (
                            <Link key={link.href} href={link.href}>
                                <a className="text-slate-600 hover:text-primary font-medium transition-colors cursor-pointer">
                                    {link.label}
                                </a>
                            </Link>
                        ))}
                    </div>

                    {/* Right Side Buttons */}
                    <div className="hidden md:flex items-center gap-3">
                        <Link href="/auth">
                            <Button variant="ghost">
                                Sign In
                            </Button>
                        </Link>
                        <Link href="/auth">
                            <Button className="shadow-lg shadow-primary/20 hover:shadow-primary/30">
                                Get Started
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <div className="md:hidden">
                        <Sheet open={isOpen} onOpenChange={setIsOpen}>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <Menu className="h-6 w-6" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                                <div className="flex flex-col gap-8 mt-8">
                                    <div className="flex flex-col gap-4">
                                        {navLinks.map((link) => (
                                            <Link key={link.href} href={link.href} onClick={() => setIsOpen(false)}>
                                                <a className="text-lg font-medium text-slate-900 hover:text-primary transition-colors">
                                                    {link.label}
                                                </a>
                                            </Link>
                                        ))}
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <Link href="/auth" onClick={() => setIsOpen(false)}>
                                            <Button variant="outline" className="w-full justify-start h-12 text-lg">
                                                Sign In
                                            </Button>
                                        </Link>
                                        <Link href="/auth" onClick={() => setIsOpen(false)}>
                                            <Button className="w-full justify-start h-12 text-lg">
                                                Get Started
                                                <ArrowRight className="ml-2 h-4 w-4" />
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </div>
        </nav>
    );
}
