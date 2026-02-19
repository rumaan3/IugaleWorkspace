import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";

interface AddWidgetSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AddWidgetSheet({ isOpen, onClose }: AddWidgetSheetProps) {
    const { register, handleSubmit, setValue, watch, reset } = useForm({
        defaultValues: {
            title: '',
            type: 'metrics',
            size: 'small'
        }
    });

    const watchedType = watch('type');
    const watchedSize = watch('size');

    const onSubmit = (data: any) => {
        console.log("Add Widget Data:", data);
        onClose();
        reset();
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Add Widget to Dashboard</SheetTitle>
                    <SheetDescription>Choose a widget type to monitor your key metrics.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Widget Title</Label>
                        <Input
                            {...register('title', { required: true })}
                            className="font-medium"
                            placeholder="e.g. Sales Forecast"
                            autoFocus
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Type</Label>
                            <Select onValueChange={(v) => setValue('type', v)} value={watchedType}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="metrics">Metric Card</SelectItem>
                                    <SelectItem value="chart">Chart</SelectItem>
                                    <SelectItem value="list">List</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Size</Label>
                            <Select onValueChange={(v) => setValue('size', v)} value={watchedSize}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Size" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="small">Small (1x1)</SelectItem>
                                    <SelectItem value="medium">Medium (2x1)</SelectItem>
                                    <SelectItem value="large">Large (2x2)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Add Widget</Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
