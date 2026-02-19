import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";

interface EditProfileSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export function EditProfileSheet({ isOpen, onClose }: EditProfileSheetProps) {
    const { register, handleSubmit, reset } = useForm({
        defaultValues: {
            name: 'John Doe',
            bio: 'Software Engineer',
            website: 'https://johndoe.com'
        }
    });

    const onSubmit = (data: any) => {
        console.log("Update Profile Data:", data);
        onClose();
        reset(data); // In real app, refetch
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Edit Profile</SheetTitle>
                    <SheetDescription>Update your public information.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Full Name</Label>
                        <Input
                            {...register('name', { required: true })}
                            className="font-medium"
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Bio</Label>
                        <Textarea
                            {...register('bio')}
                            placeholder="Tell us about yourself"
                            className="min-h-[100px]"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Website</Label>
                        <Input
                            {...register('website')}
                            placeholder="https://example.com"
                        />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
