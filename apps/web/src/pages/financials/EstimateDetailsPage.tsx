import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";
import {
  EstimateRecord,
  EstimateStatus,
  EstimateVersion,
  createNewEstimateVersion,
  getEstimateRecordById,
  getLatestVersion,
  updateEstimateVersion,
} from "@/lib/estimate-store";
import { Bold, Italic, List, ListOrdered, Mail, Save } from "lucide-react";

const STATUS_OPTIONS: EstimateStatus[] = ["DRAFT", "SENT", "APPROVED", "REJECTED"];

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 border rounded-md p-2">
        <Button type="button" variant="ghost" size="sm" onClick={() => document.execCommand("bold")}>
          <Bold className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => document.execCommand("italic")}>
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => document.execCommand("insertUnorderedList")}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => document.execCommand("insertOrderedList")}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
      </div>
      <div
        contentEditable
        suppressContentEditableWarning
        className="min-h-[280px] rounded-md border p-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        dangerouslySetInnerHTML={{ __html: value }}
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
      />
    </div>
  );
}

export default function EstimateDetailsPage() {
  const { estimateId } = useParams();
  const { toast } = useToast();

  const [record, setRecord] = useState<EstimateRecord | null>(null);
  const [selectedVersionId, setSelectedVersionId] = useState("");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftAmount, setDraftAmount] = useState("0");
  const [draftStatus, setDraftStatus] = useState<EstimateStatus>("DRAFT");
  const [draftContent, setDraftContent] = useState("<p></p>");
  const [recipientEmail, setRecipientEmail] = useState("");
  const { currency, symbol } = usePreferredCurrency();

  const refreshRecord = () => {
    if (!estimateId) return;
    const next = getEstimateRecordById(estimateId);
    setRecord(next);
  };

  useEffect(() => {
    refreshRecord();
  }, [estimateId]);

  const latestVersion = useMemo(() => {
    if (!record || record.versions.length === 0) return null;
    return getLatestVersion(record);
  }, [record]);

  const selectedVersion = useMemo<EstimateVersion | null>(() => {
    if (!record) return null;
    return record.versions.find((item) => item.id === selectedVersionId) || latestVersion;
  }, [record, selectedVersionId, latestVersion]);

  useEffect(() => {
    if (!record) return;
    if (!selectedVersionId && latestVersion) {
      setSelectedVersionId(latestVersion.id);
      setRecipientEmail(record.clientEmail || "");
    }
  }, [record, selectedVersionId, latestVersion]);

  useEffect(() => {
    if (!selectedVersion) return;
    setDraftTitle(selectedVersion.title || "");
    setDraftAmount(String(selectedVersion.amount || 0));
    setDraftStatus(selectedVersion.status || "DRAFT");
    setDraftContent(selectedVersion.content || "<p></p>");
  }, [selectedVersion?.id]);

  const saveCurrentVersion = () => {
    if (!record || !selectedVersion) return;
    const updated = updateEstimateVersion(record.id, selectedVersion.id, {
      title: draftTitle,
      content: draftContent,
      amount: Number(draftAmount) || 0,
      status: draftStatus,
    });
    if (!updated) return;
    setRecord(updated);
    toast({
      title: "Estimate Saved",
      description: `${record.estimateNumber} v${selectedVersion.version} saved successfully.`,
    });
  };

  const saveAsNewVersion = () => {
    if (!record || !selectedVersion) return;
    const created = createNewEstimateVersion(record.id, selectedVersion.id);
    if (!created) return;
    const updated = updateEstimateVersion(record.id, created.version.id, {
      title: draftTitle,
      content: draftContent,
      amount: Number(draftAmount) || 0,
      status: draftStatus,
    });
    if (!updated) return;
    setRecord(updated);
    setSelectedVersionId(created.version.id);
    toast({
      title: "New Version Created",
      description: `${record.estimateNumber} v${created.version.version} is now the latest version.`,
    });
  };

  const shareToEmail = () => {
    if (!record || !selectedVersion) return;
    if (!recipientEmail) {
      toast({
        title: "Recipient Missing",
        description: "Enter an email address before sharing.",
        variant: "destructive",
      });
      return;
    }
    const subject = encodeURIComponent(
      `${record.estimateNumber} v${selectedVersion.version} - ${draftTitle || "Estimate Draft"}`,
    );
    const body = encodeURIComponent(
      [
        `Hello,`,
        "",
        `Please review estimate ${record.estimateNumber} version v${selectedVersion.version}.`,
        "",
        `Client: ${record.clientName}`,
        `Amount: ${formatCurrency(Number(draftAmount) || 0, currency)}`,
        `Status: ${draftStatus}`,
        "",
        `Summary:`,
        `${stripHtml(draftContent)}`,
        "",
        "Regards,",
        "Iugale Team",
      ].join("\n"),
    );
    window.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
    toast({
      title: "Email Draft Opened",
      description: `Prefilled email opened for ${recipientEmail}.`,
    });
  };

  if (!record || !selectedVersion || !latestVersion) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Estimate not found. <Link to="/financials/estimates" className="underline">Back to estimates</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          <Link to="/financials/estimates" className="underline underline-offset-4">Estimates</Link> / {record.estimateNumber}
        </p>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{record.estimateNumber}</h1>
            <p className="text-muted-foreground mt-1">Estimate editor page with version history and email sharing.</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{record.clientName}</Badge>
            <Badge>v{latestVersion.version} (Latest)</Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Versions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {record.versions
              .slice()
              .sort((a, b) => b.version - a.version)
              .map((version) => (
                <button
                  key={version.id}
                  type="button"
                  className={`w-full rounded-md border px-3 py-2 text-left text-sm ${
                    version.id === selectedVersion.id ? "border-primary bg-primary/5" : ""
                  }`}
                  onClick={() => setSelectedVersionId(version.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">v{version.version}</span>
                    {version.version === latestVersion.version && <Badge variant="outline">Latest</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(version.updatedAt).toLocaleString()}
                  </p>
                </button>
              ))}
            <Button className="w-full mt-3" variant="outline" onClick={saveAsNewVersion}>
              Save as New Version
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Estimate Editor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Client</Label>
                  <Input value={record.clientName} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input
                    type="number"
                    value={draftAmount}
                    onChange={(event) => setDraftAmount(event.target.value)}
                    placeholder={`${symbol}0.00`}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={draftStatus} onValueChange={(value: EstimateStatus) => setDraftStatus(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Text Editor</Label>
                <RichTextEditor value={draftContent} onChange={setDraftContent} />
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" onClick={saveAsNewVersion}>Save as New Version</Button>
                <Button onClick={saveCurrentVersion}>
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Share Estimate via Email</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Recipient Email</Label>
                <Input
                  type="email"
                  placeholder="client@company.com"
                  value={recipientEmail}
                  onChange={(event) => setRecipientEmail(event.target.value)}
                />
              </div>
              <Button onClick={shareToEmail}>
                <Mail className="h-4 w-4 mr-2" />
                Share to Email
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
