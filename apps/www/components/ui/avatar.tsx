/*! @license MIT | baseui-cn/avatar | https://baseui-cn.com */
"use client"

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import type React from "react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

export type AvatarSize = "xs" | "sm" | "md" | "lg"

const avatarBaseClasses =
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted align-middle leading-none font-medium text-foreground select-none"

const avatarSizeClasses: Record<AvatarSize, string> = {
  xs: "size-6 text-[0.6875rem]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
}

export function Avatar({
  className,
  size = "md",
  showBadge = false,
  badgeVariant = "online",
  badgePosition = "top-right",
  children,
  ...props
}: AvatarPrimitive.Root.Props & {
  size?: AvatarSize
  showBadge?: boolean
  badgeVariant?: "online" | "offline" | "busy" | "away"
  badgePosition?: "top-right" | "top-left" | "bottom-right" | "bottom-left"
}): React.ReactElement {
  return (
    <div className="relative inline-flex [&:has([data-size=xs],[data-size=sm])_[data-slot=avatar-badge]]:size-1.5">
      <AvatarPrimitive.Root
        className={cn(avatarBaseClasses, avatarSizeClasses[size], className)}
        data-size={size}
        data-bcn="avatar"
        data-slot="avatar"
        {...props}
      >
        {children}
      </AvatarPrimitive.Root>
      {showBadge ? <AvatarBadge variant={badgeVariant} badgePosition={badgePosition} /> : null}
    </div>
  )
}

export function AvatarImage({
  className,
  ...props
}: AvatarPrimitive.Image.Props): React.ReactElement {
  return (
    <AvatarPrimitive.Image
      className={cn("size-full object-cover", className)}
      data-bcn="avatar"
      data-slot="avatar-image"
      {...props}
    />
  )
}

export function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props): React.ReactElement {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        "flex size-full items-center justify-center rounded-[inherit] text-current",
        className
      )}
      data-bcn="avatar"
      data-slot="avatar-fallback"
      {...props}
    />
  )
}

const avatarBadgeVariants = cva("absolute size-2 rounded-full outline-2 outline-card", {
  variants: {
    variant: {
      online: "bg-success", // available
      offline: "bg-muted-foreground", // neutral
      busy: "bg-destructive", // do not disturb
      away: "bg-warning", // idle/away
    },
    badgePosition: {
      "top-right": "top-0 right-0",
      "top-left": "top-0 left-0",
      "bottom-right": "bottom-0 end-0",
      "bottom-left": "bottom-0 start-0",
    },
  },
  defaultVariants: {
    variant: "online",
    badgePosition: "top-right",
  },
})

export function AvatarBadge({
  className,
  variant = "online",
  badgePosition = "top-right",
  ...props
}: React.ComponentProps<"span"> & {
  variant?: "online" | "offline" | "busy" | "away"
  badgePosition?: "top-right" | "top-left" | "bottom-right" | "bottom-left"
}): React.ReactElement {
  return (
    <span
      aria-hidden="true"
      className={cn(avatarBadgeVariants({ variant, badgePosition }), className)}
      data-bcn="avatar"
      data-slot="avatar-badge"
      {...props}
    />
  )
}

export function AvatarGroup({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "flex items-center *:not-first:-ms-1.5 [&_:is([data-slot=avatar],[data-slot=avatar-group-count])]:outline-2 [&_:is([data-slot=avatar],[data-slot=avatar-group-count])]:outline-card",
        className
      )}
      data-bcn="avatar"
      data-slot="avatar-group"
      {...props}
    />
  )
}

export function AvatarGroupCount({
  className,
  size = "md",
  ...props
}: React.ComponentProps<"span"> & { size?: AvatarSize }): React.ReactElement {
  return (
    <span
      className={cn(
        avatarBaseClasses,
        "cursor-default hover:z-10",
        avatarSizeClasses[size],
        className
      )}
      data-bcn="avatar"
      data-slot="avatar-group-count"
      {...props}
    />
  )
}

export { AvatarPrimitive }
