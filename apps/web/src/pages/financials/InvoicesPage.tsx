import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import { CreateInvoiceSheet } from "./CreateInvoiceSheet";
import { useNavigate } from "react-router-dom";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";

export default function InvoicesPage() {
    const navigate = useNavigate();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const { currency } = usePreferredCurrency();

    const invoices = [
        { id: "INV-2023-001", client: "Tech Solutions", date: "Oct 01, 2023", dueDate: "Oct 15, 2023", amount: 2400, status: "Paid" },
        { id: "INV-2023-002", client: "Creative Labs", date: "Oct 20, 2023", dueDate: "Nov 03, 2023", amount: 850, status: "Overdue" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
                    <p className="text-muted-foreground">Manage your billing and payments.</p>
                </div>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> New Invoice
                </Button>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Invoice #</TableHead>
                            <TableHead>Client</TableHead>
                            <TableHead>Issue Date</TableHead>
                            <TableHead>Due Date</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {invoices.map((inv) => (
                            <TableRow key={inv.id} className="cursor-pointer" onClick={() => navigate(`/financials/invoices/${inv.id}`)}>
                                <TableCell className="font-medium underline decoration-dotted underline-offset-4">{inv.id}</TableCell>
                                <TableCell>{inv.client}</TableCell>
                                <TableCell>{inv.date}</TableCell>
                                <TableCell>{inv.dueDate}</TableCell>
                                <TableCell>{formatCurrency(inv.amount, currency)}</TableCell>
                                <TableCell className="text-right">
                                    <Badge variant={inv.status === "Paid" ? "default" : inv.status === "Overdue" ? "destructive" : "secondary"}>{inv.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <CreateInvoiceSheet isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </div>
    );
}
