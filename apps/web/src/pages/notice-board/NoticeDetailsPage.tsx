import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BellRing, Paperclip, Send } from "lucide-react";
import { NoticeRecord } from "@/lib/notice-data";

export default function NoticeDetailsPage() {
  const { noticeId } = useParams();
  const { data: notice, isLoading } = useQuery<NoticeRecord | null>({
    queryKey: ["notice-board", noticeId],
    queryFn: async () => {
      if (!noticeId) return null;
      const res = await api.get(`/notice-board/${noticeId}`);
      const raw = res.data;
      if (!raw?.id) return null;
      return {
        id: raw.id,
        title: raw.title || "Untitled Notice",
        type: String(raw.type || "").toUpperCase().includes("POLICY")
          ? "Policy"
          : String(raw.type || "").toUpperCase().includes("ANNOUNCEMENT")
            ? "Announcement"
            : "General",
        priority: String(raw.type || "").toUpperCase().includes("URGENT") ? "High" : "Medium",
        status: "Published",
        author: raw.author?.name || "System",
        authorRole: "Admin",
        publishedAt: new Date(raw.createdAt || Date.now()).toLocaleDateString(),
        effectiveUntil: null,
        audience: "All Employees",
        tags: [],
        summary: (raw.content || "").slice(0, 140) || "No summary provided.",
        content: raw.content || "",
        attachments: [],
        engagement: {
          totalAudience: 0,
          viewed: 0,
          acknowledged: 0,
        },
      } as NoticeRecord;
    },
    enabled: !!noticeId,
  });

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading notice...</div>;
  }

  if (!notice) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Notice not found. <Link to="/notice-board" className="underline">Back to notice board</Link>
      </div>
    );
  }

  const pendingAck = Math.max(notice.engagement.totalAudience - notice.engagement.acknowledged, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-2">
            <Link to="/notice-board" className="underline underline-offset-4">Notice Board</Link> / {notice.id}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">{notice.title}</h1>
          <p className="text-muted-foreground mt-1">Notice details, reach, and acknowledgment tracking.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge>{notice.type}</Badge>
          <Badge variant="outline">{notice.priority} Priority</Badge>
          <Badge variant="secondary">{notice.status}</Badge>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Published</CardTitle></CardHeader>
          <CardContent><p className="font-semibold">{notice.publishedAt}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Audience</CardTitle></CardHeader>
          <CardContent><p className="font-semibold">{notice.audience}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Viewed</CardTitle></CardHeader>
          <CardContent><p className="font-semibold">{notice.engagement.viewed}/{notice.engagement.totalAudience}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Acknowledged</CardTitle></CardHeader>
          <CardContent><p className="font-semibold">{notice.engagement.acknowledged}</p></CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Notice Content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{notice.summary}</p>
            <div className="rounded-md border p-4 text-sm leading-relaxed">{notice.content}</div>
            <div className="flex flex-wrap gap-2">
              {notice.tags.map((tag) => (
                <Badge key={tag} variant="outline">#{tag}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Meta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p><span className="text-muted-foreground">Notice ID:</span> {notice.id}</p>
            <p><span className="text-muted-foreground">Author:</span> {notice.author}</p>
            <p><span className="text-muted-foreground">Role:</span> {notice.authorRole}</p>
            <p><span className="text-muted-foreground">Effective Until:</span> {notice.effectiveUntil || "Open ended"}</p>
            <Button className="w-full"><Send className="h-4 w-4 mr-2" /> Re-send Notice</Button>
            <Button variant="outline" className="w-full"><BellRing className="h-4 w-4 mr-2" /> Send Reminder</Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Attachments</CardTitle>
        </CardHeader>
        <CardContent>
          {notice.attachments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No attachments.</p>
          ) : (
            <div className="space-y-2">
              {notice.attachments.map((file) => (
                <div key={file.name} className="rounded-md border p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <Paperclip className="h-4 w-4 text-muted-foreground" />
                    <span>{file.name}</span>
                  </div>
                  <Badge variant="outline">{file.type} • {file.size}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Acknowledgment Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Total Audience</TableHead>
                  <TableHead>Viewed</TableHead>
                  <TableHead>Acknowledged</TableHead>
                  <TableHead className="text-right">Pending Acknowledgment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>{notice.engagement.totalAudience}</TableCell>
                  <TableCell>{notice.engagement.viewed}</TableCell>
                  <TableCell>{notice.engagement.acknowledged}</TableCell>
                  <TableCell className="text-right">{pendingAck}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
