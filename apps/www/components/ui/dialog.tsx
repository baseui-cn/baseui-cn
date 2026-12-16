/*! @license MIT | baseui-cn/dialog | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"
import { cva } from "class-variance-authority"
// sizes
export const sizes = {
  xs: "sm:max-w-xs",
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
  "3xl": "sm:max-w-3xl",
  "4xl": "sm:max-w-4xl",
  "5xl": "sm:max-w-5xl",
  "6xl": "sm:max-w-6xl",
  "7xl": "sm:max-w-7xl",
}

const dialogContentVariants = cva(
  "box-border min-h-0 min-w-0 rounded-[max(0px,calc(var(--radius)+6px))] text-sm/5 wrap-anywhere shadow-[0_12px_32px_rgb(0_0_0/0.12)] outline-none [--modal-gap-bottom:max(16px,env(safe-area-inset-bottom,0px))] [--modal-gap-left:max(16px,env(safe-area-inset-left,0px))] [--modal-gap-right:max(16px,env(safe-area-inset-right,0px))] [--modal-gap-top:max(16px,env(safe-area-inset-top,0px))] dark:shadow-[0_12px_32px_rgb(0_0_0/0.24)] z-50 transition-[opacity,scale] duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-160 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none flex flex-col gap-6 overflow-y-auto overscroll-contain data-[padding=default]:p-6 data-[padding=default]:[--dialog-inset:0px] has-[>[data-slot=dialog-body]]:overflow-hidden border border-border bg-popover text-popover-foreground",
  {
    variants: {
      variant: {
        default:
          "fixed top-1/2 left-1/2 -translate-1/2 w-[calc(100%_-_var(--modal-gap-left)_-_var(--modal-gap-right))] max-h-[min(calc(100dvh_-_var(--modal-gap-top)_-_var(--modal-gap-bottom)),calc(100%_-_var(--modal-gap-top)_-_var(--modal-gap-bottom)))] max-w-lg",
        fullscreen:
          "fixed inset-[var(--modal-gap-top)_var(--modal-gap-right)_var(--modal-gap-bottom)_var(--modal-gap-left)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-bcn="dialog" data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-bcn="dialog" data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-bcn="dialog" data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-bcn="dialog" data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-bcn="dialog"
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/32 supports-backdrop-filter:backdrop-blur-xs transition-opacity duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-160 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none dark:bg-black/60",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  noPadding = true,
  variant = "default",
  size = "lg",
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  variant?: "default" | "fullscreen"
  size?: keyof typeof sizes
  noPadding?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-bcn="dialog"
        data-slot="dialog-content"
        data-padding={noPadding ? "none" : "default"}
        className={cn(
          dialogContentVariants({ variant }),
          variant !== "fullscreen" && sizes[size],
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-bcn="dialog"
            data-slot="dialog-close"
            render={<Button variant="ghost" className="absolute top-2 right-2" size="icon-sm" />}
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="dialog"
      data-slot="dialog-header"
      className={cn(
        "flex flex-[0_0_auto] flex-col gap-1.5 px-[var(--dialog-inset,--spacing(6))] pt-[var(--dialog-inset,--spacing(6))] [&:has(~[data-slot=dialog-close])]:pe-[calc(var(--dialog-inset,--spacing(6))+--spacing(9))]",
        className
      )}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-bcn="dialog"
      data-slot="dialog-footer"
      className={cn(
        "flex flex-[0_0_auto] flex-col-reverse gap-3 sm:flex-row sm:justify-end px-[var(--dialog-inset,--spacing(6))] pb-[var(--dialog-inset,--spacing(6))]",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>Close</DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-bcn="dialog"
      data-slot="dialog-title"
      className={cn("text-lg/6 font-semibold", className)}
      {...props}
    />
  )
}

function DialogBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-bcn="dialog"
      data-slot="dialog-body"
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-[var(--dialog-inset,--spacing(6))]",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-bcn="dialog"
      data-slot="dialog-description"
      className={cn(
        "text-sm/5 text-muted-foreground *:[a]:hover:text-foreground *:[a]:underline *:[a]:underline-offset-3",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogBody,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
