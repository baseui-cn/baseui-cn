/*! @license MIT | baseui-cn/alert-dialog | https://baseui-cn.com */
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"

function AlertDialog({ ...props }: AlertDialogPrimitive.Root.Props) {
  return <AlertDialogPrimitive.Root data-bcn="alert-dialog" data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger({ ...props }: AlertDialogPrimitive.Trigger.Props) {
  return (
    <AlertDialogPrimitive.Trigger
      data-bcn="alert-dialog"
      data-slot="alert-dialog-trigger"
      {...props}
    />
  )
}

function AlertDialogPortal({ ...props }: AlertDialogPrimitive.Portal.Props) {
  return (
    <AlertDialogPrimitive.Portal
      data-bcn="alert-dialog"
      data-slot="alert-dialog-portal"
      {...props}
    />
  )
}

function AlertDialogOverlay({ className, ...props }: AlertDialogPrimitive.Backdrop.Props) {
  return (
    <AlertDialogPrimitive.Backdrop
      data-bcn="alert-dialog"
      data-slot="alert-dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/32 supports-backdrop-filter:backdrop-blur-xs transition-opacity duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-160 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none dark:bg-black/60",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  size = "default",
  ...props
}: AlertDialogPrimitive.Popup.Props & {
  size?: "default" | "sm"
}) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-bcn="alert-dialog"
        data-slot="alert-dialog-content"
        data-size={size}
        className={cn(
          "group/alert-dialog-content box-border min-h-0 min-w-0 rounded-[max(0px,calc(var(--radius)+6px))] text-sm/5 wrap-anywhere shadow-[0_12px_32px_rgb(0_0_0/0.12)] outline-none [--modal-gap-bottom:max(16px,env(safe-area-inset-bottom,0px))] [--modal-gap-left:max(16px,env(safe-area-inset-left,0px))] [--modal-gap-right:max(16px,env(safe-area-inset-right,0px))] [--modal-gap-top:max(16px,env(safe-area-inset-top,0px))] dark:shadow-[0_12px_32px_rgb(0_0_0/0.24)] z-50 transition-[opacity,scale] duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-160 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none fixed top-1/2 left-1/2 -translate-1/2 w-[calc(100%_-_var(--modal-gap-left)_-_var(--modal-gap-right))] max-h-[min(calc(100dvh_-_var(--modal-gap-top)_-_var(--modal-gap-bottom)),calc(100%_-_var(--modal-gap-top)_-_var(--modal-gap-bottom)))] flex max-w-md flex-col gap-6 overflow-y-auto overscroll-contain p-6 data-[size=sm]:max-w-xs border border-border bg-popover text-popover-foreground",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="alert-dialog"
      data-slot="alert-dialog-header"
      className={cn("flex flex-col items-start gap-2", className)}
      {...props}
    />
  )
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="alert-dialog"
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-[0_0_auto] flex-col-reverse gap-3 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="alert-dialog"
      data-slot="alert-dialog-media"
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-md bg-muted *:[svg:not([class*='size-'])]:size-6",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-bcn="alert-dialog"
      data-slot="alert-dialog-title"
      className={cn("text-lg/6 font-semibold", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-bcn="alert-dialog"
      data-slot="alert-dialog-description"
      className={cn(
        "text-sm/5 text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogAction({ className, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-bcn="alert-dialog"
      data-slot="alert-dialog-action"
      className={cn(className)}
      {...props}
    />
  )
}

function AlertDialogCancel({
  className,
  variant = "outline",
  size = "default",
  ...props
}: AlertDialogPrimitive.Close.Props &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <AlertDialogPrimitive.Close
      data-bcn="alert-dialog"
      data-slot="alert-dialog-cancel"
      className={cn(className)}
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
