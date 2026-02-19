import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Send } from "lucide-react";

interface CalendarContentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onDeleteEvent?: (itemId: string, reason: string) => void;
  onAddToTaskList?: (item: {
    id: string;
    title: string;
    start: Date;
    resource?: {
      description?: string;
      projectId?: string;
      projectName?: string;
      clientName?: string;
    };
  }) => void;
  item: {
    id: string;
    title: string;
    start: Date;
    end: Date;
    allDay?: boolean;
    type?: "event" | "task";
    resource?: {
      description?: string;
      projectId?: string;
      projectName?: string;
      clientName?: string;
    };
  } | null;
}

export function CalendarContentDrawer({
  isOpen,
  onClose,
  onDeleteEvent,
  onAddToTaskList,
  item,
}: CalendarContentDrawerProps) {
  const [isApprovalOpen, setIsApprovalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");
  const [title, setTitle] = useState(item?.title || "");
  const [platform, setPlatform] = useState("Instagram");
  const [caption, setCaption] = useState(item?.resource?.description || "");
  const [hashtags, setHashtags] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");

  useEffect(() => {
    if (!item) return;
    setTitle(item.title || "");
    setCaption(item.resource?.description || "");
    setPlatform("Instagram");
    setHashtags("");
    setAiPrompt("");
    setDeleteReason("");
    setIsDeleteOpen(false);
  }, [item]);

  if (!item) return null;

  const isSmmStyle = item.type !== "task";

  const handleAiGenerate = () => {
    const context = aiPrompt.trim().length > 0
      ? aiPrompt.trim()
      : `Use the scheduled image context for "${title || item.title}" and keep it brand aligned.`;
    const platformTag = platform.toLowerCase().replace(/[^a-z]/g, "");

    setCaption(
      `Launching ${title || item.title} on ${platform}. ${context} Keep the tone engaging and action-oriented.`,
    );
    setHashtags(`#${platformTag} #marketing #brandvoice #campaign #socialmedia`);
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <SheetContent
          className="w-[92vw] sm:w-[60vw] max-w-none overflow-y-auto"
          onInteractOutside={(event) => {
            event.preventDefault();
            onClose();
          }}
        >
          <SheetHeader className="mb-6">
            <SheetTitle>{item.title}</SheetTitle>
            <SheetDescription>
              PRD right-side overlay for calendar content workflows.
            </SheetDescription>
          </SheetHeader>

          {isSmmStyle ? (
            <Tabs defaultValue="edit" className="space-y-4">
              <TabsList>
                <TabsTrigger value="edit">Edit</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="approval">Approval</TabsTrigger>
              </TabsList>

              <TabsContent value="edit" className="space-y-4">
                <div className="space-y-2">
                  <Label>Post Title</Label>
                  <Input value={title} onChange={(event) => setTitle(event.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label>Platform</Label>
                  <Select value={platform} onValueChange={setPlatform}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                      <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                      <SelectItem value="X">X</SelectItem>
                      <SelectItem value="Reddit">Reddit</SelectItem>
                      <SelectItem value="Pinterest">Pinterest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Caption</Label>
                  <Textarea
                    placeholder="Draft social caption..."
                    value={caption}
                    onChange={(event) => setCaption(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Hashtags</Label>
                  <Input
                    placeholder="#marketing #brand #growth"
                    value={hashtags}
                    onChange={(event) => setHashtags(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Prompt / Context (optional)</Label>
                  <Textarea
                    placeholder="Add context for AI generation (campaign goal, audience, tone, CTA, etc.)..."
                    value={aiPrompt}
                    onChange={(event) => setAiPrompt(event.target.value)}
                  />
                </div>
                <div className="rounded-md border p-3 text-sm text-muted-foreground">
                  <p>Project: <span className="font-medium text-foreground">{item.resource?.projectName || "Not linked"}</span></p>
                  <p>Client: <span className="font-medium text-foreground">{item.resource?.clientName || "Not linked"}</span></p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={handleAiGenerate}>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate with AI
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      onAddToTaskList?.({
                        id: item.id,
                        title,
                        start: item.start,
                        resource: item.resource,
                      })
                    }
                  >
                    Add to Task List
                  </Button>
                  <Button variant="destructive" onClick={() => setIsDeleteOpen(true)}>
                    Delete
                  </Button>
                  <Button onClick={() => setIsApprovalOpen(true)}>
                    <Send className="h-4 w-4 mr-2" />
                    Send for Client Approval
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="preview" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <PreviewCard title="Instagram Feed" />
                  <PreviewCard title="Facebook Post" />
                  <PreviewCard title="LinkedIn Post" />
                  <PreviewCard title="Twitter / X" />
                </div>
              </TabsContent>

              <TabsContent value="approval" className="space-y-4">
                <div className="rounded-md border p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge>Pending Approval</Badge>
                    <span className="text-xs text-muted-foreground">Weekly Snapshot: Feb 24 - Mar 02</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Once approved, tasks are auto-generated in Kanban and locked into the delivery timeline.
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="space-y-4">
              <div className="rounded-md border p-4">
                <h3 className="font-medium mb-2">Task Details</h3>
                <p className="text-sm text-muted-foreground">{item.resource?.description || "No description available."}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start</Label>
                  <Input value={item.start.toLocaleString()} readOnly />
                </div>
                <div className="space-y-2">
                  <Label>End</Label>
                  <Input value={item.end.toLocaleString()} readOnly />
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Sheet open={isApprovalOpen} onOpenChange={(open) => !open && setIsApprovalOpen(false)}>
        <SheetContent
          onInteractOutside={(event) => {
            event.preventDefault();
            setIsApprovalOpen(false);
          }}
        >
          <SheetHeader className="mb-6">
            <SheetTitle>Client Approval Request</SheetTitle>
            <SheetDescription>UI-only popup for weekly/monthly calendar sign-off.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Approval Period</Label>
              <Input defaultValue="Weekly" />
            </div>
            <div className="space-y-2">
              <Label>Client Email</Label>
              <Input placeholder="client@company.com" />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea placeholder="Please review and approve this calendar..." />
            </div>
            <Button className="w-full">Send Approval Link</Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={isDeleteOpen} onOpenChange={(open) => !open && setIsDeleteOpen(false)}>
        <SheetContent
          onInteractOutside={(event) => {
            event.preventDefault();
            setIsDeleteOpen(false);
          }}
        >
          <SheetHeader className="mb-6">
            <SheetTitle>Delete Event</SheetTitle>
            <SheetDescription>Add a reason before deleting this calendar event.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Reason</Label>
              <Textarea
                placeholder="Why are you deleting this event?"
                value={deleteReason}
                onChange={(event) => setDeleteReason(event.target.value)}
              />
            </div>
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => {
                if (!item) return;
                onDeleteEvent?.(item.id, deleteReason);
                setIsDeleteOpen(false);
              }}
            >
              Confirm Delete
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function PreviewCard({ title }: { title: string }) {
  return (
    <div className="rounded-md border overflow-hidden">
      <div className="bg-muted px-3 py-2 text-sm font-medium">{title}</div>
      <div className="p-3 space-y-2">
        <div className="h-28 rounded-md bg-gradient-to-br from-slate-200 via-slate-100 to-white" />
        <p className="text-xs text-muted-foreground line-clamp-2">
          Platform preview mockup. Caption, hashtags, and creative update in real-time from the Edit tab.
        </p>
      </div>
    </div>
  );
}
