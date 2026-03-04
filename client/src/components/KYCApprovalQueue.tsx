import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePendingKYC, useApproveKYC, useRejectKYC, KYCData } from "@/hooks/use-kyc";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, ShieldCheck, XCircle } from "lucide-react";
import { format } from "date-fns";

interface KYCApprovalQueueProps {
    isAdmin: boolean;
    userId: string;
}

export function KYCApprovalQueue({ isAdmin, userId }: KYCApprovalQueueProps) {
    const { data: pendingKYC, isLoading } = usePendingKYC();
    const approveKYC = useApproveKYC();
    const rejectKYC = useRejectKYC();
    const { toast } = useToast();

    const handleApprove = async (applicantId: string, name: string) => {
        try {
            await approveKYC.mutateAsync({ userId: applicantId, adminId: userId });
            toast({
                title: "KYC Approved",
                description: `${name} has been verified as a Tier 2 leader.`
            });
        } catch (error) {
            toast({
                title: "Error",
                description: (error as Error).message,
                variant: "destructive"
            });
        }
    };

    const handleReject = async (applicantId: string, name: string) => {
        try {
            await rejectKYC.mutateAsync({ userId: applicantId });
            toast({
                title: "KYC Rejected",
                description: `${name}'s application has been returned.`
            });
        } catch (error) {
            toast({
                title: "Error",
                description: (error as Error).message,
                variant: "destructive"
            });
        }
    };

    if (!isAdmin) {
        return null;
    }

    if (isLoading) {
        return (
            <Card>
                <CardContent className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-t-4 border-t-amber-500 mb-8">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-amber-600" />
                    KYC Approval Queue
                </CardTitle>
                <CardDescription>
                    Review and approve leadership verification requests (Tier 2).
                </CardDescription>
            </CardHeader>
            <CardContent>
                {!pendingKYC || pendingKYC.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground bg-slate-50 rounded-lg border border-dashed display-flex flex-col items-center">
                        <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No pending KYC requests</p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>ID Number</TableHead>
                                <TableHead>KRA PIN</TableHead>
                                <TableHead>Details</TableHead>
                                <TableHead>Submitted</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pendingKYC.map((profile: any) => (
                                <TableRow key={profile.id}>
                                    <TableCell>
                                        <div className="font-semibold">{profile.full_name}</div>
                                        <div className="text-xs text-muted-foreground">{profile.phone_number}</div>
                                    </TableCell>
                                    <TableCell>{profile.id_number}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="font-mono">{profile.kra_pin}</Badge>
                                    </TableCell>
                                    <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                                        <span title={profile.address}>{profile.address}</span>
                                        {profile.signature_url && <div className="text-[10px] text-emerald-600 flex items-center gap-1 mt-1"><CheckCircle2 size={10} /> Signed</div>}
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {/* Assuming updated_at is roughly submission time */}
                                        {profile.updated_at ? format(new Date(profile.updated_at), 'MMM d, HH:mm') : 'N/A'}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                onClick={() => handleReject(profile.user_id, profile.full_name)}
                                                disabled={approveKYC.isPending || rejectKYC.isPending}
                                            >
                                                {rejectKYC.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Reject"}
                                            </Button>
                                            <Button
                                                size="sm"
                                                className="bg-emerald-600 hover:bg-emerald-700"
                                                onClick={() => handleApprove(profile.user_id, profile.full_name)}
                                                disabled={approveKYC.isPending || rejectKYC.isPending}
                                            >
                                                {approveKYC.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Approve"}
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}
