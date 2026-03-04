import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ContributionReceipt } from "./ContributionReceipt";
import type { Contribution, ChamaMember, Chama } from "@shared/schema";

interface ContributionReceiptDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    contribution: Contribution & {
        chama: Chama;
        member: ChamaMember & {
            user: {
                firstName: string;
                lastName: string;
                email: string;
            };
        };
    };
}

export function ContributionReceiptDialog({
    open,
    onOpenChange,
    contribution
}: ContributionReceiptDialogProps) {

    const handleDownload = () => {
        // Generate receipt number
        const receiptNumber = `TR-${contribution.chama.id}-${contribution.id}-${Date.now().toString().slice(-6)}`;

        // Prepare receipt data
        const receiptData = {
            contribution,
            member: {
                ...contribution.member,
                profile: {
                    full_name: `${contribution.member.user.firstName} ${contribution.member.user.lastName}`,
                    phone_number: contribution.member.user.email, // Using email as fallback
                    user_id: '', // Not needed for receipt
                    id: 0,
                    id_number: null,
                    kra_pin: null,
                    date_of_birth: null,
                    address: null,
                    avatar_url: null,
                    signature_url: null,
                    trust_level: 1,
                    is_verified: false,
                    kyc_tier: 1,
                    kyc_approved_by: null,
                    kyc_approved_at: null,
                }
            },
            chama: contribution.chama,
            receiptNumber
        };

        // Import and use PDF generator
        import('@/lib/pdf-generator').then(({ PDFReceiptGenerator }) => {
            PDFReceiptGenerator.downloadReceipt(receiptData);
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
                <DialogHeader className="sr-only">
                    <DialogTitle>Contribution Receipt</DialogTitle>
                </DialogHeader>
                <ContributionReceipt
                    contribution={contribution}
                    onDownload={handleDownload}
                />
            </DialogContent>
        </Dialog>
    );
}
