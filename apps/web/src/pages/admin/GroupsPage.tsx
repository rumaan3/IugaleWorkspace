import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

import { Plus, Users } from "lucide-react";
import { CreateGroupSheet } from "./CreateGroupSheet";

interface ApiGroup {
    id: string;
    name: string;
    description?: string | null;
    members?: Array<{ id: string }>;
}

export default function GroupsPage() {
    const navigate = useNavigate();
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const { data: groups = [], isLoading } = useQuery<ApiGroup[]>({
        queryKey: ["groups"],
        queryFn: async () => {
            const res = await api.get("/groups");
            return Array.isArray(res.data) ? (res.data as ApiGroup[]) : [];
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Employee Groups</h1>
                    <p className="text-muted-foreground">Manage teams and access control lists.</p>
                </div>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Create Group
                </Button>
            </div>

            {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">Loading groups...</div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {groups.map((group) => (
                        <Card key={group.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/admin/groups/${group.id}`)}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-lg font-medium">{group.name}</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent className="mt-4">
                                <div className="text-2xl font-bold">{group.members?.length || 0} Members</div>
                                <p className="text-xs text-muted-foreground mt-1">{group.description || "No description"}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <CreateGroupSheet isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </div>
    );
}
