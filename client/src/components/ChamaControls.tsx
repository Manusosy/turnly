import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useActivateChama, usePauseChama, useResumeChama, useFreezeChama, useUnfreezeChama } from "@/hooks/use-admin";
import { useToast } from "@/hooks/use-toast";
import { Play, Pause, Lock, Unlock, AlertTriangle } from "lucide-react";
import { useState } from "react";

interface ChamaControlsProps {
    chamaId: number;
    chamaName: string;
    currentStatus: string;
    isAdmin: boolean;
    userId: string;
}

export function ChamaControls({ chamaId, chamaName, currentStatus, isAdmin, userId }: ChamaControlsProps) {
    const { toast } = useToast();
    const [pauseReason, setPauseReason] = useState("");
    const [freezeReason, setFreezeReason] = useState("");
    const [isPauseDialogOpen, setIsPauseDialogOpen] = useState(false);
    const [isFreezeDialogOpen, setIsFreezeDialogOpen] = useState(false);

    const activateChama = useActivateChama();
    const pauseChama = usePauseChama();
    const resumeChama = useResumeChama();
    const freezeChama = useFreezeChama();
    const unfreezeChama = useUnfreezeChama();

    const handleActivate = async () => {
        try {
            await activateChama.mutateAsync({ chamaId, userId });
            toast({ title: "Success", description: `${chamaName} has been activated!` });
        } catch (error) {
            toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
        }
    };

    const handlePause = async () => {
        if (!pauseReason.trim()) {
            toast({ title: "Error", description: "Please provide a reason for pausing", variant: "destructive" });
            return;
        }

        try {
            await pauseChama.mutateAsync({ chamaId, userId, reason: pauseReason });
            toast({ title: "Success", description: `${chamaName} has been paused` });
            setIsPauseDialogOpen(false);
            setPauseReason("");
        } catch (error) {
            toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
        }
    };

    const handleResume = async () => {
        try {
            await resumeChama.mutateAsync({ chamaId, userId });
            toast({ title: "Success", description: `${chamaName} has been resumed` });
        } catch (error) {
            toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
        }
    };

    const handleFreeze = async () => {
        if (!freezeReason.trim()) {
            toast({ title: "Error", description: "Please provide a reason for freezing", variant: "destructive" });
            return;
        }

        try {
            await freezeChama.mutateAsync({ chamaId, userId, reason: freezeReason });
            toast({ title: "Success", description: `${chamaName} has been frozen`, variant: "destructive" });
            setIsFreezeDialogOpen(false);
            setFreezeReason("");
        } catch (error) {
            toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
        }
    };

    const handleUnfreeze = async () => {
        if (!isAdmin) {
            toast({ title: "Error", description: "Only platform admins can unfreeze chamas", variant: "destructive" });
            return;
        }

        try {
            await unfreezeChama.mutateAsync({ chamaId, userId });
            toast({ title: "Success", description: `${chamaName} has been unfrozen` });
        } catch (error) {
            toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
        }
    };

    return (
        <Card className="border-l-4 border-l-primary">
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span>Chama Controls</span>
                    <Badge variant={currentStatus === 'active' ? 'default' : 'secondary'} className="capitalize">
                        {currentStatus}
                    </Badge>
                </CardTitle>
                <CardDescription>Manage chama lifecycle and operations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                {currentStatus === 'draft' && (
                    <Button
                        onClick={handleActivate}
                        disabled={activateChama.isPending}
                        className="w-full"
                    >
                        <Play className="mr-2 h-4 w-4" />
                        Activate Chama
                    </Button>
                )}

                {currentStatus === 'active' && (
                    <>
                        <Dialog open={isPauseDialogOpen} onOpenChange={setIsPauseDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="w-full">
                                    <Pause className="mr-2 h-4 w-4" />
                                    Pause Chama
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Pause Chama</DialogTitle>
                                    <DialogDescription>
                                        Pausing will halt all contributions and payouts. Provide a reason for transparency.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="pause-reason">Reason</Label>
                                        <Textarea
                                            id="pause-reason"
                                            placeholder="e.g., Majority vote requested pause for review"
                                            value={pauseReason}
                                            onChange={(e) => setPauseReason(e.target.value)}
                                        />
                                    </div>
                                    <Button
                                        onClick={handlePause}
                                        disabled={pauseChama.isPending}
                                        className="w-full"
                                    >
                                        Confirm Pause
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>

                        {isAdmin && (
                            <Dialog open={isFreezeDialogOpen} onOpenChange={setIsFreezeDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="destructive" className="w-full">
                                        <Lock className="mr-2 h-4 w-4" />
                                        Freeze Chama (Admin)
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle className="flex items-center gap-2 text-destructive">
                                            <AlertTriangle className="h-5 w-5" />
                                            Emergency Freeze
                                        </DialogTitle>
                                        <DialogDescription>
                                            This is an emergency action for risk/compliance issues. All operations will be halted.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4 py-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="freeze-reason">Reason (Required)</Label>
                                            <Textarea
                                                id="freeze-reason"
                                                placeholder="e.g., Suspected fraudulent activity detected"
                                                value={freezeReason}
                                                onChange={(e) => setFreezeReason(e.target.value)}
                                            />
                                        </div>
                                        <Button
                                            onClick={handleFreeze}
                                            disabled={freezeChama.isPending}
                                            variant="destructive"
                                            className="w-full"
                                        >
                                            Confirm Freeze
                                        </Button>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        )}
                    </>
                )}

                {currentStatus === 'paused' && (
                    <Button
                        onClick={handleResume}
                        disabled={resumeChama.isPending}
                        className="w-full"
                    >
                        <Play className="mr-2 h-4 w-4" />
                        Resume Chama
                    </Button>
                )}

                {currentStatus === 'frozen' && isAdmin && (
                    <Button
                        onClick={handleUnfreeze}
                        disabled={unfreezeChama.isPending}
                        className="w-full"
                        variant="outline"
                    >
                        <Unlock className="mr-2 h-4 w-4" />
                        Unfreeze Chama (Admin Only)
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}
