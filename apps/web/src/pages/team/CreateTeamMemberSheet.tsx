import { useEffect, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { setEmployeeExtra } from "@/lib/employee-extra";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { SkillsMultiSelect } from "./SkillsMultiSelect";
import { useToast } from "@/hooks/use-toast";

interface CreateTeamMemberSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

interface AddTeamMemberFormValues {
    fullName: string;
    workEmail: string;
    phoneNumber: string;
    role: "SUPER_ADMIN" | "OWNER" | "ADMIN" | "MANAGER" | "EMPLOYEE" | "HR" | "FINANCE" | "CLIENT";
    department: string;
    designation: string;
    dateOfJoining: string;
    employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERN";
    workMode: "WFO" | "WFH" | "HYBRID";
    workLocation: string;
    shift: string;
    reportingManager: string;
    probationStatus: "CONFIRMED" | "ON_PROBATION";
    clBalance: number;
    elBalance: number;
    emergencyContact: string;
    skills: string[];
    avatarUrl: string;
    hrNotes: string;
}

type Role = AddTeamMemberFormValues["role"];

interface TeamMemberOption {
    id: string;
    role: Role;
    user?: {
        name?: string | null;
        email?: string;
    };
}

const ROLE_PRIORITY: Record<Role, number> = {
    SUPER_ADMIN: 7,
    OWNER: 6,
    ADMIN: 5,
    MANAGER: 4,
    HR: 3,
    FINANCE: 3,
    EMPLOYEE: 2,
    CLIENT: 1,
};

function formatRoleLabel(role: Role): string {
    return role
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function managerDisplayName(member: TeamMemberOption): string {
    const name = member.user?.name?.trim();
    if (name) return `${name} (${formatRoleLabel(member.role)})`;
    return `${member.user?.email || "Unknown"} (${formatRoleLabel(member.role)})`;
}

export function CreateTeamMemberSheet({ isOpen, onClose }: CreateTeamMemberSheetProps) {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { register, handleSubmit, setValue, watch, reset } = useForm<AddTeamMemberFormValues>({
        defaultValues: {
            fullName: "",
            workEmail: "",
            phoneNumber: "",
            role: "EMPLOYEE",
            department: "",
            designation: "",
            dateOfJoining: "",
            employmentType: "FULL_TIME",
            workMode: "HYBRID",
            workLocation: "",
            shift: "General Shift",
            reportingManager: "",
            probationStatus: "CONFIRMED",
            clBalance: 6,
            elBalance: 0,
            emergencyContact: "",
            skills: [],
            avatarUrl: "",
            hrNotes: "",
        },
    });

    const watchedRole = watch("role");
    const watchedReportingManager = watch("reportingManager");
    const watchedEmploymentType = watch("employmentType");
    const watchedWorkMode = watch("workMode");
    const watchedProbationStatus = watch("probationStatus");
    const watchedSkills = watch("skills");

    const { data: teamMembers = [] } = useQuery<TeamMemberOption[]>({
        queryKey: ["users", "manager-options", "create-member"],
        queryFn: async () => {
            const res = await api.get("/users");
            return Array.isArray(res.data) ? (res.data as TeamMemberOption[]) : [];
        },
        enabled: isOpen,
    });

    const reportingManagerOptions = useMemo(() => {
        const superAdmins = teamMembers.filter((member) => member.role === "SUPER_ADMIN");
        if (watchedRole === "SUPER_ADMIN") {
            return [] as string[];
        }
        if (watchedRole === "OWNER" || watchedRole === "ADMIN" || watchedRole === "MANAGER") {
            return superAdmins.map(managerDisplayName);
        }
        return teamMembers
            .filter((member) => ROLE_PRIORITY[member.role] > ROLE_PRIORITY[watchedRole] && ROLE_PRIORITY[member.role] >= ROLE_PRIORITY.MANAGER)
            .map(managerDisplayName);
    }, [teamMembers, watchedRole]);

    useEffect(() => {
        if (watchedRole === "SUPER_ADMIN") {
            if (watchedReportingManager !== "") {
                setValue("reportingManager", "", { shouldDirty: true });
            }
            return;
        }

        if (reportingManagerOptions.length === 0) {
            if (watchedReportingManager !== "") {
                setValue("reportingManager", "", { shouldDirty: true });
            }
            return;
        }

        if (!watchedReportingManager || !reportingManagerOptions.includes(watchedReportingManager)) {
            setValue("reportingManager", reportingManagerOptions[0], { shouldDirty: true });
        }
    }, [watchedRole, watchedReportingManager, reportingManagerOptions, setValue]);

    const createMemberMutation = useMutation({
        mutationFn: async (data: AddTeamMemberFormValues) => {
            const res = await api.post("/users", {
                name: data.fullName,
                email: data.workEmail,
                role: data.role,
                status: "ACTIVE",
                joinedAt: data.dateOfJoining || undefined,
                department: data.department || undefined,
                designation: data.designation || undefined,
                skills: data.skills,
                clBalance: Number(data.clBalance) || 0,
                elBalance: Number(data.elBalance) || 0,
                avatarUrl: data.avatarUrl || undefined,
            });
            return {
                member: res.data as { id?: string },
                extras: {
                    phoneNumber: data.phoneNumber,
                    employmentType: data.employmentType,
                    workMode: data.workMode,
                    workLocation: data.workLocation,
                    shift: data.shift,
                    reportingManager: data.reportingManager,
                    probationStatus: data.probationStatus,
                    emergencyContact: data.emergencyContact,
                    hrNotes: data.hrNotes,
                },
            };
        },
        onSuccess: ({ member, extras }) => {
            if (member?.id) {
                setEmployeeExtra(member.id, extras);
            }
            queryClient.invalidateQueries({ queryKey: ["team"] });
            queryClient.invalidateQueries({ queryKey: ["users"] });
            toast({
                title: "Team Member Added",
                description: "Employee record created successfully.",
            });
            onClose();
            reset();
        },
        onError: (error: any) => {
            toast({
                title: "Create Failed",
                description: error?.response?.data?.message || "Unable to add team member.",
                variant: "destructive",
            });
        },
    });

    const onSubmit = (data: AddTeamMemberFormValues) => {
        createMemberMutation.mutate(data);
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Add Team Member</SheetTitle>
                    <SheetDescription>
                        Create an employee/manager profile with HR details for your organization.
                    </SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                            {...register("fullName", { required: true })}
                            placeholder="e.g. John Carter"
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="workEmail">Work Email Address</Label>
                        <Input
                            type="email"
                            {...register("workEmail", { required: true })}
                            className="font-medium"
                            placeholder="colleague@example.com"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phoneNumber">Phone Number</Label>
                        <Input
                            {...register("phoneNumber")}
                            placeholder="+91 98765 43210"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Role</Label>
                        <Select
                            onValueChange={(v) => setValue("role", v as AddTeamMemberFormValues["role"])}
                            value={watchedRole}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select Role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                                <SelectItem value="OWNER">Owner</SelectItem>
                                <SelectItem value="ADMIN">Admin</SelectItem>
                                <SelectItem value="MANAGER">Manager</SelectItem>
                                <SelectItem value="EMPLOYEE">Employee</SelectItem>
                                <SelectItem value="HR">HR</SelectItem>
                                <SelectItem value="FINANCE">Finance</SelectItem>
                                <SelectItem value="CLIENT">Client</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="department">Department</Label>
                            <Input
                                {...register("department")}
                                placeholder="e.g. Engineering"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="designation">Designation</Label>
                            <Input
                                {...register("designation")}
                                placeholder="e.g. Senior Marketing Manager"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="dateOfJoining">Date of Joining</Label>
                            <Input type="date" {...register("dateOfJoining")} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employmentType">Employment Type</Label>
                            <Select
                                onValueChange={(v) => setValue("employmentType", v as AddTeamMemberFormValues["employmentType"])}
                                value={watchedEmploymentType}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Employment Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="FULL_TIME">Full Time</SelectItem>
                                    <SelectItem value="PART_TIME">Part Time</SelectItem>
                                    <SelectItem value="CONTRACT">Contract</SelectItem>
                                    <SelectItem value="INTERN">Intern</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="workMode">Work Mode</Label>
                            <Select
                                onValueChange={(v) => setValue("workMode", v as AddTeamMemberFormValues["workMode"])}
                                value={watchedWorkMode}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Work Mode" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="WFO">WFO</SelectItem>
                                    <SelectItem value="WFH">WFH</SelectItem>
                                    <SelectItem value="HYBRID">Hybrid</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="workLocation">Work Location</Label>
                            <Input
                                {...register("workLocation")}
                                placeholder="e.g. Bengaluru HQ"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="shift">Shift</Label>
                            <Input
                                {...register("shift")}
                                placeholder="e.g. General Shift"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="reportingManager">Reporting Manager</Label>
                            <Select
                                onValueChange={(value) => setValue("reportingManager", value, { shouldDirty: true })}
                                value={watchedReportingManager}
                                disabled={watchedRole === "SUPER_ADMIN" || reportingManagerOptions.length === 0}
                            >
                                <SelectTrigger>
                                    <SelectValue
                                        placeholder={
                                            watchedRole === "SUPER_ADMIN"
                                                ? "Super Admin has no reporting manager"
                                                : "Select reporting manager"
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {reportingManagerOptions.map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <input type="hidden" {...register("reportingManager")} />
                            {(watchedRole === "MANAGER" || watchedRole === "ADMIN" || watchedRole === "OWNER") && (
                                <p className="text-xs text-muted-foreground">Higher roles report to Super Admin.</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="probationStatus">Probation Status</Label>
                            <Select
                                onValueChange={(v) => setValue("probationStatus", v as AddTeamMemberFormValues["probationStatus"])}
                                value={watchedProbationStatus}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Probation Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                                    <SelectItem value="ON_PROBATION">On Probation</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="emergencyContact">Emergency Contact</Label>
                            <Input
                                {...register("emergencyContact")}
                                placeholder="Name + Phone"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="clBalance">CL Balance</Label>
                            <Input type="number" min={0} step="0.5" {...register("clBalance", { valueAsNumber: true })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="elBalance">EL Balance</Label>
                            <Input type="number" min={0} step="0.5" {...register("elBalance", { valueAsNumber: true })} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Skills</Label>
                        <SkillsMultiSelect
                            value={watchedSkills || []}
                            onChange={(next) => setValue("skills", next, { shouldDirty: true })}
                            placeholder="Select one or more skills"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="avatarUrl">Profile Photo URL</Label>
                        <Input
                            {...register("avatarUrl")}
                            placeholder="https://..."
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="hrNotes">HR Notes</Label>
                        <Textarea
                            {...register("hrNotes")}
                            className="min-h-[110px]"
                            placeholder="Internal notes for onboarding, documents, compliance, etc."
                        />
                    </div>

                </form>

                <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                    <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button type="button" onClick={handleSubmit(onSubmit)} disabled={createMemberMutation.isPending}>
                        {createMemberMutation.isPending ? "Adding..." : "Add Team Member"}
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}
