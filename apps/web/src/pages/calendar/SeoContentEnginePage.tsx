import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles } from "lucide-react";

export default function SeoContentEnginePage() {
  const [version] = useState("v3 (Current Draft)");

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SEO Content Engine</h1>
          <p className="text-muted-foreground mt-1">
            PRD section 4.8.4/4.8.5 non-functional UI with versioning + approval workflow.
          </p>
        </div>
        <Badge>{version}</Badge>
      </div>

      <Tabs defaultValue="editor" className="space-y-4">
        <TabsList>
          <TabsTrigger value="editor">Editor</TabsTrigger>
          <TabsTrigger value="serp">SERP Preview</TabsTrigger>
          <TabsTrigger value="approval">Approval Pipeline</TabsTrigger>
        </TabsList>

        <TabsContent value="editor" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Article Metadata</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Primary Keyword</Label>
                <Input defaultValue="ai marketing automation" />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input defaultValue="ai-marketing-automation-guide-2026" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>SEO Title</Label>
                <Input defaultValue="AI Marketing Automation Guide for 2026 | Acme Growth" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Meta Description</Label>
                <Textarea defaultValue="Learn practical AI marketing automation strategies, tools, and workflows to scale campaigns in 2026." />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Content Body</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea className="min-h-[280px]" defaultValue={"# Intro\n\nDraft blog content with sections, CTAs, and internal links.\n\n## Strategy\n\n- Build workflows\n- Define audience segments\n- Measure performance\n"} />
              <div className="flex items-center gap-2">
                <Button variant="outline">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate with AI
                </Button>
                <Button variant="outline">Save as New Version</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="serp">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Google SERP Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-xs text-green-700">https://acmegrowth.com/blog/ai-marketing-automation-guide-2026</p>
              <p className="text-blue-700 text-lg leading-tight">AI Marketing Automation Guide for 2026 | Acme Growth</p>
              <p className="text-sm text-muted-foreground">
                Learn practical AI marketing automation strategies, tools, and workflows to scale campaigns in 2026.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approval">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Client Approval Lifecycle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-md border p-3">Draft Created → Internal Review</div>
              <div className="rounded-md border p-3">Sent to Client → Pending Feedback</div>
              <div className="rounded-md border p-3">Approved → Move to Calendar Slot</div>
              <div className="rounded-md border p-3">Calendar Approved → Task Auto-Created</div>
              <Button className="w-full mt-2">Send Current Version for Approval</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

