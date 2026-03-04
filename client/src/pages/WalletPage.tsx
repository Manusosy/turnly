import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, ArrowUpRight, ArrowDownLeft, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function WalletPage() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-display font-bold text-slate-900">My Wallet</h1>
                    <p className="text-slate-500">Manage your funds and track all transactions.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">Withdraw</Button>
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Top Up</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-slate-900 text-white border-none shadow-xl col-span-1 md:col-span-2 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Wallet size={120} />
                    </div>
                    <CardContent className="p-8 relative z-10">
                        <p className="text-slate-400 text-sm font-medium mb-1 uppercase tracking-wider">Total Balance</p>
                        <h2 className="text-5xl font-bold mb-6">KES 0.00</h2>
                        <div className="flex gap-8">
                            <div>
                                <p className="text-slate-500 text-xs mb-1">Total Contributions</p>
                                <p className="text-lg font-semibold">KES 0.00</p>
                            </div>
                            <div>
                                <p className="text-slate-500 text-xs mb-1">Total Payouts</p>
                                <p className="text-lg font-semibold">KES 0.00</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-white">
                    <CardHeader>
                        <CardTitle className="text-sm font-bold text-slate-900">Quick Savings</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-xs text-muted-foreground">Setup automatic deposits from your M-Pesa to stay on track.</p>
                        <Button variant="outline" className="w-full text-xs">Configure Auto-Pay</Button>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="transactions" className="w-full mt-8">
                <TabsList className="bg-white border-none shadow-sm p-1">
                    <TabsTrigger value="transactions" className="data-[state=active]:bg-slate-100 px-6">My Transactions</TabsTrigger>
                    <TabsTrigger value="payouts" className="data-[state=active]:bg-slate-100 px-6">My Payouts</TabsTrigger>
                </TabsList>

                <TabsContent value="transactions" className="mt-6 space-y-4">
                    <Card className="border-none shadow-sm bg-white overflow-hidden">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-100">
                                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Transaction</th>
                                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        <tr>
                                            <td className="px-6 py-12 text-center text-slate-400 text-sm italic" colSpan={4}>
                                                No transactions found. Start by contributing to a Chama.
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="payouts" className="mt-6">
                    <Card className="border-none shadow-sm bg-white overflow-hidden">
                        <CardContent className="p-12 text-center space-y-4">
                            <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Clock className="h-8 w-8 text-slate-300" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">No Payouts Assigned</h3>
                            <p className="text-sm text-slate-500 max-w-sm mx-auto">
                                Payouts are assigned once a Chama becomes active. You will see your expected payout dates here.
                            </p>
                            <Button variant="outline" className="mt-4" onClick={() => window.location.href = '/chama-dash'}>Explore Chamas</Button>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
