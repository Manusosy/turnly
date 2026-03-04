import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePendingPayouts, useExecutePayout } from "@/hooks/use-admin";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, DollarSign } from "lucide-react";
import { format } from "date-fns";

interface PayoutApprovalQueueProps {
    isAdmin: boolean;
    userId: string;
}

export function PayoutApprovalQueue({ isAdmin, userId }: PayoutApprovalQueueProps) {
    const { data: pendingPayouts, isLoading } = usePendingPayouts();
    const executePayout = useExecutePayout();
    const { toast } = useToast();

    const handleApprove = async (payoutId: number) => {
        try {
            await executePayout.mutateAsync({ payoutId, adminUserId: userId });
            toast({
                title: "Payout Approved",
                description: "Payment has been processed successfully"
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
        <Card className="border-t-4 border-t-primary">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    Payout Approval Queue
                </CardTitle>
                <CardDescription>
                    Review and approve pending payouts. All payouts require admin approval for MVP safety.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {!pendingPayouts || pendingPayouts.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                        <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-20" />
                        <p>No pending payouts</p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Chama</TableHead>
                                <TableHead>Recipient</TableHead>
                                <TableHead>Cycle</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Due Date</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pendingPayouts.map((payout: any) => (
                                <TableRow key={payout.id}>
                                    <TableCell className="font-semibold">{payout.chama?.name}</TableCell>
                                    <TableCell>
                                        {payout.member?.user?.first_name} {payout.member?.user?.last_name}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">Cycle {payout.cycle_number}</Badge>
                                    </TableCell>
                                    <TableCell className="font-bold text-emerald-600">
                                        KES {payout.amount.toLocaleString()}
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {payout.due_date ? format(new Date(payout.due_date), 'MMM d, yyyy') : 'N/A'}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            size="sm"
                                            onClick={() => handleApprove(payout.id)}
                                            disabled={executePayout.isPending}
                                        >
                                            {executePayout.isPending ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                'Approve'
                                            )}
                                        </Button>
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
