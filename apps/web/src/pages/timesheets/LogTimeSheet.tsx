import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";

interface LogTimeSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function LogTimeSheet({ isOpen, onClose }: LogTimeSheetProps) {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { register, handleSubmit, reset } = useForm({
        defaultValues: {
            project: '',
            task: '',
            date: new Date().toISOString().slice(0, 10),
            hours: '',
            description: ''
        }
    });

    const logTimeMutation = useMutation({
        mutationFn: async (data: any) => {
            await api.post("/time-entries", {
                date: data.date,
                hours: data.hours,
                description: data.description || `${data.project} - ${data.task}`,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["time-entries"] });
            toast({
                title: "Time Logged",
                description: "Timesheet entry saved.",
            });
            onClose();
            reset();
        },
        onError: (error: any) => {
            toast({
                title: "Log Failed",
                description: error?.response?.data?.message || "Unable to log time.",
                variant: "destructive",
            });
        },
    });

    const onSubmit = (data: any) => {
        logTimeMutation.mutate(data);
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Log Time</SheetTitle>
                    <SheetDescription>Record your work hours for a project.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Project</Label>
                        <Input
                            {...register('project', { required: true })}
                            className="font-medium"
                            placeholder="e.g. Website Redesign"
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Task</Label>
                        <Input
                            {...register('task', { required: true })}
                            placeholder="e.g. Frontend Development"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Date</Label>
                            <Input
                                type="date"
                                {...register('date', { required: true })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Hours</Label>
                            <Input
                                type="number"
                                step="0.5"
                                {...register('hours', { required: true })}
                                placeholder="e.g. 4.0"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                            {...register('description')}
                            placeholder="Brief description of work done..."
                            className="min-h-[100px]"
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={logTimeMutation.isPending}>
                            {logTimeMutation.isPending ? "Saving..." : "Save Log"}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
