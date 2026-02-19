import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { createEstimateRecord } from "@/lib/estimate-store";
import { usePreferredCurrency } from "@/lib/currency";

const estimateSchema = z.object({
    client: z.string().min(2, "Client name is required"),
    clientEmail: z.string().email("Valid client email is required"),
    date: z.string().min(1, "Date is required"),
    subject: z.string().optional(),
    amount: z.string().min(1, "Amount is required"),
});

type EstimateFormValues = z.infer<typeof estimateSchema>;

interface CreateEstimateSheetProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated?: (estimateId: string) => void;
}

export function CreateEstimateSheet({ isOpen, onClose, onCreated }: CreateEstimateSheetProps) {
    const { toast } = useToast();
    const { symbol } = usePreferredCurrency();
    const { register, handleSubmit, reset, formState: { errors } } = useForm<EstimateFormValues>({
        resolver: zodResolver(estimateSchema),
        defaultValues: {
            client: '',
            clientEmail: '',
            date: new Date().toISOString().slice(0, 10),
            subject: '',
            amount: ''
        }
    });

    const onSubmit = (data: EstimateFormValues) => {
        const next = createEstimateRecord({
            clientName: data.client,
            clientEmail: data.clientEmail,
            issueDate: data.date,
            title: data.subject,
            amount: Number(data.amount) || 0,
        });
        toast({
            title: "Estimate Created",
            description: `${next.estimateNumber} created for ${data.client}.`,
        });
        onClose();
        reset();
        onCreated?.(next.id);
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>New Estimate</SheetTitle>
                    <SheetDescription>Generate a quotation for your client.</SheetDescription>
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

                    <div className="space-y-2">
                        <Label>Client Email</Label>
                        <Input
                            type="email"
                            {...register('clientEmail')}
                            placeholder="client@company.com"
                        />
                        {errors.clientEmail && <p className="text-sm text-destructive">{errors.clientEmail.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Date</Label>
                            <Input
                                type="date"
                                {...register('date')}
                            />
                            {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>Total Amount ({symbol})</Label>
                            <Input
                                type="number"
                                {...register('amount')}
                                placeholder={`${symbol}0.00`}
                            />
                            {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Subject / Description</Label>
                        <Textarea
                            {...register('subject')}
                            placeholder="Project details..."
                            className="min-h-[100px]"
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Create Estimate</Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
