import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { Users, Crown, Wallet } from "lucide-react";
import type { ChamaMember } from "@shared/schema";

interface MemberRoleManagerProps {
    chamaId: number;
    members: (ChamaMember & { user: { firstName: string; lastName: string; email: string } })[];
    currentUserId: string;
    isChairperson: boolean;
    onRoleUpdated: () => void;
}

export function MemberRoleManager({
    chamaId,
    members,
    currentUserId,
    isChairperson,
    onRoleUpdated
}: MemberRoleManagerProps) {
    const { toast } = useToast();
    const [isUpdating, setIsUpdating] = useState(false);

    const chairperson = members.find(m => m.role === 'chairperson');
    const treasurer = members.find(m => m.role === 'treasurer');
    const regularMembers = members.filter(m => m.role === 'member' && m.status === 'active');

    const handleAssignTreasurer = async (memberId: number) => {
        if (!isChairperson) {
            toast({ title: "Access Denied", description: "Only the chairperson can assign roles.", variant: "destructive" });
            return;
        }

        setIsUpdating(true);
        try {
            // Remove existing treasurer role if any
            if (treasurer) {
                await supabase
                    .from("chama_members")
                    .update({ role: 'member' })
                    .eq("id", treasurer.id);
            }

            // Assign new treasurer
            const { error } = await supabase
                .from("chama_members")
                .update({ role: 'treasurer' })
                .eq("id", memberId);

            if (error) throw error;

            // Log to audit trail
            await supabase
                .from("audit_log")
                .insert({
                    entity_type: 'member',
                    entity_id: memberId,
                    action: 'role_assigned',
                    actor_user_id: currentUserId,
                    actor_type: 'user',
                    old_state: { role: treasurer ? 'treasurer' : 'member' },
                    new_state: { role: 'treasurer' },
                    metadata: { chama_id: chamaId }
                });

            toast({ title: "Success", description: "Treasurer role assigned successfully!" });
            onRoleUpdated();
        } catch (error) {
            toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleRemoveTreasurer = async () => {
        if (!isChairperson || !treasurer) return;

        setIsUpdating(true);
        try {
            const { error } = await supabase
                .from("chama_members")
                .update({ role: 'member' })
                .eq("id", treasurer.id);

            if (error) throw error;

            // Log to audit trail
            await supabase
                .from("audit_log")
                .insert({
                    entity_type: 'member',
                    entity_id: treasurer.id,
                    action: 'role_removed',
                    actor_user_id: currentUserId,
                    actor_type: 'user',
                    old_state: { role: 'treasurer' },
                    new_state: { role: 'member' },
                    metadata: { chama_id: chamaId }
                });

            toast({ title: "Success", description: "Treasurer role removed." });
            onRoleUpdated();
        } catch (error) {
            toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
        } finally {
            setIsUpdating(false);
        }
    };

    if (!isChairperson) {
        return null; // Only chairperson can manage roles
    }

    return (
        <Card className="border-2 border-primary/20">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Role Management
                </CardTitle>
                <CardDescription>
                    Assign a treasurer to help manage finances
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Chairperson Display */}
                <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center">
                            <Crown className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="font-semibold text-slate-900">
                                {chairperson?.user.firstName} {chairperson?.user.lastName}
                            </p>
                            <p className="text-sm text-slate-500">{chairperson?.user.email}</p>
                        </div>
                    </div>
                    <Badge className="bg-primary">Chairperson</Badge>
                </div>

                {/* Treasurer Assignment */}
                <div className="space-y-3">
                    <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                        <Wallet className="h-4 w-4" />
                        Treasurer
                    </label>

                    {treasurer ? (
                        <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                    <Wallet className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">
                                        {treasurer.user.firstName} {treasurer.user.lastName}
                                    </p>
                                    <p className="text-sm text-slate-500">{treasurer.user.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-300">
                                    Treasurer
                                </Badge>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleRemoveTreasurer}
                                    disabled={isUpdating}
                                >
                                    Remove
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <Select onValueChange={(value) => handleAssignTreasurer(parseInt(value))} disabled={isUpdating}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a member to assign as treasurer" />
                            </SelectTrigger>
                            <SelectContent>
                                {regularMembers.length === 0 ? (
                                    <div className="p-4 text-center text-sm text-slate-500">
                                        No active members available
                                    </div>
                                ) : (
                                    regularMembers.map((member) => (
                                        <SelectItem key={member.id} value={member.id.toString()}>
                                            {member.user.firstName} {member.user.lastName} ({member.user.email})
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    )}
                </div>

                <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg">
                    <p className="font-semibold mb-1">Role Permissions:</p>
                    <ul className="space-y-1 ml-4 list-disc">
                        <li><strong>Chairperson:</strong> Full control, can assign treasurer, manage members</li>
                        <li><strong>Treasurer:</strong> View all contributions, generate reports, send reminders</li>
                        <li><strong>Member:</strong> Contribute, view own history, see payout order</li>
                    </ul>
                </div>
            </CardContent>
        </Card>
    );
}
