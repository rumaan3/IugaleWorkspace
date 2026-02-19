import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useMemo } from "react";

interface CreateTaskSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TenantUser {
  id: string;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
}

interface FlatUser {
  id: string;
  name: string | null;
  email: string;
}

interface ProjectOption {
  id: string;
  name: string;
}

interface ProjectsResponse {
  data: ProjectOption[];
}

interface UsersResponse {
  data: Array<TenantUser | FlatUser>;
}

interface CreateTaskFormValues {
  title: string;
  description: string;
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  assigneeId: string;
  dueDate: string;
  projectId: string;
}

export function CreateTaskSheet({ isOpen, onClose }: CreateTaskSheetProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateTaskFormValues>({
    defaultValues: {
      title: "",
      description: "",
      status: "TODO",
      priority: "MEDIUM",
      assigneeId: "unassigned",
      dueDate: "",
      projectId: "",
    },
  });

  const { data: rawUsers = [] } = useQuery<Array<TenantUser | FlatUser>>({
    queryKey: ["users", "options"],
    queryFn: async () => {
      const res = await api.get("/users");
      const payload = res.data as Array<TenantUser | FlatUser> | UsersResponse;
      if (Array.isArray(payload)) {
        return payload;
      }
      return payload.data ?? [];
    },
    enabled: isOpen,
  });

  const users = useMemo(
    () =>
      rawUsers
        .map((member) => {
          if (!member || typeof member !== "object") {
            return null;
          }
          if ("user" in member && member.user) {
            return {
              id: member.user.id,
              name: member.user.name,
              email: member.user.email,
            };
          }
          return member;
        })
        .filter((member): member is FlatUser => !!member && !!member.id),
    [rawUsers],
  );

  const createTaskMutation = useMutation({
    mutationFn: async (
      data: Omit<CreateTaskFormValues, "assigneeId" | "dueDate"> & {
        assigneeId: string | null;
        dueDate?: string;
      },
    ) => {
      await api.post("/tasks", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast({
        title: "Task Created",
        description: "New task has been added successfully.",
      });
      onClose();
      reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const watchedStatus = watch("status");
  const watchedPriority = watch("priority");
  const watchedAssigneeId = watch("assigneeId");

  const onSubmit = (data: CreateTaskFormValues) => {
    const payload: Omit<CreateTaskFormValues, "assigneeId" | "dueDate"> & {
      assigneeId: string | null;
      dueDate?: string;
    } = {
      ...data,
      assigneeId: data.assigneeId === "unassigned" ? null : data.assigneeId,
    };
    if (data.dueDate) {
      payload.dueDate = new Date(data.dueDate).toISOString();
    }
    createTaskMutation.mutate(payload);
  };

  const { data: projects = [] } = useQuery<ProjectOption[]>({
    queryKey: ["projects", "options"],
    queryFn: async () => {
      const res = await api.get("/projects");
      if (Array.isArray(res.data)) {
        return res.data as ProjectOption[];
      }
      const payload = res.data as ProjectsResponse;
      return payload.data ?? [];
    },
    enabled: isOpen,
  });

  const watchedProjectId = watch("projectId");

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Create New Task</SheetTitle>
                    <SheetDescription>Add a new task to your workflow.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input {...register('title', { required: "Title is required" })} className="font-medium text-lg" placeholder="Task title" />
                        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select
                                onValueChange={(v) => setValue('status', v as CreateTaskFormValues["status"])}
                                value={watchedStatus}
                            >
                                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="TODO">To Do</SelectItem>
                                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                    <SelectItem value="REVIEW">Review</SelectItem>
                                    <SelectItem value="DONE">Done</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Priority</Label>
                            <Select
                                onValueChange={(v) => setValue('priority', v as CreateTaskFormValues["priority"])}
                                value={watchedPriority}
                            >
                                <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="LOW">Low</SelectItem>
                                    <SelectItem value="MEDIUM">Medium</SelectItem>
                                    <SelectItem value="HIGH">High</SelectItem>
                                    <SelectItem value="URGENT">Urgent</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Project</Label>
                        <Select onValueChange={(v) => setValue('projectId', v)} value={watchedProjectId}>
                            <SelectTrigger><SelectValue placeholder="Select Project" /></SelectTrigger>
                            <SelectContent>
                                {projects.map((p) => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <input type="hidden" {...register('projectId', { required: "Project is required" })} />
                        {projects.length === 0 && <p className="text-sm text-yellow-600">No projects found. Create a project first.</p>}
                        {errors.projectId && <p className="text-sm text-destructive">{errors.projectId.message as string}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label>Assignee</Label>
                        <Select onValueChange={(v) => setValue('assigneeId', v)} value={watchedAssigneeId}>
                            <SelectTrigger><SelectValue placeholder="Select Assignee" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="unassigned">Unassigned</SelectItem>
                                {users.map((member) => (
                                    <SelectItem key={member.id} value={member.id}>
                                        {member.name || member.email}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea {...register('description')} className="min-h-[150px]" placeholder="Add a description..." />
                    </div>

                    <div className="space-y-2">
                        <Label>Due Date & Time</Label>
                        <Input type="datetime-local" {...register('dueDate')} />
                    </div>

                    <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={createTaskMutation.isPending}>
                            {createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
