import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { AxiosError } from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function RegisterPage() {
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const registerMutation = useMutation({
        mutationFn: async () => {
            const res = await api.post("/auth/register", { name, email, password });
            return res.data;
        },
        onSuccess: (data) => {
            console.log("Register Success:", data);
            localStorage.setItem("token", data.access_token);
            navigate("/dashboard");
        },
        onError: (err: unknown) => {
            const error = err as AxiosError<{ message?: string | string[] }>;
            const message = error.response?.data?.message;
            if (Array.isArray(message)) {
                setError(message.join(", "));
                return;
            }
            if (typeof message === "string" && message.length > 0) {
                setError(message);
                return;
            }
            if (!error.response) {
                setError("Cannot reach API server on http://localhost:4000. Start backend and PostgreSQL.");
                return;
            }
            setError("Registration failed");
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        registerMutation.mutate();
    };

    return (
        <Card className="w-full max-w-md border-none shadow-none">
            <CardHeader>
                <CardTitle className="text-2xl">Create an account</CardTitle>
                <CardDescription>
                    Enter your email below to create your agency account.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
                {error && (
                    <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                        {error}
                    </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                            id="name"
                            type="text"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="m@example.com"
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
                    <Button className="w-full" type="submit" disabled={registerMutation.isPending}>
                        {registerMutation.isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Creating account...
                            </>
                        ) : (
                            "Create account"
                        )}
                    </Button>
                </form>
            </CardContent>
            <CardFooter>
                <div className="text-sm text-muted-foreground space-y-1">
                    <p>
                        Already have an account?{" "}
                        <Link to="/auth/login" className="underline text-primary hover:text-primary/80">
                            Login
                        </Link>
                    </p>
                    <p>
                        Client account?{" "}
                        <Link to="/auth/client-login" className="underline text-primary hover:text-primary/80">
                            Client Portal Login
                        </Link>
                    </p>
                </div>
            </CardFooter>
        </Card>
    );
}
