import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { PublicNavigation } from "@/components/PublicNavigation";
import { ArrowRight, ShieldCheck, Users, TrendingUp, Smartphone, Heart, Zap, CheckCircle } from "lucide-react";
import { Footer } from "@/components/Footer";
import { motion } from "framer-motion";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/10">
      {/* Navigation */}
      <PublicNavigation />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-16 md:pt-24 pb-20 md:pb-32 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-slate-100 rounded-full blur-3xl opacity-50" />
          </div>

          <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6 md:space-y-8">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-display font-bold tracking-tight text-slate-900 leading-[1.1] px-4"
            >
              Save Together, <br className="hidden sm:block" />
              <span className="text-primary">Grow Together</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg sm:text-xl md:text-2xl text-slate-600 max-w-3xl mx-auto leading-relaxed px-4"
            >
              Your trusted digital platform for Chama and Merry-Go-Round groups. Transparent contributions, automated payouts, and peace of mind for your community.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 md:pt-8 px-4"
            >
              <Link href="/auth">
                <Button size="lg" className="w-full sm:w-auto h-14 md:h-16 px-8 md:px-10 text-lg md:text-xl rounded-full shadow-2xl shadow-primary/30 hover:shadow-primary/40 hover:-translate-y-1 transition-all font-bold">
                  Start Your Chama <ArrowRight className="ml-2 h-5 w-5 md:h-6 md:w-6" />
                </Button>
              </Link>
              <Link href="/how-it-works">
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 md:h-16 px-8 md:px-10 text-lg md:text-xl rounded-full border-2 font-bold">
                  How It Works
                </Button>
              </Link>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-6 md:gap-8 pt-8 md:pt-12 text-sm text-slate-500"
            >
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-500" />
                <span>Secure & Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-500" />
                <span>M-Pesa Ready</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-500" />
                <span>100% Transparent</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-16 md:py-32 bg-slate-50">
          <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 md:mb-16">
              <h2 className="text-3xl md:text-5xl font-display font-bold text-slate-900 mb-4">
                Everything Your Group Needs
              </h2>
              <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
                Simple, transparent tools to manage your savings circle with confidence
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-12">
              <div className="space-y-4 p-6 md:p-8 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl transition-shadow">
                <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <ShieldCheck size={28} />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">Secure & Verified</h3>
                <p className="text-slate-600 leading-relaxed">
                  Member verification and secure transactions give everyone peace of mind. Every contribution is tracked and protected.
                </p>
              </div>

              <div className="space-y-4 p-6 md:p-8 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl transition-shadow">
                <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <TrendingUp size={28} />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">Fair Payout Rotation</h3>
                <p className="text-slate-600 leading-relaxed">
                  Automated payout scheduling ensures everyone knows exactly when they'll receive their turn. No confusion, no disputes.
                </p>
              </div>

              <div className="space-y-4 p-6 md:p-8 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl transition-shadow">
                <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center">
                  <Users size={28} />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">Easy Group Management</h3>
                <p className="text-slate-600 leading-relaxed">
                  Invite members, track contributions, and manage your group all in one place. Simple tools for chairpersons and treasurers.
                </p>
              </div>

              <div className="space-y-4 p-6 md:p-8 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl transition-shadow">
                <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Smartphone size={28} />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">M-Pesa Integration</h3>
                <p className="text-slate-600 leading-relaxed">
                  Contribute and receive payouts directly through M-Pesa. Fast, convenient, and familiar to everyone.
                </p>
              </div>

              <div className="space-y-4 p-6 md:p-8 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl transition-shadow">
                <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Heart size={28} />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">Built for Community</h3>
                <p className="text-slate-600 leading-relaxed">
                  Whether saving for emergencies, education, or supporting each other, Turnly adapts to your group's unique goals.
                </p>
              </div>

              <div className="space-y-4 p-6 md:p-8 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl transition-shadow">
                <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                  <Zap size={28} />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">Instant Receipts</h3>
                <p className="text-slate-600 leading-relaxed">
                  Get a professional receipt for every contribution showing your payout position and expected date. Keep records easily.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* About/Community Section with Background Image */}
        <section id="about" className="relative py-16 md:py-32 overflow-hidden">
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1920&q=80"
              alt="Community gathering"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-slate-900/80" />
          </div>

          <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6 text-white">
                <h2 className="text-3xl md:text-5xl font-display font-bold">
                  Honoring Tradition, Embracing Technology
                </h2>
                <p className="text-lg md:text-xl text-slate-200 leading-relaxed">
                  For generations, Chamas and Merry-Go-Rounds have been the backbone of community support in Kenya and across Africa. Turnly brings this trusted tradition into the digital age.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-lg bg-primary/20 text-primary-foreground flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-1">Complete Transparency</h4>
                      <p className="text-slate-300">
                        Every member can see all contributions and payouts. No hidden fees, no surprises.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-lg bg-primary/20 text-primary-foreground flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-1">Automated Reminders</h4>
                      <p className="text-slate-300">
                        Never miss a contribution deadline with automatic SMS and email reminders.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-lg bg-primary/20 text-primary-foreground flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-1">Your Group, Your Rules</h4>
                      <p className="text-slate-300">
                        Set your own contribution amounts, frequencies, and payout methods. Turnly adapts to you.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="aspect-square rounded-3xl bg-white/10 backdrop-blur-sm p-8 flex items-center justify-center border border-white/20">
                  <div className="text-center space-y-4">
                    <div className="text-6xl md:text-8xl font-bold text-white">100%</div>
                    <p className="text-xl md:text-2xl font-semibold text-white">Transparent</p>
                    <p className="text-slate-200">Every transaction tracked and visible to all members</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section with Background Image */}
        <section className="relative py-16 md:py-24 overflow-hidden">
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1920&q=80"
              alt="Team collaboration"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-primary/90" />
          </div>

          <div className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6 md:space-y-8 text-white">
            <h2 className="text-3xl md:text-5xl font-display font-bold">
              Ready to Start Your Chama?
            </h2>
            <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
              Join communities across Kenya already using Turnly to manage their savings groups with trust and transparency.
            </p>
            <Link href="/auth">
              <Button size="lg" variant="secondary" className="h-14 md:h-16 px-8 md:px-12 text-lg md:text-xl rounded-full font-bold shadow-2xl hover:scale-105 transition-transform">
                Get Started Free <ArrowRight className="ml-2 h-5 w-5 md:h-6 md:w-6" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
