import { useState } from "react";
import { useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { BellRing, CreditCard, ReceiptText } from "lucide-react";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";

export default function InvoiceDetailsPage() {
  const { invoiceId } = useParams();
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const { currency, symbol } = usePreferredCurrency();
  const invoiceTotal = 8420;
  const amountReceived = 4000;
  const outstanding = 4420;
  const lineItems = [
    { label: "SEO Retainer", qty: "Qty 1", rate: 3000, total: 3000 },
    { label: "Ad Management", qty: "Qty 1", rate: 4200, total: 4200 },
    { label: "GST", qty: "18%", rate: 1220, total: 1220 },
  ];
  const paymentLedger = [
    { date: "Feb 02, 2026", mode: "Bank Transfer", amount: 2000 },
    { date: "Feb 10, 2026", mode: "UPI", amount: 2000 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoice Workspace</h1>
          <p className="text-muted-foreground mt-1">
            PRD goGST-style invoice inner view: <span className="font-mono">{invoiceId}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge>Overdue</Badge>
          <Badge variant="outline">GST Included</Badge>
        </div>
      </div>

      <Tabs defaultValue="summary" className="space-y-4">
        <TabsList>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="items">Line Items</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="reminders">Reminders</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Invoice Total</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">{formatCurrency(invoiceTotal, currency)}</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Amount Received</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">{formatCurrency(amountReceived, currency)}</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Outstanding</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">{formatCurrency(outstanding, currency)}</CardContent>
            </Card>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={() => setIsPaymentOpen(true)}>
              <CreditCard className="h-4 w-4 mr-2" />
              Record Payment
            </Button>
            <Button variant="outline" onClick={() => setIsReminderOpen(true)}>
              <BellRing className="h-4 w-4 mr-2" />
              Send Reminder
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="items">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invoice Line Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {lineItems.map((item) => (
                <div key={item.label} className="grid grid-cols-4 rounded-md border p-3">
                  <span className="font-medium">{item.label}</span>
                  <span>{item.qty}</span>
                  <span>{formatCurrency(item.rate, currency)}</span>
                  <span className="text-right">{formatCurrency(item.total, currency)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Payment Ledger</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {paymentLedger.map((entry) => (
                <div key={`${entry.date}-${entry.mode}`} className="rounded-md border p-3">
                  {entry.date} - {entry.mode} - {formatCurrency(entry.amount, currency)}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reminders">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Reminder Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-md border p-3">Auto reminder scheduled every 3 days</div>
              <div className="rounded-md border p-3">Last reminder sent: Yesterday</div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={isPaymentOpen} onOpenChange={(open) => !open && setIsPaymentOpen(false)}>
        <SheetContent>
          <SheetHeader className="mb-6">
            <SheetTitle>Record Payment</SheetTitle>
            <SheetDescription>UI-only payment entry for invoice reconciliation.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input placeholder={`${symbol}0.00`} />
            </div>
            <div className="space-y-2">
              <Label>Mode</Label>
              <Input placeholder="Bank Transfer / Card / UPI / Cash" />
            </div>
            <div className="space-y-2">
              <Label>Reference</Label>
              <Input placeholder="Txn / UTR ID" />
            </div>
            <Button className="w-full">
              <ReceiptText className="h-4 w-4 mr-2" />
              Save Payment
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={isReminderOpen} onOpenChange={(open) => !open && setIsReminderOpen(false)}>
        <SheetContent>
          <SheetHeader className="mb-6">
            <SheetTitle>Send Reminder</SheetTitle>
            <SheetDescription>UI-only reminder composer.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Recipient</Label>
              <Input defaultValue="billing@client.com" />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea defaultValue="Friendly reminder that invoice INV-2023-001 is overdue." />
            </div>
            <Button className="w-full">Send Reminder</Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
