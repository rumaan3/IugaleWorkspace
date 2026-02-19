import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { usePreferredCurrency } from "@/lib/currency";

const invoiceSchema = z.object({
    client: z.string().min(2, "Client name is required"),
    issueDate: z.string().min(1, "Issue date is required"),
    dueDate: z.string().min(1, "Due date is required"),
    amount: z.string().min(1, "Amount is required"),
    notes: z.string().optional()
}).refine((data) => new Date(data.dueDate) >= new Date(data.issueDate), {
    message: "Due date cannot be before issue date",
    path: ["dueDate"]
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

interface CreateInvoiceSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function CreateInvoiceSheet({ isOpen, onClose }: CreateInvoiceSheetProps) {
    const { toast } = useToast();
    const { symbol } = usePreferredCurrency();
    const { register, handleSubmit, reset, formState: { errors } } = useForm<InvoiceFormValues>({
        resolver: zodResolver(invoiceSchema),
        defaultValues: {
            client: '',
            issueDate: new Date().toISOString().slice(0, 10),
            dueDate: '',
            amount: '',
            notes: ''
        }
    });

    const onSubmit = (data: InvoiceFormValues) => {
        console.log("Create Invoice Data:", data);
        toast({
            title: "Invoice Created",
            description: `Invoice for ${data.client} has been generated successfully.`,
        });
        onClose();
        reset();
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Create Invoice</SheetTitle>
                    <SheetDescription>Bill your client for services rendered.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Client Name</Label>
                        <Input
                            {...register('client')}
                            className="font-medium"
                            placeholder="e.g. Acme Corp"
                            autoFocus
                        />
                        {errors.client && <p className="text-sm text-destructive">{errors.client.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Issue Date</Label>
                            <Input
                                type="date"
                                {...register('issueDate')}
                            />
                            {errors.issueDate && <p className="text-sm text-destructive">{errors.issueDate.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>Due Date</Label>
                            <Input
                                type="date"
                                {...register('dueDate')}
                            />
                            {errors.dueDate && <p className="text-sm text-destructive">{errors.dueDate.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Amount ({symbol})</Label>
                        <Input
                            type="number"
                            {...register('amount')}
                            placeholder={`${symbol}0.00`}
                        />
                        {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label>Notes / Terms</Label>
                        <Textarea
                            {...register('notes')}
                            placeholder="Payment terms..."
                            className="min-h-[100px]"
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Generate Invoice</Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
