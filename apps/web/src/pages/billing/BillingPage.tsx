import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Plus, Receipt } from "lucide-react";
import { AddPaymentMethodSheet } from "./AddPaymentMethodSheet";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";

export default function BillingPage() {
    const [isAddPaymentMethodOpen, setIsAddPaymentMethodOpen] = useState(false);
    const { currency } = usePreferredCurrency();

    const invoices = [
        { id: "INV-001", date: "Oct 1, 2023", amount: 29, status: "Paid" },
        { id: "INV-002", date: "Nov 1, 2023", amount: 29, status: "Paid" },
        { id: "INV-003", date: "Dec 1, 2023", amount: 29, status: "Due" },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Billing & Plans</h1>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Current Plan</CardTitle>
                        <CardDescription>You are currently on the Pro Plan</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-2xl font-bold">{formatCurrency(29, currency)}/mo</span>
                            <Badge className="bg-green-500 hover:bg-green-600">Active</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">Next billing date: Jan 1, 2024</p>
                        <Button variant="outline" className="w-full">Change Plan</Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Payment Method</CardTitle>
                        <CardDescription>Manage your payment methods</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4 border p-3 rounded-md">
                            <CreditCard className="h-6 w-6 text-muted-foreground" />
                            <div className="flex-1">
                                <p className="font-medium">Visa ending in 4242</p>
                                <p className="text-xs text-muted-foreground">Expires 12/24</p>
                            </div>
                            <Button variant="ghost" size="sm">Edit</Button>
                        </div>
                        <Button className="w-full" onClick={() => setIsAddPaymentMethodOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" /> Add Payment Method
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Invoices</CardTitle>
                    <CardDescription>View your billing history</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {invoices.map((inv) => (
                            <div key={inv.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                <div className="flex items-center gap-4">
                                    <Receipt className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <p className="font-medium">{inv.id}</p>
                                        <p className="text-xs text-muted-foreground">{inv.date}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="font-medium">{formatCurrency(inv.amount, currency)}</span>
                                    <Badge variant={inv.status === "Paid" ? "secondary" : "destructive"}>{inv.status}</Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <AddPaymentMethodSheet isOpen={isAddPaymentMethodOpen} onClose={() => setIsAddPaymentMethodOpen(false)} />
        </div>
    );
}
