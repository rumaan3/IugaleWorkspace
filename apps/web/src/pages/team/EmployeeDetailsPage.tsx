import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { api } from "@/lib/api";
import { readDisabledEmployeeIds } from "@/lib/employee-config";
import { EmployeeExtraProfile, getEmployeeExtra, setEmployeeExtra } from "@/lib/employee-extra";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Building2, CalendarDays, Mail, Phone } from "lucide-react";
import { SkillsMultiSelect } from "./SkillsMultiSelect";

type TaskStatus = "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
type Role = "SUPER_ADMIN" | "OWNER" | "ADMIN" | "MANAGER" | "EMPLOYEE" | "HR" | "FINANCE" | "CLIENT";
type UserStatus = "ACTIVE" | "INVITED" | "INACTIVE" | "SUSPENDED";
type EmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERN";
type WorkMode = "WFO" | "WFH" | "HYBRID";
type ProbationStatus = "CONFIRMED" | "ON_PROBATION";

interface TeamMember {
  id: string;
  role: Role;
  joinedAt: string;
  status?: UserStatus;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
    employeeProfile: {
      designation: string | null;
      department: string | null;
      skills: string[];
      clBalance: number;
      elBalance: number;
    } | null;
  };
}

interface UsersResponse {
  data: TeamMember[];
}

interface TaskRecord {
  id: string;
  title: string;
  status: TaskStatus;
  dueDate?: string | null;
  assignee?: {
    id?: string;
  } | null;
  project?: {
    name?: string;
  } | null;
}

interface EditEmployeeFormValues {
  fullName: string;
  workEmail: string;
  role: Role;
  status: UserStatus;
  dateOfJoining: string;
  department: string;
  designation: string;
  clBalance: number;
  elBalance: number;
  skills: string[];
  avatarUrl: string;
  phoneNumber: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  workLocation: string;
  shift: string;
  reportingManager: string;
  probationStatus: ProbationStatus;
  emergencyContact: string;
  hrNotes: string;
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

function managerDisplayName(member: TeamMember): string {
  const name = member.user.name?.trim();
  if (name) return `${name} (${formatRoleLabel(member.role)})`;
  return `${member.user.email} (${formatRoleLabel(member.role)})`;
}

function roleBadgeColor(role: string): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "bg-red-500 hover:bg-red-500";
    case "OWNER":
      return "bg-purple-500 hover:bg-purple-500";
    case "ADMIN":
      return "bg-blue-500 hover:bg-blue-500";
    case "MANAGER":
      return "bg-green-600 hover:bg-green-600";
    case "CLIENT":
      return "bg-orange-500 hover:bg-orange-500";
    default:
      return "bg-slate-500 hover:bg-slate-500";
  }
}

function toDateInput(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function formatEmploymentType(value: EmploymentType): string {
  return value.replace("_", " ");
}

export default function EmployeeDetailsPage() {
  const { memberId } = useParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [extraProfile, setExtraProfile] = useState<EmployeeExtraProfile>({});

  const { data: team = [], isLoading: teamLoading } = useQuery<TeamMember[]>({
    queryKey: ["team", "employee-details"],
    queryFn: async () => {
      const res = await api.get("/users");
      const payload = res.data as TeamMember[] | UsersResponse;
      if (Array.isArray(payload)) return payload;
      return payload.data || [];
    },
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<TaskRecord[]>({
    queryKey: ["tasks", "employee-details"],
    queryFn: async () => {
      const res = await api.get("/tasks");
      return Array.isArray(res.data) ? (res.data as TaskRecord[]) : [];
    },
  });

  useEffect(() => {
    if (!memberId) return;
    setExtraProfile(getEmployeeExtra(memberId));
  }, [memberId]);

  const member = team.find((item) => item.id === memberId) || null;
  const disabledEmployeeIds = readDisabledEmployeeIds();
  const isDisabled = member ? disabledEmployeeIds.includes(member.id) : false;

  const { register, handleSubmit, setValue, watch, reset } = useForm<EditEmployeeFormValues>({
    defaultValues: {
      fullName: "",
      workEmail: "",
      role: "EMPLOYEE",
      status: "ACTIVE",
      dateOfJoining: "",
      department: "",
      designation: "",
      clBalance: 0,
      elBalance: 0,
      skills: [],
      avatarUrl: "",
      phoneNumber: "",
      employmentType: "FULL_TIME",
      workMode: "HYBRID",
      workLocation: "",
      shift: "",
      reportingManager: "",
      probationStatus: "CONFIRMED",
      emergencyContact: "",
      hrNotes: "",
    },
  });

  useEffect(() => {
    if (!member) return;
    const profile = member.user.employeeProfile;
    const extras = getEmployeeExtra(member.id);
    setExtraProfile(extras);
    reset({
      fullName: member.user.name || "",
      workEmail: member.user.email || "",
      role: member.role,
      status: member.status || "ACTIVE",
      dateOfJoining: toDateInput(member.joinedAt),
      department: profile?.department || "",
      designation: profile?.designation || "",
      clBalance: profile?.clBalance ?? 0,
      elBalance: profile?.elBalance ?? 0,
      skills: profile?.skills || [],
      avatarUrl: member.user.avatarUrl || "",
      phoneNumber: extras.phoneNumber || "",
      employmentType: extras.employmentType || "FULL_TIME",
      workMode: extras.workMode || "HYBRID",
      workLocation: extras.workLocation || "",
      shift: extras.shift || "General Shift",
      reportingManager: extras.reportingManager || "",
      probationStatus: extras.probationStatus || "CONFIRMED",
      emergencyContact: extras.emergencyContact || "",
      hrNotes: extras.hrNotes || "",
    });
  }, [member, reset]);

  const watchedRole = watch("role");
  const watchedReportingManager = watch("reportingManager");
  const watchedStatus = watch("status");
  const watchedWorkMode = watch("workMode");
  const watchedEmploymentType = watch("employmentType");
  const watchedProbationStatus = watch("probationStatus");
  const watchedSkills = watch("skills");

  const reportingManagerOptions = useMemo(() => {
    const superAdmins = team.filter((item) => item.role === "SUPER_ADMIN");
    if (watchedRole === "SUPER_ADMIN") {
      return [] as string[];
    }
    if (watchedRole === "OWNER" || watchedRole === "ADMIN" || watchedRole === "MANAGER") {
      return superAdmins
        .filter((item) => item.id !== member?.id)
        .map(managerDisplayName);
    }
    return team
      .filter((item) => item.id !== member?.id)
      .filter((item) => ROLE_PRIORITY[item.role] > ROLE_PRIORITY[watchedRole] && ROLE_PRIORITY[item.role] >= ROLE_PRIORITY.MANAGER)
      .map(managerDisplayName);
  }, [team, member?.id, watchedRole]);

  useEffect(() => {
    if (!isEditing) return;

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
  }, [isEditing, watchedRole, watchedReportingManager, reportingManagerOptions, setValue]);

  const updateMutation = useMutation({
    mutationFn: async (values: EditEmployeeFormValues) => {
      if (!member) throw new Error("Member not found");
      const payload = {
        name: values.fullName,
        email: values.workEmail,
        avatarUrl: values.avatarUrl || undefined,
        role: values.role,
        status: values.status,
        joinedAt: new Date(values.dateOfJoining || member.joinedAt).toISOString(),
        department: values.department || undefined,
        designation: values.designation || undefined,
        skills: values.skills,
        clBalance: Number(values.clBalance) || 0,
        elBalance: Number(values.elBalance) || 0,
      };
      await api.patch(`/users/${member.id}`, payload);
      return values;
    },
    onSuccess: (values) => {
      if (!member) return;
      const nextExtras: EmployeeExtraProfile = {
        phoneNumber: values.phoneNumber,
        employmentType: values.employmentType,
        workMode: values.workMode,
        workLocation: values.workLocation,
        shift: values.shift,
        reportingManager: values.reportingManager,
        probationStatus: values.probationStatus,
        emergencyContact: values.emergencyContact,
        hrNotes: values.hrNotes,
      };
      setEmployeeExtra(member.id, nextExtras);
      setExtraProfile(nextExtras);
      queryClient.invalidateQueries({ queryKey: ["team"] });
      queryClient.invalidateQueries({ queryKey: ["team", "employee-details"] });
      toast({
        title: "Employee Updated",
        description: "Employee details saved successfully.",
      });
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error?.response?.data?.message || "Unable to update employee details.",
        variant: "destructive",
      });
    },
  });

  const analytics = useMemo(() => {
    if (!member) {
      return {
        assigned: 0,
        done: 0,
        inProgress: 0,
        review: 0,
        todo: 0,
        overdue: 0,
        completionRate: 0,
        recentTasks: [] as TaskRecord[],
      };
    }

    const now = new Date();
    const assignedTasks = tasks.filter((task) => task.assignee?.id === member.user.id);
    const done = assignedTasks.filter((task) => task.status === "DONE").length;
    const inProgress = assignedTasks.filter((task) => task.status === "IN_PROGRESS").length;
    const review = assignedTasks.filter((task) => task.status === "REVIEW").length;
    const todo = assignedTasks.filter((task) => task.status === "TODO").length;
    const overdue = assignedTasks.filter(
      (task) => !!task.dueDate && new Date(task.dueDate) < now && task.status !== "DONE",
    ).length;

    return {
      assigned: assignedTasks.length,
      done,
      inProgress,
      review,
      todo,
      overdue,
      completionRate: assignedTasks.length > 0 ? Math.round((done / assignedTasks.length) * 100) : 0,
      recentTasks: assignedTasks.slice(0, 6),
    };
  }, [member, tasks]);

  if (teamLoading || tasksLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading employee details...</div>;
  }

  if (!member) {
    return <div className="p-8 text-center text-muted-foreground">Employee not found.</div>;
  }

  const profile = member.user.employeeProfile;
  const initials = member.user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const onSubmit = (values: EditEmployeeFormValues) => {
    updateMutation.mutate(values);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground mb-2">
            <Link to="/team" className="underline underline-offset-4">Employees</Link> / {member.user.name}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">{member.user.name}</h1>
          <p className="text-muted-foreground mt-1">Employee profile, role details, leave balance, and performance analytics.</p>
        </div>
        <Button variant="outline" onClick={() => setIsEditing((prev) => !prev)}>
          {isEditing ? "Close Edit" : "Edit Employee"}
        </Button>
      </div>

      {isEditing && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Employee Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input {...register("fullName", { required: true })} />
                </div>
                <div className="space-y-2">
                  <Label>Work Email</Label>
                  <Input type="email" {...register("workEmail", { required: true })} />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select onValueChange={(v) => setValue("role", v as Role)} value={watchedRole}>
                    <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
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
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select onValueChange={(v) => setValue("status", v as UserStatus)} value={watchedStatus}>
                    <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INVITED">Invited</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                      <SelectItem value="SUSPENDED">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Date of Joining</Label>
                  <Input type="date" {...register("dateOfJoining")} />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input {...register("phoneNumber")} />
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Input {...register("department")} />
                </div>
                <div className="space-y-2">
                  <Label>Designation</Label>
                  <Input {...register("designation")} />
                </div>
                <div className="space-y-2">
                  <Label>CL Balance</Label>
                  <Input type="number" min={0} step="0.5" {...register("clBalance", { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label>EL Balance</Label>
                  <Input type="number" min={0} step="0.5" {...register("elBalance", { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label>Employment Type</Label>
                  <Select onValueChange={(v) => setValue("employmentType", v as EmploymentType)} value={watchedEmploymentType}>
                    <SelectTrigger><SelectValue placeholder="Select employment type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FULL_TIME">Full Time</SelectItem>
                      <SelectItem value="PART_TIME">Part Time</SelectItem>
                      <SelectItem value="CONTRACT">Contract</SelectItem>
                      <SelectItem value="INTERN">Intern</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Work Mode</Label>
                  <Select onValueChange={(v) => setValue("workMode", v as WorkMode)} value={watchedWorkMode}>
                    <SelectTrigger><SelectValue placeholder="Select work mode" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WFO">WFO</SelectItem>
                      <SelectItem value="WFH">WFH</SelectItem>
                      <SelectItem value="HYBRID">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Work Location</Label>
                  <Input {...register("workLocation")} />
                </div>
                <div className="space-y-2">
                  <Label>Shift</Label>
                  <Input {...register("shift")} />
                </div>
                <div className="space-y-2">
                  <Label>Reporting Manager</Label>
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
                <div className="space-y-2">
                  <Label>Probation Status</Label>
                  <Select onValueChange={(v) => setValue("probationStatus", v as ProbationStatus)} value={watchedProbationStatus}>
                    <SelectTrigger><SelectValue placeholder="Select probation status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                      <SelectItem value="ON_PROBATION">On Probation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Emergency Contact</Label>
                  <Input {...register("emergencyContact")} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Skills</Label>
                  <SkillsMultiSelect
                    value={watchedSkills || []}
                    onChange={(next) => setValue("skills", next, { shouldDirty: true })}
                    placeholder="Select one or more skills"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Profile Photo URL</Label>
                  <Input {...register("avatarUrl")} placeholder="https://..." />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>HR Notes</Label>
                  <Textarea className="min-h-[120px]" {...register("hrNotes")} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <Avatar className="h-24 w-24 border">
              <AvatarImage src={member.user.avatarUrl || undefined} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-semibold mt-4">{member.user.name}</h2>
            <p className="text-sm text-muted-foreground">{profile?.designation || "Team Member"}</p>
            <Badge className={`mt-3 text-white border-0 ${roleBadgeColor(member.role)}`}>
              {member.role.replace("_", " ")}
            </Badge>
            <Badge variant={isDisabled ? "secondary" : "outline"} className="mt-2">
              {isDisabled ? "Disabled" : "Enabled"}
            </Badge>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Employee Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-2">
                <Mail className="h-3.5 w-3.5" />
                Work Email
              </p>
              <p className="font-medium">{member.user.email}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-2">
                <Phone className="h-3.5 w-3.5" />
                Phone Number
              </p>
              <p className="font-medium">{extraProfile.phoneNumber || "Not provided"}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5" />
                Department
              </p>
              <p className="font-medium">{profile?.department || "Not assigned"}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5" />
                Date of Joining
              </p>
              <p className="font-medium">{new Date(member.joinedAt).toLocaleDateString()}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground mb-1">Employee ID</p>
              <p className="font-medium">EMP-{member.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground mb-1">Employment Type</p>
              <p className="font-medium">{formatEmploymentType(extraProfile.employmentType || "FULL_TIME")}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground mb-1">CL Balance</p>
              <p className="font-medium">{profile?.clBalance ?? 0} days</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground mb-1">EL Balance</p>
              <p className="font-medium">{profile?.elBalance ?? 0} days</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>HR Employment Profile</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md border p-3">
            <p className="text-xs text-muted-foreground mb-1">Designation</p>
            <p className="font-medium">{profile?.designation || "Team Member"}</p>
          </div>
          <div className="rounded-md border p-3">
            <p className="text-xs text-muted-foreground mb-1">Department</p>
            <p className="font-medium">{profile?.department || "Not assigned"}</p>
          </div>
          <div className="rounded-md border p-3">
            <p className="text-xs text-muted-foreground mb-1">Reporting Manager</p>
            <p className="font-medium">{extraProfile.reportingManager || "Not assigned"}</p>
          </div>
          <div className="rounded-md border p-3">
            <p className="text-xs text-muted-foreground mb-1">Work Location</p>
            <p className="font-medium">{extraProfile.workLocation || "Not provided"}</p>
          </div>
          <div className="rounded-md border p-3">
            <p className="text-xs text-muted-foreground mb-1">Work Mode</p>
            <p className="font-medium">{extraProfile.workMode || "HYBRID"}</p>
          </div>
          <div className="rounded-md border p-3">
            <p className="text-xs text-muted-foreground mb-1">Shift</p>
            <p className="font-medium">{extraProfile.shift || "General Shift"}</p>
          </div>
          <div className="rounded-md border p-3">
            <p className="text-xs text-muted-foreground mb-1">Probation Status</p>
            <p className="font-medium">{extraProfile.probationStatus || "CONFIRMED"}</p>
          </div>
          <div className="rounded-md border p-3">
            <p className="text-xs text-muted-foreground mb-1">Emergency Contact</p>
            <p className="font-medium">{extraProfile.emergencyContact || "Not provided"}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills & Capability</CardTitle>
        </CardHeader>
        <CardContent>
          {profile?.skills && profile.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Badge key={skill} variant="secondary">{skill}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No skills added yet.</p>
          )}
        </CardContent>
      </Card>

      {extraProfile.hrNotes && (
        <Card>
          <CardHeader>
            <CardTitle>HR Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{extraProfile.hrNotes}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Performance Analytics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">Assigned Tasks</p>
              <p className="text-2xl font-semibold mt-1">{analytics.assigned}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-2xl font-semibold mt-1">{analytics.done}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">In Progress</p>
              <p className="text-2xl font-semibold mt-1">{analytics.inProgress}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">Review</p>
              <p className="text-2xl font-semibold mt-1">{analytics.review}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">To Do</p>
              <p className="text-2xl font-semibold mt-1">{analytics.todo}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">Overdue</p>
              <p className="text-2xl font-semibold mt-1">{analytics.overdue}</p>
            </div>
          </div>

          <div className="rounded-md border p-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <p className="font-medium">Completion Rate</p>
              <p className="text-muted-foreground">{analytics.completionRate}%</p>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary" style={{ width: `${analytics.completionRate}%` }} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assigned Tasks Snapshot</CardTitle>
        </CardHeader>
        <CardContent>
          {analytics.recentTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tasks assigned yet.</p>
          ) : (
            <div className="space-y-2">
              {analytics.recentTasks.map((task) => (
                <div key={task.id} className="rounded-md border p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-sm">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{task.project?.name || "Unlinked project"}</p>
                  </div>
                  <Badge variant="outline">{task.status.replace("_", " ")}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
