/*! @license MIT | baseui-cn/empty-state | https://baseui-cn.com */
'use client';

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

function EmptyState({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-bcn="empty-state"
            data-slot="empty"
            className={cn(
                "flex wrap-anywhere w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border-dashed p-6 text-center text-balance",
                className,
            )}
            {...props}
        />
    );
}

function EmptyStateHeader({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-bcn="empty-state"
            data-slot="empty-header"
            className={cn("flex max-w-sm flex-col items-center gap-2", className)}
            {...props}
        />
    );
}

const emptyMediaVariants = cva(
    "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
    {
        variants: {
            variant: {
                default: "bg-transparent",
                icon: "bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-4",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    },
);

function EmptyStateMedia({
    className,
    variant = "default",
    ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
    return (
        <div
            data-bcn="empty-state"
            data-slot="empty-icon"
            data-variant={variant}
            className={cn(emptyMediaVariants({ variant, className }))}
            {...props}
        />
    );
}

function EmptyStateTitle({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-bcn="empty-state"
            data-slot="empty-title"
            className={cn("text-sm font-medium tracking-tight", className)}
            {...props}
        />
    );
}

function EmptyStateDescription({ className, ...props }: React.ComponentProps<"p">) {
    return (
        <div
            data-bcn="empty-state"
            data-slot="empty-description"
            className={cn(
                "text-muted-foreground [&>a:hover]:text-primary text-sm/relaxed [&>a]:underline [&>a]:underline-offset-4",
                className,
            )}
            {...props}
        />
    );
}

function EmptyStateContent({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-bcn="empty-state"
            data-slot="empty-content"
            className={cn(
                "flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-sm text-balance",
                className,
            )}
            {...props}
        />
    );
}

export {
    EmptyState,
    EmptyStateHeader,
    EmptyStateTitle,
    EmptyStateDescription,
    EmptyStateContent,
    EmptyStateMedia,
};
