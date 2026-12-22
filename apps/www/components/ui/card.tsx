/*! @license MIT | baseui-cn/card | https://baseui-cn.com */
"use client"

import type React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

const cardVariants = cva(
  "relative box-border flex flex-col border border-transparent bg-card text-foreground rounded-[max(0px,calc(var(--radius)+4px))] [--card-header-pb:initial] [--card-panel-pt:initial] [--card-panel-pb:initial] [--card-footer-pt:initial] has-[>[data-slot=card-panel]]:[--card-header-pb:--spacing(4)] has-[>[data-slot=card-panel]]:[--card-footer-pt:--spacing(4)] has-[>[data-slot=card-header]:not(.border-b)]:[--card-panel-pt:0px] has-[>[data-slot=card-footer]:not(.border-t)]:[--card-panel-pb:0px]",
  {
    variants: {
      variant: {
        default: "",
        outline: "border-border",
        elevated: "border-border shadow-[0_1px_2px_rgb(17_24_39/0.04)] dark:shadow-none",
        ghost: "bg-transparent",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

export function Card({
  className,
  render,
  variant,
  size = "default",
  ...props
}: useRender.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & { size?: "default" | "sm" | "lg" }): React.ReactElement {
  const defaultProps = {
    className: cn(cardVariants({ variant }), className),
    "data-bcn": "card",
    "data-slot": "card",
    "data-variant": variant,
    "data-size": size,
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardFrame({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "relative box-border flex flex-col border border-border bg-muted text-foreground rounded-[max(0px,calc(var(--radius)+6px))] [--clip-bottom:-1rem] [--clip-top:-1rem] has-[>[data-slot=table-container]]:overflow-hidden *:data-[slot=table-container]:-m-px *:data-[slot=table-container]:w-[calc(100%+2px)] *:data-[slot=card]:-m-px *:data-[slot=card]:bg-clip-padding *:data-[slot=card]:shadow-none *:data-[slot=card]:[clip-path:inset(var(--clip-top)_1px_var(--clip-bottom)_1px_round_calc(max(0px,calc(var(--radius)+6px))-1px))] *:data-[slot=card]:not-first:rounded-t-[max(0px,calc(var(--radius)+4px))] *:data-[slot=card]:not-last:rounded-b-[max(0px,calc(var(--radius)+4px))] *:data-[slot=card]:first:[--clip-top:1px] *:data-[slot=card]:last:[--clip-bottom:1px]",
      className
    ),
    "data-bcn": "card",
    "data-slot": "card-frame",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardFrameHeader({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "relative grid auto-rows-min grid-rows-[auto_auto] items-start gap-x-4 px-5 py-4 has-data-[slot=card-frame-action]:grid-cols-[1fr_auto]",
      className
    ),
    "data-bcn": "card",
    "data-slot": "card-frame-header",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardFrameTitle({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("self-center text-sm/5 font-semibold", className),
    "data-bcn": "card",
    "data-slot": "card-frame-title",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardFrameDescription({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("self-center text-sm/5 text-muted-foreground", className),
    "data-bcn": "card",
    "data-slot": "card-frame-description",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardFrameAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "col-start-2 nth-3:row-span-2 nth-3:row-start-1 inline-flex self-center justify-self-end",
      className
    ),
    "data-bcn": "card",
    "data-slot": "card-frame-action",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardFrameFooter({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("px-5 py-4", className),
    "data-bcn": "card",
    "data-slot": "card-frame-footer",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardHeader({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 p-[var(--card-padding,--spacing(5))] pb-[var(--card-header-pb,var(--card-padding,--spacing(5)))] has-data-[slot=card-action]:grid-cols-[1fr_auto]",
      className
    ),
    "data-bcn": "card",
    "data-slot": "card-header",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardTitle({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("text-lg/6.5 font-semibold", className),
    "data-bcn": "card",
    "data-slot": "card-title",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardDescription({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("text-sm/5 text-muted-foreground", className),
    "data-bcn": "card",
    "data-slot": "card-description",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "col-start-2 row-span-2 row-start-1 inline-flex self-start justify-self-end",
      className
    ),
    "data-bcn": "card",
    "data-slot": "card-action",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardPanel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "flex-1 p-[var(--card-padding,--spacing(5))] pt-[var(--card-panel-pt,var(--card-padding,--spacing(5)))] pb-[var(--card-panel-pb,var(--card-padding,--spacing(5)))]",
      className
    ),
    "data-bcn": "card",
    "data-slot": "card-panel",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export function CardFooter({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "flex items-center p-[var(--card-padding,--spacing(5))] pt-[var(--card-footer-pt,var(--card-padding,--spacing(5)))]",
      className
    ),
    "data-bcn": "card",
    "data-slot": "card-footer",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

export { CardPanel as CardContent }
