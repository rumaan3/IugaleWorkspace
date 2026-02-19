import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Grid3X3, List, Pin, Plus } from "lucide-react";
import { CreateNoticeSheet } from "./CreateNoticeSheet";
import { NoticeRecord } from "@/lib/notice-data";

type ViewMode = "list" | "grid";

export default function NoticeBoardPage() {
    const navigate = useNavigate();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>("list");

    const { data: notices = [], isLoading } = useQuery<NoticeRecord[]>({
        queryKey: ["notice-board"],
        queryFn: async () => {
            const res = await api.get("/notice-board");
            const payload = Array.isArray(res.data) ? res.data : [];
            return payload.map((notice: any): NoticeRecord => ({
                // Normalize both enum-like and title-cased values coming from backend/UI submissions.
                id: notice.id,
                title: notice.title || "Untitled Notice",
                type: String(notice.type || "").toUpperCase().includes("POLICY")
                    ? "Policy"
                    : String(notice.type || "").toUpperCase().includes("ANNOUNCEMENT")
                        ? "Announcement"
                        : "General",
                priority: String(notice.type || "").toUpperCase().includes("URGENT") ? "High" : "Medium",
                status: "Published",
                author: notice.author?.name || "System",
                authorRole: "Admin",
                publishedAt: new Date(notice.createdAt || Date.now()).toLocaleDateString(),
                effectiveUntil: null,
                audience: "All Employees",
                tags: [],
                summary: (notice.content || "").slice(0, 140) || "No summary provided.",
                content: notice.content || "",
                attachments: [],
                engagement: {
                    totalAudience: 0,
                    viewed: 0,
                    acknowledged: 0,
                },
            }));
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Notice Board</h1>
                    <p className="text-muted-foreground">Company-wide announcements and updates.</p>
                </div>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Post Notice
                </Button>
            </div>

            <div className="flex items-center justify-end">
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
                <div className="p-8 text-center text-muted-foreground">Loading notices...</div>
            ) : viewMode === "list" ? (
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Author</TableHead>
                                <TableHead>Summary</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {notices.map((notice) => (
                                <TableRow key={notice.id} className="cursor-pointer" onClick={() => navigate(`/notice-board/${notice.id}`)}>
                                    <TableCell className="font-medium underline decoration-dotted underline-offset-4">{notice.title}</TableCell>
                                    <TableCell>
                                        <Badge variant={notice.type === "Policy" ? "destructive" : "secondary"}>
                                            {notice.type}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{notice.publishedAt}</TableCell>
                                    <TableCell>{notice.author}</TableCell>
                                    <TableCell className="max-w-[360px] truncate">{notice.summary}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {notices.map((notice) => (
                        <Card key={notice.id} className="relative cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/notice-board/${notice.id}`)}>
                            <Pin className="absolute top-4 right-4 h-4 w-4 text-muted-foreground rotate-45" />
                            <CardHeader>
                                <div className="flex items-center gap-2 mb-2">
                                    <Badge variant={notice.type === "Policy" ? "destructive" : "secondary"}>{notice.type}</Badge>
                                    <span className="text-xs text-muted-foreground">{notice.publishedAt}</span>
                                </div>
                                <CardTitle className="text-lg">{notice.title}</CardTitle>
                                <CardDescription>Posted by {notice.author}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm">{notice.summary}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <CreateNoticeSheet isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </div>
    );
}
