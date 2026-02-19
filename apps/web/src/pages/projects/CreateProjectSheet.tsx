import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { api } from "@/lib/api";
import { addProjectType, AssignmentMode, getProjectTypes, saveProjectUiMeta } from "@/lib/project-config";
import { usePreferredCurrency } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

interface CreateProjectSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

interface CreateProjectFormValues {
    name: string;
    category: string;
    description: string;
    clientId: string;
    status: "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
    budgetAmount: string;
    startDate: string;
    endDate: string;
    assignmentMode: AssignmentMode;
    assignedEmployees: string;
    assignedGroup: string;
    managerNames: string;
}

interface CreatedProject {
    id: string;
}

export function CreateProjectSheet({ isOpen, onClose }: CreateProjectSheetProps) {
    const queryClient = useQueryClient();
    const { symbol } = usePreferredCurrency();
    const [projectTypes, setProjectTypes] = useState<string[]>(() => getProjectTypes());
    const [newType, setNewType] = useState("");
    const [isTypeManagerOpen, setIsTypeManagerOpen] = useState(false);

    const { data: clients = [] } = useQuery({
        queryKey: ["clients"],
        queryFn: async () => {
            const res = await api.get("/clients");
            return Array.isArray(res.data) ? res.data : [];
        },
        enabled: isOpen,
    });

    useEffect(() => {
        if (isOpen) {
            setProjectTypes(getProjectTypes());
        }
    }, [isOpen]);

    const createProjectMutation = useMutation({
        mutationFn: async (data: CreateProjectFormValues) => {
            const payload = {
                name: data.name,
                category: data.category || null,
                description: data.description || null,
                clientId: data.clientId === "none" ? null : data.clientId,
                status: data.status,
                budgetAmount: data.budgetAmount ? parseFloat(data.budgetAmount) : null,
                startDate: data.startDate ? new Date(data.startDate).toISOString() : null,
                dueDate: data.endDate ? new Date(data.endDate).toISOString() : null,
            };

            const res = await api.post("/projects", payload);
            return {
                createdProject: res.data as CreatedProject,
                uiMeta: {
                    assignmentMode: data.assignmentMode,
                    assignedEmployees: data.assignedEmployees
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    assignedGroup: data.assignedGroup.trim(),
                    managerNames: data.managerNames
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                },
            };
        },
        onSuccess: ({ createdProject, uiMeta }) => {
            if (createdProject?.id) {
                saveProjectUiMeta(createdProject.id, uiMeta);
            }
            queryClient.invalidateQueries({ queryKey: ["projects"] });
            onClose();
            reset();
        },
    });

    const { register, handleSubmit, setValue, watch, reset } = useForm<CreateProjectFormValues>({
        defaultValues: {
            name: "",
            category: projectTypes[0] || "Marketing",
            description: "",
            clientId: "none",
            status: "ACTIVE",
            budgetAmount: "",
            startDate: "",
            endDate: "",
            assignmentMode: "EMPLOYEES",
            assignedEmployees: "",
            assignedGroup: "",
            managerNames: "",
        },
    });

    const watchedClientId = watch("clientId");
    const watchedStatus = watch("status");
    const watchedCategory = watch("category");
    const watchedAssignmentMode = watch("assignmentMode");

    const onSubmit = (data: CreateProjectFormValues) => {
        createProjectMutation.mutate(data);
    };

    const handleAddProjectType = () => {
        const cleaned = newType.trim();
        if (!cleaned) return;
        const updated = addProjectType(cleaned);
        setProjectTypes(updated);
        setValue("category", cleaned);
        setNewType("");
        setIsTypeManagerOpen(false);
    };

    return (
        <>
            <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
                <SheetContent className="w-[400px] sm:w-[620px] overflow-y-auto">
                    <SheetHeader className="mb-6">
                        <SheetTitle>Create New Project</SheetTitle>
                        <SheetDescription>
                            Add project details, type, assignment model, and manager ownership.
                        </SheetDescription>
                    </SheetHeader>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div className="space-y-2">
                            <Label>Project Name</Label>
                            <Input {...register("name", { required: true })} className="font-medium text-lg" placeholder="e.g. Website Redesign" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Project Type</Label>
                                <Select onValueChange={(value) => setValue("category", value)} value={watchedCategory}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {projectTypes.map((typeName) => (
                                            <SelectItem key={typeName} value={typeName}>{typeName}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Project Status</Label>
                                <Select onValueChange={(value) => setValue("status", value as CreateProjectFormValues["status"])} value={watchedStatus}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                        <SelectItem value="ON_HOLD">On Hold</SelectItem>
                                        <SelectItem value="COMPLETED">Completed</SelectItem>
                                        <SelectItem value="ARCHIVED">Archived</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Button type="button" variant="outline" size="sm" onClick={() => setIsTypeManagerOpen(true)}>
                                + Add Project Type
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea {...register("description")} className="min-h-[100px]" placeholder="Project goals and scope..." />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Client</Label>
                                <Select onValueChange={(value) => setValue("clientId", value)} value={watchedClientId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Client" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">No Client (Internal)</SelectItem>
                                        {clients.map((client: any) => (
                                            <SelectItem key={client.id} value={client.id}>{client.companyName}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Budget Amount ({symbol})</Label>
                                <Input type="number" {...register("budgetAmount")} placeholder={`${symbol}0.00`} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Start Date</Label>
                                <Input type="date" {...register("startDate")} />
                            </div>
                            <div className="space-y-2">
                                <Label>Due Date</Label>
                                <Input type="date" {...register("endDate")} />
                            </div>
                        </div>

                        <div className="rounded-md border p-4 space-y-4">
                            <h3 className="text-sm font-semibold">Assignment & Ownership</h3>
                            <div className="space-y-2">
                                <Label>Assign To</Label>
                                <Select
                                    onValueChange={(value) => setValue("assignmentMode", value as AssignmentMode)}
                                    value={watchedAssignmentMode}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Assignment Mode" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="EMPLOYEES">Employees</SelectItem>
                                        <SelectItem value="GROUP">Group</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {watchedAssignmentMode === "EMPLOYEES" ? (
                                <div className="space-y-2">
                                    <Label>Assigned Employees</Label>
                                    <Input
                                        {...register("assignedEmployees")}
                                        placeholder="Comma separated names, e.g. Asha, Rohan, Meera"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Label>Assigned Group</Label>
                                    <Input
                                        {...register("assignedGroup")}
                                        placeholder="e.g. SEO Team Group"
                                    />
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label>Project Managers (multiple)</Label>
                                <Input
                                    {...register("managerNames")}
                                    placeholder="Comma separated names, e.g. Priya, Martin"
                                />
                            </div>
                        </div>

                        <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                            <Button type="submit" disabled={createProjectMutation.isPending}>
                                {createProjectMutation.isPending ? "Creating..." : "Create Project"}
                            </Button>
                        </div>
                    </form>
                </SheetContent>
            </Sheet>

            <Sheet open={isTypeManagerOpen} onOpenChange={(open) => !open && setIsTypeManagerOpen(false)}>
                <SheetContent>
                    <SheetHeader className="mb-6">
                        <SheetTitle>Create Project Type</SheetTitle>
                        <SheetDescription>
                            Super admin project type creator (UI-level control inside Projects tab).
                        </SheetDescription>
                    </SheetHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Type Name</Label>
                            <Input
                                value={newType}
                                onChange={(event) => setNewType(event.target.value)}
                                placeholder="e.g. Performance Marketing"
                            />
                        </div>
                        <Button className="w-full" onClick={handleAddProjectType}>Save Type</Button>
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
}
