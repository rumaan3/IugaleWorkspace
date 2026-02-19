import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface ApiGroupMember {
  id: string;
  user?: {
    id?: string;
    name?: string | null;
    email?: string;
    employeeProfile?: {
      designation?: string | null;
      department?: string | null;
    } | null;
  } | null;
}

interface ApiGroup {
  id: string;
  name: string;
  description?: string | null;
  createdAt?: string;
  members?: ApiGroupMember[];
}

const DEFAULT_PERMISSIONS = [
  { module: "Projects", canView: true, canEdit: true, canApprove: false },
  { module: "Tasks", canView: true, canEdit: true, canApprove: true },
  { module: "Marketing Calendar", canView: true, canEdit: true, canApprove: true },
];

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const { data: group, isLoading } = useQuery<ApiGroup | null>({
    queryKey: ["groups", groupId],
    queryFn: async () => {
      if (!groupId) return null;
      const res = await api.get(`/groups/${groupId}`);
      return res.data as ApiGroup;
    },
    enabled: !!groupId,
  });

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading group...</div>;
  }

  if (!group) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Group not found. <Link to="/admin/groups" className="underline">Back to groups</Link>
      </div>
    );
  }

  const members = (group.members || []).map((member) => ({
    id: member.id,
    name: member.user?.name || "Unknown",
    email: member.user?.email || "-",
    designation: member.user?.employeeProfile?.designation || "Team Member",
    department: member.user?.employeeProfile?.department || "Unassigned",
    status: "ACTIVE",
    workMode: "HYBRID",
  }));
  const managers = members.slice(0, 1).map((member) => member.name);
  const owner = managers[0] || members[0]?.name || "Unassigned";
  const createdAt = group.createdAt ? new Date(group.createdAt).toLocaleDateString() : "-";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-2">
            <Link to="/admin/groups" className="underline underline-offset-4">Groups</Link> / {group.id}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">{group.name}</h1>
          <p className="text-muted-foreground mt-1">{group.description || "No group description provided."}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{members.length} Members</Badge>
          <Button variant="outline">Edit Group</Button>
          <Button>Add Member</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Owner</CardTitle></CardHeader>
          <CardContent><p className="font-semibold">{owner}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Managers</CardTitle></CardHeader>
          <CardContent><p className="font-semibold">{managers.length}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Projects</CardTitle></CardHeader>
          <CardContent><p className="font-semibold">0</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Created</CardTitle></CardHeader>
          <CardContent><p className="font-semibold">{createdAt}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Group Purpose</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed">
          {group.description || "Group purpose has not been defined yet."}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Work Mode</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">{member.name}</TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>{member.designation}</TableCell>
                    <TableCell>{member.department}</TableCell>
                    <TableCell>{member.workMode}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline">{member.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {members.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No members added yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Module</TableHead>
                  <TableHead>View</TableHead>
                  <TableHead>Edit</TableHead>
                  <TableHead className="text-right">Approve</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEFAULT_PERMISSIONS.map((permission) => (
                  <TableRow key={permission.module}>
                    <TableCell>{permission.module}</TableCell>
                    <TableCell>{permission.canView ? "Yes" : "No"}</TableCell>
                    <TableCell>{permission.canEdit ? "Yes" : "No"}</TableCell>
                    <TableCell className="text-right">{permission.canApprove ? "Yes" : "No"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
