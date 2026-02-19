import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";

const leaveSchema = z.object({
    type: z.string(),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    reason: z.string().optional()
}).refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "End date must be after start date",
    path: ["endDate"]
});

type LeaveFormValues = z.infer<typeof leaveSchema>;

interface RequestLeaveSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function RequestLeaveSheet({ isOpen, onClose }: RequestLeaveSheetProps) {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<LeaveFormValues>({
        resolver: zodResolver(leaveSchema),
        defaultValues: {
            type: 'CASUAL',
            startDate: '',
            endDate: '',
            reason: ''
        }
    });

    const watchedType = watch('type');

    const createLeaveMutation = useMutation({
        mutationFn: async (data: LeaveFormValues) => {
            await api.post("/leaves", {
                type: data.type,
                startDate: data.startDate,
                endDate: data.endDate,
                reason: data.reason || undefined,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["leaves"] });
            toast({
                title: "Leave Requested",
                description: "Leave request submitted successfully.",
            });
            onClose();
            reset();
        },
        onError: (error: any) => {
            toast({
                title: "Request Failed",
                description: error?.response?.data?.message || "Unable to submit leave request.",
                variant: "destructive",
            });
        },
    });

    const onSubmit = (data: LeaveFormValues) => {
        createLeaveMutation.mutate(data);
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Request Time Off</SheetTitle>
                    <SheetDescription>Submit a leave request for approval.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Leave Type</Label>
                        <Select onValueChange={(v) => setValue('type', v)} value={watchedType}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="CASUAL">Casual Leave</SelectItem>
                                <SelectItem value="SICK">Sick Leave</SelectItem>
                                <SelectItem value="EARNED">Earned Leave</SelectItem>
                                <SelectItem value="UNPAID">Unpaid Leave</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Start Date</Label>
                            <Input
                                type="date"
                                {...register('startDate')}
                            />
                            {errors.startDate && <p className="text-sm text-destructive">{errors.startDate.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>End Date</Label>
                            <Input
                                type="date"
                                {...register('endDate')}
                            />
                            {errors.endDate && <p className="text-sm text-destructive">{errors.endDate.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Reason</Label>
                        <Textarea
                            {...register('reason')}
                            placeholder="Optional reason..."
                            className="min-h-[100px]"
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={createLeaveMutation.isPending}>
                            {createLeaveMutation.isPending ? "Submitting..." : "Submit Request"}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
