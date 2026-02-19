import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface CreateEventSheetProps {
    isOpen: boolean;
    onClose: () => void;
    initialData?: {
        start?: Date;
        end?: Date;
    };
}

export function CreateEventSheet({ isOpen, onClose, initialData }: CreateEventSheetProps) {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { register, handleSubmit, watch, reset } = useForm({
        defaultValues: {
            title: '',
            description: '',
            start: initialData?.start ? initialData.start.toISOString().slice(0, 16) : '',
            end: initialData?.end ? initialData.end.toISOString().slice(0, 16) : '',
            allDay: false,
            location: '',
            attendees: ''
        }
    });

    useEffect(() => {
        if (isOpen && initialData) {
            reset({
                title: '',
                description: '',
                start: initialData.start ? initialData.start.toISOString().slice(0, 16) : '',
                end: initialData.end ? initialData.end.toISOString().slice(0, 16) : '',
                allDay: false,
                location: '',
                attendees: ''
            });
        }
    }, [isOpen, initialData, reset]);

    const watchedAllDay = watch('allDay');

    const createEventMutation = useMutation({
        mutationFn: async (data: any) => {
            const start = data.start ? new Date(data.start) : null;
            const end = data.end ? new Date(data.end) : null;
            if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
                throw new Error("Invalid event date");
            }
            await api.post("/events", {
                title: data.title,
                description: data.description || undefined,
                startTime: start.toISOString(),
                endTime: end.toISOString(),
                allDay: !!data.allDay,
                location: data.location || undefined,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["events"] });
            toast({
                title: "Event Created",
                description: "Calendar event added successfully.",
            });
            onClose();
            reset();
        },
        onError: (error: any) => {
            toast({
                title: "Create Failed",
                description: error?.response?.data?.message || error?.message || "Unable to create event.",
                variant: "destructive",
            });
        },
    });

    const onSubmit = (data: any) => {
        createEventMutation.mutate(data);
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Add New Event</SheetTitle>
                    <SheetDescription>Schedule a meeting or event on your calendar.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="title">Event Title</Label>
                        <Input
                            {...register('title', { required: true })}
                            className="font-medium text-lg"
                            placeholder="e.g. Weekly Standup"
                            autoFocus
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="start">Start</Label>
                            <Input
                                type={watchedAllDay ? "date" : "datetime-local"}
                                {...register('start', { required: true })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="end">End</Label>
                            <Input
                                type={watchedAllDay ? "date" : "datetime-local"}
                                {...register('end', { required: true })}
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="all-day"
                            checked={watchedAllDay}
                            {...register('allDay')}
                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <Label htmlFor="all-day">All Day Event</Label>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                            {...register('location')}
                            placeholder="Add location or meeting link"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="attendees">Attendees</Label>
                        <Input
                            {...register('attendees')}
                            placeholder="Add guests (email)"
                        />
                        <p className="text-xs text-muted-foreground">Separate emails with commas (UI Only)</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            {...register('description')}
                            className="min-h-[120px]"
                            placeholder="Add details, agenda, etc."
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={createEventMutation.isPending}>
                            {createEventMutation.isPending ? "Creating..." : "Create Event"}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
