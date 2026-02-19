import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { EditProfileSheet } from "./EditProfileSheet";
import { CURRENCY_OPTIONS, CurrencyCode, usePreferredCurrency } from "@/lib/currency";

export default function SettingsPage() {
    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [isSkillOpen, setIsSkillOpen] = useState(false);
    const [aiProvider, setAiProvider] = useState("OPENAI");
    const [textModel, setTextModel] = useState("gpt-4o");
    const [imageModel, setImageModel] = useState("gpt-image-1");
    const [videoModel, setVideoModel] = useState("sora");
    const [textModelName, setTextModelName] = useState("Report Writer");
    const [imageModelName, setImageModelName] = useState("Visual Analyst");
    const [videoModelName, setVideoModelName] = useState("Video Insights");
    const { currency, setCurrency } = usePreferredCurrency();

    const providerModels: Record<string, {
        text: Array<{ value: string; label: string }>;
        image: Array<{ value: string; label: string }>;
        video: Array<{ value: string; label: string }>;
    }> = {
        OPENAI: {
            text: [
                { value: "gpt-4o", label: "GPT-4o" },
                { value: "gpt-4.1-mini", label: "GPT-4.1 Mini" },
                { value: "gpt-4o-mini", label: "GPT-4o Mini" },
            ],
            image: [
                { value: "gpt-image-1", label: "GPT Image 1" },
                { value: "dall-e-3", label: "DALL-E 3" },
            ],
            video: [
                { value: "sora", label: "Sora" },
                { value: "sora-turbo", label: "Sora Turbo" },
            ],
        },
        ANTHROPIC: {
            text: [
                { value: "claude-3-7-sonnet", label: "Claude 3.7 Sonnet" },
                { value: "claude-3-5-sonnet", label: "Claude 3.5 Sonnet" },
            ],
            image: [
                { value: "stability-sdxl", label: "Stability SDXL" },
                { value: "flux-1-dev", label: "FLUX.1 Dev" },
            ],
            video: [
                { value: "runway-gen-3", label: "Runway Gen-3" },
                { value: "pika-2", label: "Pika 2" },
            ],
        },
        OLLAMA: {
            text: [
                { value: "llama3.1:70b", label: "Llama 3.1 70B" },
                { value: "mistral:latest", label: "Mistral Latest" },
            ],
            image: [
                { value: "sdxl", label: "SDXL" },
                { value: "sd-1.5", label: "Stable Diffusion 1.5" },
            ],
            video: [
                { value: "animatediff", label: "AnimateDiff" },
                { value: "modelscope-t2v", label: "ModelScope T2V" },
            ],
        },
        GROQ: {
            text: [
                { value: "llama-3.3-70b-versatile", label: "Llama 3.3 70B Versatile" },
                { value: "mixtral-8x7b-32768", label: "Mixtral 8x7B" },
            ],
            image: [
                { value: "flux-schnell", label: "FLUX Schnell" },
                { value: "sdxl", label: "SDXL" },
            ],
            video: [
                { value: "runway-gen-3", label: "Runway Gen-3" },
                { value: "pika-2", label: "Pika 2" },
            ],
        },
    };

    return (
        <div className="space-y-6 max-w-6xl">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground mt-1">Agency-level configuration and profile preferences (UI only).</p>
            </div>

            <Tabs defaultValue="profile" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="agency">Agency</TabsTrigger>
                    <TabsTrigger value="skills">Skills</TabsTrigger>
                    <TabsTrigger value="ai">AI Config</TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Profile</CardTitle>
                            <CardDescription>Manage your public profile and personal details.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center gap-6">
                                <Avatar className="h-20 w-20">
                                    <AvatarImage src="https://github.com/shadcn.png" />
                                    <AvatarFallback>JD</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-1">
                                    <h3 className="text-lg font-medium">John Doe</h3>
                                    <p className="text-sm text-muted-foreground">john.doe@example.com</p>
                                    <Button variant="outline" size="sm" onClick={() => setIsEditProfileOpen(true)}>Edit Profile</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Preferences</CardTitle>
                            <CardDescription>Customize your application experience.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label className="text-base">Email Notifications</Label>
                                    <p className="text-sm text-muted-foreground">Receive daily digests of activity.</p>
                                </div>
                                <Switch />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label className="text-base">Dark Mode</Label>
                                    <p className="text-sm text-muted-foreground">Toggle between light and dark themes.</p>
                                </div>
                                <Switch />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="agency" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Branding</CardTitle>
                            <CardDescription>Used in estimates, invoices, and client reports.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Agency Name</Label>
                                <Input defaultValue="Iugale Workflow" />
                            </div>
                            <div className="space-y-2">
                                <Label>Support Email</Label>
                                <Input defaultValue="hello@iugale.com" />
                            </div>
                            <div className="space-y-2">
                                <Label>Primary Color</Label>
                                <Input defaultValue="#3B82F6" />
                            </div>
                            <div className="space-y-2">
                                <Label>Tax Regime</Label>
                                <Input defaultValue="GST India (CGST / SGST / IGST)" />
                            </div>
                            <div className="space-y-2">
                                <Label>Default Currency</Label>
                                <Select value={currency} onValueChange={(value) => setCurrency(value as CurrencyCode)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CURRENCY_OPTIONS.map((option) => (
                                            <SelectItem key={option.code} value={option.code}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label>Document Footer</Label>
                                <Textarea defaultValue="Thank you for your business. Payment due within 15 days." />
                            </div>
                            <Button className="md:col-span-2 w-fit">Save Agency Settings</Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="skills" className="space-y-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Skills Taxonomy</CardTitle>
                                <CardDescription>Global skills used across employee, project, and task assignment.</CardDescription>
                            </div>
                            <Button onClick={() => setIsSkillOpen(true)}>+ Add Skill</Button>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="rounded-md border p-3">
                                <p className="text-sm font-medium">Marketing</p>
                                <div className="flex gap-2 mt-2 flex-wrap">
                                    <Badge variant="secondary">SMM</Badge>
                                    <Badge variant="secondary">Content Strategy</Badge>
                                    <Badge variant="secondary">Paid Ads</Badge>
                                </div>
                            </div>
                            <div className="rounded-md border p-3">
                                <p className="text-sm font-medium">SEO</p>
                                <div className="flex gap-2 mt-2 flex-wrap">
                                    <Badge variant="secondary">Technical SEO</Badge>
                                    <Badge variant="secondary">Link Building</Badge>
                                    <Badge variant="secondary">Content Writing</Badge>
                                </div>
                            </div>
                            <div className="rounded-md border p-3">
                                <p className="text-sm font-medium">Software</p>
                                <div className="flex gap-2 mt-2 flex-wrap">
                                    <Badge variant="secondary">React</Badge>
                                    <Badge variant="secondary">Node.js</Badge>
                                    <Badge variant="secondary">WordPress</Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="ai" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>AI Configuration</CardTitle>
                            <CardDescription>Configure provider + dedicated models for report generation by modality.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label>API Provider</Label>
                                <Select
                                    value={aiProvider}
                                    onValueChange={(value) => {
                                        setAiProvider(value);
                                        const firstTextModel = providerModels[value]?.text?.[0]?.value;
                                        const firstImageModel = providerModels[value]?.image?.[0]?.value;
                                        const firstVideoModel = providerModels[value]?.video?.[0]?.value;
                                        if (firstTextModel) setTextModel(firstTextModel);
                                        if (firstImageModel) setImageModel(firstImageModel);
                                        if (firstVideoModel) setVideoModel(firstVideoModel);
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="OPENAI">OpenAI</SelectItem>
                                        <SelectItem value="ANTHROPIC">Anthropic</SelectItem>
                                        <SelectItem value="OLLAMA">Ollama</SelectItem>
                                        <SelectItem value="GROQ">Groq</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label>API Base URL</Label>
                                <Input defaultValue="http://gpu-server:11434/api" />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label>API Key</Label>
                                <Input type="password" defaultValue="sk-********************************" />
                            </div>
                            <Button className="md:col-span-2 w-fit">Save AI Configuration</Button>
                        </CardContent>
                    </Card>

                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Text Model Box</CardTitle>
                                <CardDescription>Used for report narrative, summary, and recommendations.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="space-y-2">
                                    <Label>Model Name</Label>
                                    <Input
                                        value={textModelName}
                                        onChange={(event) => setTextModelName(event.target.value)}
                                        placeholder="e.g. SEO Report Writer"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Text Model</Label>
                                    <Select value={textModel} onValueChange={setTextModel}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {(providerModels[aiProvider]?.text || []).map((model) => (
                                                <SelectItem key={model.value} value={model.value}>
                                                    {model.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Image Model Box</CardTitle>
                                <CardDescription>Used for visual insight generation and creative analysis.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="space-y-2">
                                    <Label>Model Name</Label>
                                    <Input
                                        value={imageModelName}
                                        onChange={(event) => setImageModelName(event.target.value)}
                                        placeholder="e.g. Visual Performance Model"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Image Model</Label>
                                    <Select value={imageModel} onValueChange={setImageModel}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {(providerModels[aiProvider]?.image || []).map((model) => (
                                                <SelectItem key={model.value} value={model.value}>
                                                    {model.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Video Model Box</CardTitle>
                                <CardDescription>Used for reels/video reporting and performance interpretation.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="space-y-2">
                                    <Label>Model Name</Label>
                                    <Input
                                        value={videoModelName}
                                        onChange={(event) => setVideoModelName(event.target.value)}
                                        placeholder="e.g. Video Content Analyst"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Video Model</Label>
                                    <Select value={videoModel} onValueChange={setVideoModel}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {(providerModels[aiProvider]?.video || []).map((model) => (
                                                <SelectItem key={model.value} value={model.value}>
                                                    {model.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>

            <EditProfileSheet isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} />

            <Sheet open={isSkillOpen} onOpenChange={(open) => !open && setIsSkillOpen(false)}>
                <SheetContent>
                    <SheetHeader className="mb-6">
                        <SheetTitle>Add Skill</SheetTitle>
                        <SheetDescription>UI-only global skill creation popup.</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Skill Name</Label>
                            <Input placeholder="e.g. Conversion Copywriting" />
                        </div>
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Input placeholder="Marketing / SEO / Design / Software / AI / Management" />
                        </div>
                        <Button className="w-full">Create Skill</Button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
