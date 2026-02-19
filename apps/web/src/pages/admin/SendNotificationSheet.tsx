import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";

interface SendNotificationSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SendNotificationSheet({ isOpen, onClose }: SendNotificationSheetProps) {
    const { register, handleSubmit, setValue, watch, reset } = useForm({
        defaultValues: {
            title: '',
            target: 'All',
            priority: 'Normal',
            message: ''
        }
    });

    const watchedTarget = watch('target');
    const watchedPriority = watch('priority');

    const onSubmit = (data: any) => {
        console.log("Send Notification Data:", data);
        onClose();
        reset();
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Send Notification</SheetTitle>
                    <SheetDescription>Broadcast a message to your users.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input
                            {...register('title', { required: true })}
                            className="font-medium"
                            placeholder="Notification Header"
                            autoFocus
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Target Audience</Label>
                            <Select onValueChange={(v) => setValue('target', v)} value={watchedTarget}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Target" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="All">All Users</SelectItem>
                                    <SelectItem value="Admins">Admins Only</SelectItem>
                                    <SelectItem value="Marketing">Marketing Team</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Priority</Label>
                            <Select onValueChange={(v) => setValue('priority', v)} value={watchedPriority}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Normal">Normal</SelectItem>
                                    <SelectItem value="High">High</SelectItem>
                                    <SelectItem value="Critical">Critical</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Message</Label>
                        <Textarea
                            {...register('message')}
                            placeholder="Type your message here..."
                            className="min-h-[150px]"
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Send</Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
