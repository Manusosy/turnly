import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { Link2, Copy, Check, Users, Lock, Globe } from "lucide-react";

interface InviteLinkGeneratorProps {
    chamaId: number;
    chamaName: string;
    currentMemberCount: number;
    maxMembers: number;
    isChairperson: boolean;
    isPublic?: boolean;
    onSettingsUpdated: () => void;
}

export function InviteLinkGenerator({
    chamaId,
    chamaName,
    currentMemberCount,
    maxMembers,
    isChairperson,
    isPublic = false,
    onSettingsUpdated
}: InviteLinkGeneratorProps) {
    const { toast } = useToast();
    const [copied, setCopied] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [publicChama, setPublicChama] = useState(isPublic);
    const [maxMembersLimit, setMaxMembersLimit] = useState(maxMembers);

    const inviteLink = `${window.location.origin}/join/${chamaId}`;
    const isFull = currentMemberCount >= maxMembers;

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(inviteLink);
            setCopied(true);
            toast({ title: "Copied!", description: "Invite link copied to clipboard" });
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            toast({ title: "Error", description: "Failed to copy link", variant: "destructive" });
        }
    };

    const handleTogglePublic = async (checked: boolean) => {
        if (!isChairperson) {
            toast({ title: "Access Denied", description: "Only the chairperson can change privacy settings.", variant: "destructive" });
            return;
        }

        setIsUpdating(true);
        try {
            // Update chama settings
            const { error } = await supabase
                .from("chama_settings")
                .upsert({
                    chama_id: chamaId,
                    is_public: checked,
                    updated_at: new Date().toISOString()
                }, {
                    onConflict: 'chama_id'
                });

            if (error) throw error;

            setPublicChama(checked);
            toast({
                title: "Success",
                description: `Chama is now ${checked ? 'public' : 'private'}`
            });
            onSettingsUpdated();
        } catch (error) {
            toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleUpdateMaxMembers = async () => {
        if (!isChairperson) {
            toast({ title: "Access Denied", description: "Only the chairperson can change member limits.", variant: "destructive" });
            return;
        }

        if (maxMembersLimit < currentMemberCount) {
            toast({
                title: "Invalid Limit",
                description: `Cannot set limit below current member count (${currentMemberCount})`,
                variant: "destructive"
            });
            return;
        }

        setIsUpdating(true);
        try {
            const { error } = await supabase
                .from("chamas")
                .update({ max_members: maxMembersLimit })
                .eq("id", chamaId);

            if (error) throw error;

            toast({ title: "Success", description: "Member limit updated successfully!" });
            onSettingsUpdated();
        } catch (error) {
            toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
        } finally {
            setIsUpdating(false);
        }
    };

    if (!isChairperson) {
        return null; // Only chairperson can manage invites
    }

    return (
        <Card className="border-2 border-primary/20">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Link2 className="h-5 w-5 text-primary" />
                    Invite Members
                </CardTitle>
                <CardDescription>
                    Share this link to invite members to {chamaName}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Member Count Status */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-slate-600" />
                        <span className="font-medium text-slate-700">Members</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-slate-900">
                            {currentMemberCount}/{maxMembers}
                        </span>
                        {isFull && (
                            <Badge variant="destructive">Full</Badge>
                        )}
                    </div>
                </div>

                {/* Invite Link */}
                <div className="space-y-2">
                    <Label>Invite Link</Label>
                    <div className="flex gap-2">
                        <Input
                            value={inviteLink}
                            readOnly
                            className="font-mono text-sm"
                        />
                        <Button
                            onClick={handleCopyLink}
                            variant="outline"
                            className="flex-shrink-0"
                        >
                            {copied ? (
                                <Check className="h-4 w-4 text-emerald-600" />
                            ) : (
                                <Copy className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                    {isFull && (
                        <p className="text-sm text-amber-600">
                            ⚠️ Chama is full. Increase member limit to allow more members.
                        </p>
                    )}
                </div>

                {/* Privacy Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            {publicChama ? (
                                <Globe className="h-4 w-4 text-emerald-600" />
                            ) : (
                                <Lock className="h-4 w-4 text-slate-600" />
                            )}
                            <Label htmlFor="public-toggle" className="cursor-pointer">
                                {publicChama ? 'Public Chama' : 'Private Chama'}
                            </Label>
                        </div>
                        <p className="text-sm text-slate-500">
                            {publicChama
                                ? 'Anyone with the link can join'
                                : 'Only invited members can join'}
                        </p>
                    </div>
                    <Switch
                        id="public-toggle"
                        checked={publicChama}
                        onCheckedChange={handleTogglePublic}
                        disabled={isUpdating}
                    />
                </div>

                {/* Max Members Setting */}
                <div className="space-y-3">
                    <Label>Maximum Members</Label>
                    <div className="flex gap-2">
                        <Input
                            type="number"
                            min={currentMemberCount}
                            max={100}
                            value={maxMembersLimit}
                            onChange={(e) => setMaxMembersLimit(parseInt(e.target.value) || maxMembers)}
                            className="w-32"
                        />
                        <Button
                            onClick={handleUpdateMaxMembers}
                            disabled={isUpdating || maxMembersLimit === maxMembers}
                            variant="outline"
                        >
                            Update Limit
                        </Button>
                    </div>
                    <p className="text-xs text-slate-500">
                        Current: {currentMemberCount} members. Minimum: {currentMemberCount}
                    </p>
                </div>

                {/* Info Box */}
                <div className="text-xs text-slate-500 bg-blue-50 border border-blue-200 p-3 rounded-lg">
                    <p className="font-semibold mb-1 text-blue-900">💡 Invitation Tips:</p>
                    <ul className="space-y-1 ml-4 list-disc text-blue-800">
                        <li>Share the link via WhatsApp, email, or SMS</li>
                        <li>Public chamas appear in the discover page</li>
                        <li>You can change privacy settings anytime</li>
                        <li>Increase member limit before the chama becomes full</li>
                    </ul>
                </div>
            </CardContent>
        </Card>
    );
}
