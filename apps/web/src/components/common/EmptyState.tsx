import { LucideIcon, Ghost } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
    icon?: LucideIcon;
}

export function EmptyState({
    title,
    description,
    actionLabel,
    onAction,
    icon: Icon = Ghost
}: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-center border rounded-lg bg-background/50 border-dashed">
            <div className="bg-muted/50 p-4 rounded-full mb-4">
                <Icon className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold tracking-tight mb-1">{title}</h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>
            {actionLabel && onAction && (
                <Button onClick={onAction}>
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
