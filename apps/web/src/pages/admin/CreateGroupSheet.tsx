import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";

interface CreateGroupSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function CreateGroupSheet({ isOpen, onClose }: CreateGroupSheetProps) {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { register, handleSubmit, reset } = useForm({
        defaultValues: {
            name: '',
            description: ''
        }
    });

    const createGroupMutation = useMutation({
        mutationFn: async (data: any) => {
            await api.post("/groups", {
                name: data.name,
                description: data.description || undefined,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["groups"] });
            toast({
                title: "Group Created",
                description: "New group added successfully.",
            });
            onClose();
            reset();
        },
        onError: (error: any) => {
            toast({
                title: "Create Failed",
                description: error?.response?.data?.message || "Unable to create group.",
                variant: "destructive",
            });
        },
    });

    const onSubmit = (data: any) => {
        createGroupMutation.mutate(data);
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Create New Group</SheetTitle>
                    <SheetDescription>Organize employees into a functional team.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Group Name</Label>
                        <Input
                            {...register('name', { required: true })}
                            className="font-medium"
                            placeholder="e.g. Design Team"
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                            {...register('description')}
                            placeholder="Describe the purpose of this group..."
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={createGroupMutation.isPending}>
                            {createGroupMutation.isPending ? "Creating..." : "Create Group"}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
