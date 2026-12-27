/*! @license MIT | baseui-cn/badge | https://baseui-cn.com */
import { mergeProps } from "@base-ui/react"
import { useRender } from "@base-ui/react/use-render"

import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "box-border inline-flex h-5.5 w-fit shrink-0 items-center justify-center gap-1 rounded-[max(0px,calc(var(--radius)-2px))] border border-transparent bg-primary px-[calc(--spacing(2)-1px)] text-xs/4 font-medium whitespace-nowrap text-primary-foreground transition-[background-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none [&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] [@media(hover:hover)]:[&:is(a,button,[role=button]):not(:disabled,[aria-disabled=true],[data-disabled]):hover]:brightness-96 [&:is(:disabled,[aria-disabled=true],[data-disabled])]:border-border [&:is(:disabled,[aria-disabled=true],[data-disabled])]:bg-muted [&:is(:disabled,[aria-disabled=true],[data-disabled])]:text-muted-foreground",
  {
    variants: {
      variant: {
        default: "",
        primary: "",
        "primary-outline":
          "border-primary bg-transparent text-primary [&:is([data-open],[data-popup-open],[data-state=open])]:bg-accent",
        secondary: "bg-muted text-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "border-border bg-transparent text-foreground",
        ghost:
          "bg-transparent text-foreground [@media(hover:hover)]:[&:is(a,button,[role=button]):not(:disabled,[aria-disabled=true],[data-disabled]):hover]:bg-muted",
        success: "bg-success text-success-foreground",
        "success-outline":
          "border-success bg-[color-mix(in_srgb,var(--success)_10%,var(--card))] text-success",
        warning: "bg-warning text-warning-foreground",
        "warning-outline":
          "border-warning bg-[color-mix(in_srgb,var(--warning)_10%,var(--card))] text-warning",
        info: "bg-info text-info-foreground",
        "info-outline": "border-info bg-[color-mix(in_srgb,var(--info)_10%,var(--card))] text-info",
      },
      size: {
        sm: "h-4.5 px-[calc(--spacing(1.5)-1px)] text-[0.6875rem]/4",
        default: "",
        lg: "h-6.5 px-[calc(--spacing(2.5)-1px)]",
      },
      shape: { default: "", pill: "rounded-full" },
    },
    defaultVariants: { variant: "default", size: "default", shape: "default" },
  }
)

function Badge({
  className,
  variant = "default",
  size = "default",
  shape = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      { className: cn(badgeVariants({ variant, size, shape }), className) },
      props
    ),
    render,
    state: { slot: "badge", variant, size, shape },
  })
}

export { Badge, badgeVariants }
