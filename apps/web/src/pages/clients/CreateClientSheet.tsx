import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { setClientExtra } from "@/lib/client-extra";
import { AxiosError } from "axios";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";

interface CreateClientSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

const API_UNREACHABLE_MESSAGE = "Cannot reach API server on http://localhost:4000. Start backend and PostgreSQL.";

function normalizeWebsiteUrl(value?: string): string | undefined {
    if (!value) return undefined;
    const trimmedValue = value.trim();
    if (!trimmedValue) return undefined;
    if (trimmedValue.startsWith("http://") || trimmedValue.startsWith("https://")) {
        return trimmedValue;
    }
    return `https://${trimmedValue}`;
}

function resolveCreateClientErrorMessage(error: unknown): string {
    const axiosError = error as AxiosError<{ message?: string | string[] }>;
    const message = axiosError.response?.data?.message;

    if (Array.isArray(message) && message.length > 0) {
        return message.join(", ");
    }
    if (typeof message === "string" && message.length > 0) {
        return message;
    }
    if (!axiosError.response) {
        return API_UNREACHABLE_MESSAGE;
    }
    return "Could not create client.";
}

export function CreateClientSheet({ isOpen, onClose }: CreateClientSheetProps) {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { register, handleSubmit, reset } = useForm({
        defaultValues: {
            companyName: '',
            industry: '',
            website: '',
            primaryContactName: '',
            primaryContactEmail: '',
            primaryContactPhone: '',
            address: '',
        }
    });

    const createClientMutation = useMutation({
        mutationFn: async (data: any) => {
            const normalizedWebsite = normalizeWebsiteUrl(data.website);
            const res = await api.post("/clients", {
                companyName: data.companyName,
                industry: data.industry || undefined,
                website: normalizedWebsite,
                primaryContactName: data.primaryContactName,
                primaryContactEmail: data.primaryContactEmail,
                notes: "",
            });
            return {
                created: res.data as { id?: string },
                primaryContactPhone: data.primaryContactPhone,
                address: data.address,
            };
        },
        onSuccess: ({ created, primaryContactPhone, address }) => {
            if (created?.id) {
                setClientExtra(created.id, {
                    primaryContactPhone,
                    address,
                });
            }
            queryClient.invalidateQueries({ queryKey: ["clients"] });
            toast({
                title: "Client Added",
                description: "Client profile created successfully.",
            });
            onClose();
            reset();
        },
        onError: (error: any) => {
            toast({
                title: "Create Failed",
                description: resolveCreateClientErrorMessage(error),
                variant: "destructive",
            });
        },
    });

    const onSubmit = (data: any) => {
        createClientMutation.mutate(data);
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Add New Client</SheetTitle>
                    <SheetDescription>Enter client details to update your portfolio.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="companyName">Company Name</Label>
                        <Input
                            {...register('companyName', { required: true })}
                            className="font-medium text-lg"
                            placeholder="e.g. Acme Corp"
                            autoFocus
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="industry">Industry</Label>
                            <Input
                                {...register('industry')}
                                placeholder="e.g. Technology"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="website">Website</Label>
                            <Input
                                {...register('website')}
                                placeholder="https://example.com"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t">
                        <h3 className="text-sm font-medium mb-3">Primary Contact</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="contactName">Name</Label>
                                <Input
                                    {...register('primaryContactName', { required: true })}
                                    placeholder="Full Name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contactEmail">Email</Label>
                                <Input
                                    type="email"
                                    {...register('primaryContactEmail', { required: true })}
                                    placeholder="contact@example.com"
                                />
                            </div>
                            <div className="space-y-2 col-span-2">
                                <Label htmlFor="contactPhone">Phone Number</Label>
                                <Input
                                    {...register('primaryContactPhone')}
                                    placeholder="+1 555 123 4567"
                                />
                            </div>
                            <div className="space-y-2 col-span-2">
                                <Label htmlFor="address">Physical Address</Label>
                                <Input
                                    {...register('address')}
                                    placeholder="Street, City, State, ZIP, Country"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={createClientMutation.isPending}>
                            {createClientMutation.isPending ? "Adding..." : "Add Client"}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
