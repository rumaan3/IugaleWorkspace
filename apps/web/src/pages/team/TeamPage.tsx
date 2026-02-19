import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { readDisabledEmployeeIds, writeDisabledEmployeeIds } from "@/lib/employee-config";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BadgeCheck, Building2, Grid3X3, List, Mail, Search, Users } from "lucide-react";
import { CreateTeamMemberSheet } from "./CreateTeamMemberSheet";

type ViewMode = "list" | "grid";
type EmployeeTab = "ENABLED" | "DISABLED";

interface TeamMember {
    id: string;
    role: string;
    joinedAt: string;
    status?: string;
    user: {
        id: string;
        name: string;
        email: string;
        avatarUrl: string | null;
        employeeProfile: {
            designation: string;
            department: string;
            skills: string[];
        } | null;
    };
}

interface UsersResponse {
    data: TeamMember[];
}

export default function TeamPage() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>("list");
    const [tab, setTab] = useState<EmployeeTab>("ENABLED");
    const [departmentFilter, setDepartmentFilter] = useState("ALL");
    const [disabledEmployeeIds, setDisabledEmployeeIds] = useState<string[]>(() =>
        readDisabledEmployeeIds(),
    );

    const { data: team = [], isLoading } = useQuery<TeamMember[]>({
        queryKey: ["team"],
        queryFn: async () => {
            const res = await api.get("/users");
            const payload = res.data as TeamMember[] | UsersResponse;
            if (Array.isArray(payload)) return payload;
            return payload.data || [];
        },
    });

    const filteredTeam = useMemo(() => {
        const lowered = searchQuery.toLowerCase();

        return team.filter((member) =>
            {
                const isDisabled = disabledEmployeeIds.includes(member.id);
                const tabMatch = tab === "ENABLED" ? !isDisabled : isDisabled;
                const department = member.user.employeeProfile?.department || "Unassigned";
                const departmentMatch = departmentFilter === "ALL" || department === departmentFilter;
                const searchMatch =
                    member.user.name.toLowerCase().includes(lowered) ||
                    member.user.email.toLowerCase().includes(lowered) ||
                    (member.user.employeeProfile?.designation || "").toLowerCase().includes(lowered);
                return tabMatch && departmentMatch && searchMatch;
            },
        );
    }, [team, searchQuery, disabledEmployeeIds, tab, departmentFilter]);

    const departmentOptions = useMemo(() => {
        const values = new Set<string>();
        team.forEach((member) => {
            values.add(member.user.employeeProfile?.department || "Unassigned");
        });
        return Array.from(values).sort((a, b) => a.localeCompare(b));
    }, [team]);

    useEffect(() => {
        writeDisabledEmployeeIds(disabledEmployeeIds);
    }, [disabledEmployeeIds]);

    useEffect(() => {
        if (departmentFilter !== "ALL" && !departmentOptions.includes(departmentFilter)) {
            setDepartmentFilter("ALL");
        }
    }, [departmentFilter, departmentOptions]);

    const toggleEmployeeStatus = (memberId: string) => {
        setDisabledEmployeeIds((prev) =>
            prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId],
        );
    };

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case "SUPER_ADMIN":
                return "bg-red-500 hover:bg-red-600";
            case "OWNER":
                return "bg-purple-500 hover:bg-purple-600";
            case "ADMIN":
                return "bg-blue-500 hover:bg-blue-600";
            case "MANAGER":
                return "bg-green-500 hover:bg-green-600";
            case "CLIENT":
                return "bg-orange-500 hover:bg-orange-600";
            default:
                return "bg-gray-500 hover:bg-gray-600";
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Employees</h1>
                    <p className="text-muted-foreground mt-1">Meet your team members and manage roles</p>
                </div>
                <Button className="gap-2" onClick={() => setIsCreateOpen(true)}>
                    <Users className="h-4 w-4" />
                    Add Team Member
                </Button>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <Button
                        variant={tab === "ENABLED" ? "default" : "outline"}
                        onClick={() => setTab("ENABLED")}
                    >
                        Enabled
                    </Button>
                    <Button
                        variant={tab === "DISABLED" ? "default" : "outline"}
                        onClick={() => setTab("DISABLED")}
                    >
                        Disabled
                    </Button>
                </div>

                <div className="w-[220px]">
                    <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder="Filter by department" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Departments</SelectItem>
                            {departmentOptions.map((department) => (
                                <SelectItem key={department} value={department}>
                                    {department}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search team members..."
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        className="pl-9"
                    />
                </div>
                <div className="flex items-center gap-1 border rounded-md p-1">
                    <Button
                        variant={viewMode === "grid" ? "secondary" : "ghost"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => setViewMode("grid")}
                    >
                        <Grid3X3 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant={viewMode === "list" ? "secondary" : "ghost"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => setViewMode("list")}
                    >
                        <List className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center p-8">Loading team...</div>
            ) : filteredTeam.length === 0 ? (
                <div className="text-muted-foreground text-sm">
                    {tab === "ENABLED" ? "No enabled employees found." : "No disabled employees found."}
                </div>
            ) : viewMode === "list" ? (
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Employee</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Department</TableHead>
                                <TableHead>Designation</TableHead>
                                <TableHead>Skills</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Role</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredTeam.map((member) => {
                                const isDisabled = disabledEmployeeIds.includes(member.id);
                                return (
                                <TableRow
                                    key={member.id}
                                    className="cursor-pointer hover:bg-muted/30"
                                    onClick={() => navigate(`/team/${member.id}`)}
                                >
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-8 w-8 border border-border">
                                                <AvatarImage src={member.user.avatarUrl || undefined} />
                                                <AvatarFallback>
                                                    {member.user.name
                                                        .split(" ")
                                                        .map((name) => name[0])
                                                        .join("")
                                                        .toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="font-medium">{member.user.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{member.user.email}</TableCell>
                                    <TableCell>{member.user.employeeProfile?.department || "-"}</TableCell>
                                    <TableCell>{member.user.employeeProfile?.designation || "Team Member"}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1.5 max-w-[240px]">
                                            {(member.user.employeeProfile?.skills || []).slice(0, 3).map((skill) => (
                                                <Badge key={skill} variant="secondary" className="text-xs font-normal">
                                                    {skill}
                                                </Badge>
                                            ))}
                                            {(member.user.employeeProfile?.skills || []).length > 3 && (
                                                <Badge variant="outline" className="text-xs font-normal">
                                                    +{(member.user.employeeProfile?.skills || []).length - 3}
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={isDisabled ? "secondary" : "outline"}>
                                            {isDisabled ? "Disabled" : "Enabled"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge className={`${getRoleBadgeColor(member.role)} text-white border-0`}>
                                            {member.role.replace("_", " ")}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            size="sm"
                                            variant={isDisabled ? "outline" : "destructive"}
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                toggleEmployeeStatus(member.id);
                                            }}
                                        >
                                            {isDisabled ? "Enable" : "Disable"}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredTeam.map((member) => {
                        const isDisabled = disabledEmployeeIds.includes(member.id);
                        return (
                        <Card
                            key={member.id}
                            className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                            onClick={() => navigate(`/team/${member.id}`)}
                        >
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <Avatar className="h-12 w-12 border-2 border-primary/10">
                                        <AvatarImage src={member.user.avatarUrl || undefined} />
                                        <AvatarFallback>
                                            {member.user.name.split(" ").map((n) => n[0]).join("").toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <Badge className={`${getRoleBadgeColor(member.role)} text-white border-0`}>
                                        {member.role.replace("_", " ")}
                                    </Badge>
                                </div>

                                <div className="mb-4">
                                    <h3 className="font-semibold text-lg">{member.user.name}</h3>
                                    <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-1">
                                        <BadgeCheck className="h-3.5 w-3.5 text-primary" />
                                        {member.user.employeeProfile?.designation || "Team Member"}
                                    </p>
                                </div>

                                <div className="space-y-2 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4" />
                                        <span className="truncate">{member.user.email}</span>
                                    </div>
                                    {member.user.employeeProfile?.department && (
                                        <div className="flex items-center gap-2">
                                            <Building2 className="h-4 w-4" />
                                            <span>{member.user.employeeProfile.department}</span>
                                        </div>
                                    )}
                                </div>

                                {member.user.employeeProfile?.skills && member.user.employeeProfile.skills.length > 0 && (
                                    <div className="mt-4 pt-4 border-t flex flex-wrap gap-1.5">
                                        {member.user.employeeProfile.skills.slice(0, 3).map((skill) => (
                                            <Badge key={skill} variant="secondary" className="text-xs font-normal">
                                                {skill}
                                            </Badge>
                                        ))}
                                        {member.user.employeeProfile.skills.length > 3 && (
                                            <Badge variant="outline" className="text-xs font-normal">
                                                +{member.user.employeeProfile.skills.length - 3}
                                            </Badge>
                                        )}
                                    </div>
                                )}

                                <div className="mt-4 pt-4 border-t flex items-center justify-between">
                                    <Badge variant={isDisabled ? "secondary" : "outline"}>
                                        {isDisabled ? "Disabled" : "Enabled"}
                                    </Badge>
                                    <Button
                                        size="sm"
                                        variant={isDisabled ? "outline" : "destructive"}
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            toggleEmployeeStatus(member.id);
                                        }}
                                    >
                                        {isDisabled ? "Enable" : "Disable"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                        );
                    })}
                </div>
            )}

            <CreateTeamMemberSheet isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </div>
    );
}
