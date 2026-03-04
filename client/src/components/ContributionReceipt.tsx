import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Download, CheckCircle2, Calendar, DollarSign, Hash, Users } from "lucide-react";
import { format } from "date-fns";
import type { Contribution, ChamaMember, Chama } from "@shared/schema";

interface ContributionReceiptProps {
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
    onDownload?: () => void;
}

export function ContributionReceipt({ contribution, onDownload }: ContributionReceiptProps) {
    const { chama, member } = contribution;
    const receiptNumber = `TR-${format(new Date(contribution.paidAt || new Date()), 'yyyyMMdd')}-${contribution.id.toString().padStart(6, '0')}`;

    // Calculate expected payout date
    const getExpectedPayoutDate = () => {
        if (!chama.startDate || !member.payoutOrder) return null;

        const startDate = new Date(chama.startDate);
        const cyclesUntilPayout = member.payoutOrder;

        let expectedDate = new Date(startDate);

        switch (chama.frequency) {
            case 'daily':
                expectedDate.setDate(startDate.getDate() + cyclesUntilPayout);
                break;
            case 'weekly':
                expectedDate.setDate(startDate.getDate() + (cyclesUntilPayout * 7));
                break;
            case 'monthly':
                expectedDate.setMonth(startDate.getMonth() + cyclesUntilPayout);
                break;
        }

        return expectedDate;
    };

    const expectedPayoutDate = getExpectedPayoutDate();
    const expectedPayoutAmount = chama.amount * chama.maxMembers;

    return (
        <>
            <style>
                {`
                    @media print {
                        body * {
                            visibility: hidden;
                        }
                        #receipt-card, #receipt-card * {
                            visibility: visible;
                        }
                        #receipt-card {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100%;
                            border: none;
                            box-shadow: none;
                        }
                        @page {
                            size: auto;
                            margin: 0mm;
                        }
                    }
                `}
            </style>
            <Card id="receipt-card" className="max-w-md mx-auto bg-white shadow-2xl border-2 border-slate-200 overflow-hidden print:shadow-none print:border-none">
                <CardContent className="p-0">
                    {/* Header */}
                    <div className="bg-primary text-primary-foreground p-6 text-center print:bg-primary print:text-primary-foreground print:p-4">
                        <h2 className="text-2xl font-bold tracking-tight">TURNLY CHAMA SYSTEM</h2>
                        <p className="text-sm opacity-90 mt-1">Powered by Upeo Africa Technologies</p>
                    </div>

                    {/* Receipt Number & Date */}
                    <div className="bg-slate-50 px-6 py-3 border-b-2 border-dashed border-slate-300 print:bg-slate-50">
                        <div className="flex justify-between items-center text-sm">
                            <div>
                                <span className="text-slate-500">Receipt #:</span>
                                <span className="ml-2 font-mono font-bold text-slate-900">{receiptNumber}</span>
                            </div>
                            <div>
                                <span className="text-slate-500">Date:</span>
                                <span className="ml-2 font-semibold text-slate-900">
                                    {format(new Date(contribution.paidAt || new Date()), 'dd/MM/yyyy HH:mm')}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Chama & Member Info */}
                    <div className="px-6 py-4 space-y-2 border-b-2 border-dashed border-slate-300">
                        <div className="flex justify-between">
                            <span className="text-slate-600 font-medium">CHAMA:</span>
                            <span className="font-bold text-right text-slate-900">{chama.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-600 font-medium">Member:</span>
                            <span className="font-semibold text-right text-slate-900">
                                {member.user.firstName} {member.user.lastName}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-600 font-medium">Email:</span>
                            <span className="text-sm text-right text-slate-900">{member.user.email}</span>
                        </div>
                    </div>

                    {/* Contribution Details */}
                    <div className="px-6 py-4 border-b-2 border-dashed border-slate-300">
                        <h3 className="font-bold text-lg mb-3 text-center text-slate-900">CONTRIBUTION DETAILS</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-slate-600">
                                    <Hash className="h-4 w-4" />
                                    <span>Cycle Number:</span>
                                </div>
                                <Badge variant="outline" className="font-bold text-base text-slate-900 border-slate-400">
                                    {contribution.cycleNumber}
                                </Badge>
                            </div>
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-slate-600">
                                    <DollarSign className="h-4 w-4" />
                                    <span>Amount:</span>
                                </div>
                                <span className="text-2xl font-bold text-emerald-600 print:text-emerald-700">
                                    KES {contribution.amount.toLocaleString()}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">Transaction ID:</span>
                                <span className="font-mono text-sm text-slate-900">{contribution.transactionId}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">Payment Method:</span>
                                <span className="font-semibold text-slate-900">M-Pesa</span>
                            </div>
                        </div>
                    </div>

                    {/* Payout Status - PROMINENT */}
                    <div className="px-6 py-4 bg-gradient-to-br from-primary/5 to-primary/10 border-b-2 border-dashed border-slate-300 print:bg-slate-50">
                        <h3 className="font-bold text-lg mb-3 text-center flex items-center justify-center gap-2 text-slate-900">
                            <Users className="h-5 w-5 text-primary" />
                            YOUR PAYOUT STATUS
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600 font-medium">Payout Order:</span>
                                <Badge className="text-lg px-4 py-1 bg-primary text-primary-foreground">
                                    #{member.payoutOrder} of {chama.maxMembers}
                                </Badge>
                            </div>
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-slate-600">
                                    <Calendar className="h-4 w-4" />
                                    <span>Expected Payout:</span>
                                </div>
                                <span className="font-semibold text-slate-900">Cycle {member.payoutOrder}</span>
                            </div>
                            {expectedPayoutDate && (
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-600">Estimated Date:</span>
                                    <span className="font-bold text-primary print:text-slate-900">
                                        {format(expectedPayoutDate, 'dd MMM yyyy')}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                                <span className="text-slate-600 font-medium">Payout Amount:</span>
                                <span className="text-xl font-bold text-emerald-600 print:text-emerald-700">
                                    KES {expectedPayoutAmount.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Contribution Summary */}
                    <div className="px-6 py-4 border-b-2 border-dashed border-slate-300">
                        <h3 className="font-bold text-lg mb-3 text-center text-slate-900">CONTRIBUTION SUMMARY</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between block">
                                <span className="text-slate-600">Total Contributed:</span>
                                <span className="font-bold text-emerald-600 print:text-emerald-700">
                                    KES {(member.totalContributed || 0).toLocaleString()}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">Cycles Completed:</span>
                                <span className="font-semibold text-slate-900">{contribution.cycleNumber} of {chama.durationCycles}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600">Status:</span>
                                <Badge variant="default" className="bg-emerald-500 text-white print:border print:border-emerald-500 print:text-emerald-700">
                                    <CheckCircle2 className="h-3 w-3 mr-1" />
                                    {member.status}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    {/* Verification Section */}
                    <div className="px-6 py-4 bg-slate-50 text-center space-y-3 print:bg-white">
                        <div className="text-sm text-slate-600">
                            <p className="font-semibold">VERIFICATION</p>
                            <p className="text-xs mt-1">Verify at: <span className="font-mono">turnly.co/verify</span></p>
                            <p className="text-xs font-mono mt-1 text-slate-500">{receiptNumber}</p>
                        </div>

                        {/* QR Code Real Implementation */}
                        <div className="flex justify-center">
                            <div className="p-2 bg-white border-2 border-slate-200 rounded-lg inline-block">
                                <img
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=https://turnly.co/verify?id=${receiptNumber}&color=0f172a&bgcolor=ffffff&format=svg`}
                                    alt="Verification QR Code"
                                    className="w-24 h-24 md:w-32 md:h-32"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-slate-900 text-white text-center space-y-2 print:bg-white print:text-slate-900 print:border-t-2 print:border-slate-900">
                        <p className="font-semibold">Thank you for contributing!</p>
                        <p className="text-xs opacity-80 print:opacity-100">Keep this receipt for your records</p>
                        <Separator className="my-2 bg-white/20 print:bg-slate-300" />
                        <p className="text-xs">Questions? support@turnly.co</p>
                        <p className="text-xs">WhatsApp: +254 700 000 000</p>
                        <div className="pt-2">
                            <p className="text-sm font-bold tracking-wider">*** OFFICIAL RECEIPT ***</p>
                        </div>
                    </div>

                    {/* Download Button (Hidden in Print) */}
                    {onDownload && (
                        <div className="p-4 bg-white border-t-2 print:hidden">
                            <Button
                                onClick={onDownload}
                                className="w-full bg-primary hover:bg-primary/90 shadow-lg font-bold text-lg h-12"
                            >
                                <Download className="mr-2 h-5 w-5" />
                                Print / Save as PDF
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    );
}
