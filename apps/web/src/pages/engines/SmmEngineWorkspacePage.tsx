import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles } from "lucide-react";

function getNextVersionName(currentVersion: string): string {
  const numericWithMinor = /^(\d+)\.(\d+)$/;
  const simpleV = /^v(\d+)$/i;

  if (numericWithMinor.test(currentVersion)) {
    const [, major, minor] = currentVersion.match(numericWithMinor) || [];
    return `${Number(major)}.${Number(minor) + 1}`;
  }
  if (simpleV.test(currentVersion)) {
    const [, sequence] = currentVersion.match(simpleV) || [];
    return `v${Number(sequence) + 1}`;
  }
  return "v2";
}

export default function SmmEngineWorkspacePage() {
  const [searchParams] = useSearchParams();
  const requestedVersion = searchParams.get("version") || "v1";
  const [currentVersion, setCurrentVersion] = useState(requestedVersion);

  const saveNewVersion = () => {
    const nextVersion = getNextVersionName(currentVersion);
    setCurrentVersion(nextVersion);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">
            <Link to="/engines/smm" className="underline underline-offset-4">SMM Engine List</Link> / Workspace
          </p>
          <h1 className="text-3xl font-bold tracking-tight">SMM Engine</h1>
          <p className="text-muted-foreground mt-1">
            Generate social media content for client/project/platform with versioning.
          </p>
        </div>
        <Badge>{currentVersion}</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">SMM Brief</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Campaign Objective</Label>
            <Input placeholder="Lead generation / Brand awareness / Engagement..." />
          </div>
          <div className="space-y-2">
            <Label>Content Pillar</Label>
            <Input placeholder="Education / Product / Community / UGC..." />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Context / Prompt</Label>
            <Textarea placeholder="Give campaign context, audience, tone, and key product points..." />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">SMM Content Output</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Post Title</Label>
            <Input placeholder="Type title or generate..." />
          </div>
          <div className="space-y-2">
            <Label>Caption</Label>
            <Textarea className="min-h-[180px]" placeholder="Generated caption and messaging..." />
          </div>
          <div className="space-y-2">
            <Label>Hashtags</Label>
            <Input placeholder="#marketing #growth #brand #socialmedia" />
          </div>
          <div className="flex items-center gap-2">
            <Button>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate SMM Content with AI
            </Button>
            <Button variant="outline" onClick={saveNewVersion}>Save as New Version</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
