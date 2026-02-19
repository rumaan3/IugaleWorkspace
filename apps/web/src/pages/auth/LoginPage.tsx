import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LoginPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [employeeId, setEmployeeId] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const loginMutation = useMutation({
        mutationFn: async (payload: { email: string; password: string }) => {
            const res = await api.post("/auth/login", payload);
            return res.data;
        },
        onSuccess: (data) => {
            localStorage.setItem("token", data.access_token);
            navigate("/dashboard");
        },
        onError: (err: any) => {
            setError(err.response?.data?.message || "Login failed");
        },
    });

    const handleEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        loginMutation.mutate({ email, password });
    };

    const handleEmployeeIdSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("Employee ID login is a UI preview in this build. Use Email Login for now.");
    };

    return (
        <Card className="w-full max-w-md border-none shadow-none">
            <CardHeader>
                <CardTitle className="text-2xl">Employee Login</CardTitle>
                <CardDescription>
                    Sign in with email or employee ID to access your agency workspace.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
                {error && (
                    <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                        {error}
                    </div>
                )}

                <Tabs defaultValue="email" className="space-y-4">
                    <TabsList className="grid grid-cols-2 w-full">
                        <TabsTrigger value="email">Email Login</TabsTrigger>
                        <TabsTrigger value="employee-id">Employee ID</TabsTrigger>
                    </TabsList>

                    <TabsContent value="email">
                        <form onSubmit={handleEmailSubmit} className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <Button className="w-full" type="submit" disabled={loginMutation.isPending}>
                                {loginMutation.isPending ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Signing in...
                                    </>
                                ) : (
                                    "Sign in"
                                )}
                            </Button>
                        </form>
                    </TabsContent>

                    <TabsContent value="employee-id">
                        <form onSubmit={handleEmployeeIdSubmit} className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="employeeId">Employee ID</Label>
                                <Input
                                    id="employeeId"
                                    type="text"
                                    placeholder="e.g. EMP-001"
                                    value={employeeId}
                                    onChange={(e) => setEmployeeId(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="employeePassword">Password</Label>
                                <Input
                                    id="employeePassword"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <Button className="w-full" type="submit">
                                Preview Employee ID Login
                            </Button>
                        </form>
                    </TabsContent>
                </Tabs>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-2">
                <div className="text-sm text-muted-foreground">
                    Don&apos;t have an account?{" "}
                    <Link to="/auth/register" className="underline text-primary hover:text-primary/80">
                        Register
                    </Link>
                </div>
                <div className="text-sm text-muted-foreground">
                    Client access?{" "}
                    <Link to="/auth/client-login" className="underline text-primary hover:text-primary/80">
                        Open Client Portal Login
                    </Link>
                </div>
            </CardFooter>
        </Card>
    );
}
