import { motion, AnimatePresence } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Crown, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { ChamaMember, User } from "@shared/schema";

interface MemberWithUser extends ChamaMember {
    user: User;
}

interface RotationBoardProps {
    members: MemberWithUser[];
    currentCycle: number;
    rotationMethod: string;
}

export function RotationBoard({ members, currentCycle, rotationMethod }: RotationBoardProps) {
    // Sort members by payout order
    const sortedMembers = [...members].sort((a, b) => (a.payoutOrder || 0) - (b.payoutOrder || 0));

    // Calculate who is currently "eating"
    // Cycle starts at 1. Index is (cycle - 1) % length
    const currentIndex = (currentCycle - 1) % (sortedMembers.length || 1);
    const currentMember = sortedMembers[currentIndex];

    return (
        <div className="space-y-12 py-8">
            {/* Current Payout Winner - High Impact Visual */}
            <AnimatePresence mode="wait">
                {currentMember && (
                    <motion.div
                        key={currentMember.id}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 1.1, y: -20 }}
                        className="relative"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/5 to-primary/20 blur-3xl rounded-full opacity-50" />

                        <Card className="relative z-10 overflow-hidden border-2 border-primary/20 shadow-2xl bg-white/80 backdrop-blur-sm">
                            <CardContent className="p-8">
                                <div className="flex flex-col md:flex-row items-center gap-8">
                                    <div className="relative">
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                            className="absolute inset-0 rounded-full border-2 border-dashed border-primary/30"
                                        />
                                        <div className="relative p-2">
                                            <Avatar className="h-32 w-32 border-4 border-white shadow-xl">
                                                <AvatarImage src={currentMember.user.profileImageUrl || undefined} />
                                                <AvatarFallback className="text-3xl font-bold bg-primary text-primary-foreground">
                                                    {currentMember.user.firstName?.[0]}{currentMember.user.lastName?.[0]}
                                                </AvatarFallback>
                                            </Avatar>
                                            <motion.div
                                                animate={{ y: [0, -5, 0] }}
                                                transition={{ repeat: Infinity, duration: 2 }}
                                                className="absolute -top-4 -right-2 bg-amber-400 text-amber-900 h-10 w-10 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
                                            >
                                                <Crown size={20} />
                                            </motion.div>
                                        </div>
                                    </div>

                                    <div className="text-center md:text-left space-y-2">
                                        <div className="flex items-center justify-center md:justify-start gap-2">
                                            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none px-3">
                                                <Sparkles size={14} className="mr-1" /> Currently Receiving
                                            </Badge>
                                            <span className="text-slate-400 text-sm">Cycle #{currentCycle}</span>
                                        </div>
                                        <h2 className="text-4xl font-display font-bold text-slate-900">
                                            {currentMember.user.firstName} {currentMember.user.lastName}
                                        </h2>
                                        <p className="text-slate-500 text-lg">
                                            Payout for this rotation: <span className="text-primary font-bold">KES {(10000).toLocaleString()}</span>
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Rotation Visualization */}
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-xl font-display font-semibold text-slate-900">Next in Rotation</h3>
                    <p className="text-sm text-slate-400">Showing payouts for the next few cycles</p>
                </div>

                <div className="flex gap-4 overflow-x-auto pb-4 px-2 no-scrollbar">
                    {sortedMembers.map((member, idx) => {
                        const isCurrent = idx === currentIndex;
                        const isPast = (currentCycle - 1) % sortedMembers.length > idx;

                        return (
                            <motion.div
                                key={member.id}
                                whileHover={{ y: -5 }}
                                className={`flex-shrink-0 w-48 rounded-2xl p-4 transition-all border-2 ${isCurrent
                                    ? "bg-primary text-primary-foreground shadow-xl border-primary scale-105 z-10"
                                    : isPast
                                        ? "bg-slate-50 text-slate-400 border-slate-100 opacity-60"
                                        : "bg-white text-slate-600 border-slate-200 hover:border-primary/30"
                                    }`}
                            >
                                <div className="flex flex-col items-center text-center gap-3">
                                    <div className="relative">
                                        <Avatar className={`h-16 w-16 border-2 ${isCurrent ? "border-primary-foreground/50" : "border-white"}`}>
                                            <AvatarFallback className={isCurrent ? "bg-white/20" : "bg-slate-100"}>
                                                {member.user.firstName?.[0]}{member.user.lastName?.[0]}
                                            </AvatarFallback>
                                        </Avatar>
                                        {isCurrent && (
                                            <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-white flex items-center justify-center shadow-sm">
                                                <CheckCircle2 size={14} className="text-primary" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm truncate w-full">{member.user.firstName}</p>
                                        <p className={`text-[10px] uppercase font-bold tracking-tighter ${isCurrent ? "text-primary-foreground/70" : "text-slate-400"}`}>
                                            {isCurrent ? "Current Cycle" : `Next: Cycle ${idx + 1}`}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}

                    <div className="flex-shrink-0 w-8 flex items-center justify-center opacity-20">
                        <ArrowRight size={24} />
                    </div>
                </div>
            </div>
        </div>
    );
}
