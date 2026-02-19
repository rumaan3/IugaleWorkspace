import { Outlet } from "react-router-dom";

export default function AuthLayout() {
    return (
        <div className="flex min-h-screen">
            {/* Left: Branding & Visuals */}
            <div className="hidden w-1/2 bg-zinc-900 lg:flex items-center justify-center p-12">
                <div className="max-w-md space-y-4 text-white">
                    <div className="flex items-center gap-2 mb-8">
                        <div className="h-10 w-10 bg-primary/20 rounded-xl border border-primary/50 flex items-center justify-center">
                            <div className="h-4 w-4 bg-primary rounded-full animate-pulse" />
                        </div>
                        <h1 className="text-2xl font-bold tracking-tighter">Iugale Workflow</h1>
                    </div>
                    <blockquote className="space-y-2">
                        <p className="text-lg">
                            &ldquo;This library has saved me countless hours of work and
                            helped me deliver stunning designs to my clients faster than
                            ever before.&rdquo;
                        </p>
                        <footer className="text-sm italic text-zinc-400">Deepak</footer>
                    </blockquote>
                </div>
            </div>

            {/* Right: Form Content */}
            <div className="flex w-full items-center justify-center bg-background lg:w-1/2">
                <Outlet />
            </div>
        </div>
    );
}
