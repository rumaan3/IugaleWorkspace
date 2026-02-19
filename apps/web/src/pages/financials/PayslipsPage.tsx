import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import { GeneratePayslipSheet } from "./GeneratePayslipSheet";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";
import { getPayslipNetPay, getPayslips } from "@/lib/payslip-data";

export default function PayslipsPage() {
    const navigate = useNavigate();
    const [isGenerateOpen, setIsGenerateOpen] = useState(false);
    const { currency } = usePreferredCurrency();

    const payslips = getPayslips();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Payslips</h1>
                    <p className="text-muted-foreground">View and download your monthly salary slips.</p>
                </div>
                <Button onClick={() => setIsGenerateOpen(true)}>
                    Generate Payslip (Admin)
                </Button>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Payslip ID</TableHead>
                            <TableHead>Period</TableHead>
                            <TableHead>Payment Date</TableHead>
                            <TableHead>Net Pay</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {payslips.map((slip) => (
                            <TableRow key={slip.id} className="cursor-pointer" onClick={() => navigate(`/financials/payslips/${slip.id}`)}>
                                <TableCell className="font-medium underline decoration-dotted underline-offset-4">{slip.id}</TableCell>
                                <TableCell>{slip.period}</TableCell>
                                <TableCell>{slip.paymentDate}</TableCell>
                                <TableCell>{formatCurrency(getPayslipNetPay(slip), currency)}</TableCell>
                                <TableCell>
                                    <Badge variant={slip.status === "Paid" ? "outline" : "secondary"}>{slip.status}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm" onClick={(event) => event.stopPropagation()}>
                                        <Download className="h-4 w-4 mr-2" />
                                        PDF
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <GeneratePayslipSheet isOpen={isGenerateOpen} onClose={() => setIsGenerateOpen(false)} />
        </div>
    );
}
