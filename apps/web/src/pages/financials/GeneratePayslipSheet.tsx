import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { usePreferredCurrency } from "@/lib/currency";

interface GeneratePayslipSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function GeneratePayslipSheet({ isOpen, onClose }: GeneratePayslipSheetProps) {
    const { register, handleSubmit, setValue, watch, reset } = useForm({
        defaultValues: {
            employee: '',
            month: 'November',
            year: '2023',
            bonus: '0',
            deductions: '0'
        }
    });
    const { symbol } = usePreferredCurrency();

    const watchedEmployee = watch('employee');
    const watchedMonth = watch('month');

    const onSubmit = (data: any) => {
        console.log("Generate Payslip Data:", data);
        onClose();
        reset();
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Generate Payslip</SheetTitle>
                    <SheetDescription>Process monthly payroll for an employee.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Employee</Label>
                        <Select onValueChange={(v) => setValue('employee', v)} value={watchedEmployee}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Employee" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="emp1">Alice Smith</SelectItem>
                                <SelectItem value="emp2">Bob Jones</SelectItem>
                                <SelectItem value="emp3">Charlie Day</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Month</Label>
                            <Select onValueChange={(v) => setValue('month', v)} value={watchedMonth}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Month" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="October">October</SelectItem>
                                    <SelectItem value="November">November</SelectItem>
                                    <SelectItem value="December">December</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Year</Label>
                            <Input
                                {...register('year')}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Bonus ({symbol})</Label>
                            <Input
                                type="number"
                                {...register('bonus')}
                                placeholder={`${symbol}0.00`}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Deductions ({symbol})</Label>
                            <Input
                                type="number"
                                {...register('deductions')}
                                placeholder={`${symbol}0.00`}
                            />
                        </div>
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Generate</Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
