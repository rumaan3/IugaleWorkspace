import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";

interface CreateNoticeSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function CreateNoticeSheet({ isOpen, onClose }: CreateNoticeSheetProps) {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { register, handleSubmit, setValue, watch, reset } = useForm({
        defaultValues: {
            title: '',
            type: 'General',
            content: ''
        }
    });

    const watchedType = watch('type');

    const createNoticeMutation = useMutation({
        mutationFn: async (data: any) => {
            const mappedType =
                data.type === "Policy"
                    ? "POLICY"
                    : data.type === "Urgent"
                        ? "URGENT"
                        : data.type === "Event"
                            ? "EVENT"
                            : "ANNOUNCEMENT";
            await api.post("/notice-board", {
                title: data.title,
                content: data.content || "",
                type: mappedType,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["notice-board"] });
            toast({
                title: "Notice Posted",
                description: "Notice published successfully.",
            });
            onClose();
            reset();
        },
        onError: (error: any) => {
            toast({
                title: "Post Failed",
                description: error?.response?.data?.message || "Unable to post notice.",
                variant: "destructive",
            });
        },
    });

    const onSubmit = (data: any) => {
        createNoticeMutation.mutate(data);
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Post Notice</SheetTitle>
                    <SheetDescription>Broadcast an announcement to the team.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input
                            {...register('title', { required: true })}
                            className="font-medium"
                            placeholder="e.g. Office Closed"
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Type</Label>
                        <Select onValueChange={(v) => setValue('type', v)} value={watchedType}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="General">General</SelectItem>
                                <SelectItem value="Urgent">Urgent</SelectItem>
                                <SelectItem value="Policy">Policy Update</SelectItem>
                                <SelectItem value="Event">Event</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Content</Label>
                        <Textarea
                            {...register('content')}
                            placeholder="Notice details..."
                            className="min-h-[150px]"
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={createNoticeMutation.isPending}>
                            {createNoticeMutation.isPending ? "Posting..." : "Post Notice"}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
