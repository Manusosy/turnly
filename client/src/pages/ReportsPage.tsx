
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReportsPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-display font-bold text-slate-900">Reports & Statements</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            Contribution Statement
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">View your contribution history across all chamas.</p>
                        <Button variant="outline" className="w-full">
                            <Download className="mr-2 h-4 w-4" /> Download PDF
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            Loan Statement
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">View details of your past and current loans.</p>
                        <Button variant="outline" className="w-full">
                            <Download className="mr-2 h-4 w-4" /> Download PDF
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
