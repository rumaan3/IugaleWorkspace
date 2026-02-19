import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";

interface AddPaymentMethodSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AddPaymentMethodSheet({ isOpen, onClose }: AddPaymentMethodSheetProps) {
    const { register, handleSubmit, reset } = useForm({
        defaultValues: {
            name: '',
            number: '',
            expiry: '',
            cvc: '',
            zip: ''
        }
    });

    const onSubmit = (data: any) => {
        console.log("Add Payment Data:", data);
        onClose();
        reset();
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Add a Payment Method</SheetTitle>
                    <SheetDescription>Securely link your credit or debit card.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Cardholder Name</Label>
                        <Input
                            {...register('name', { required: true })}
                            className="font-medium"
                            placeholder="John Doe"
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Card Number</Label>
                        <Input
                            {...register('number', { required: true })}
                            placeholder="0000 0000 0000 0000"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Expiry Date</Label>
                            <Input
                                {...register('expiry', { required: true })}
                                placeholder="MM/YY"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>CVC</Label>
                            <Input
                                {...register('cvc', { required: true })}
                                placeholder="123"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Billing Zip Code</Label>
                        <Input
                            {...register('zip')}
                            placeholder="10001"
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Add Card</Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
