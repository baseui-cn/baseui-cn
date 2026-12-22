/*! @license MIT | baseui-cn/command | https://baseui-cn.com */
"use client"

import { Dialog as CommandDialogPrimitive } from "@base-ui/react/dialog"
import { SearchIcon } from "lucide-react"
import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteSeparator,
} from "@/components/ui/autocomplete"

export const CommandDialog: typeof CommandDialogPrimitive.Root = CommandDialogPrimitive.Root

export const CommandDialogPortal: typeof CommandDialogPrimitive.Portal =
  CommandDialogPrimitive.Portal

export const CommandCreateHandle: typeof CommandDialogPrimitive.createHandle =
  CommandDialogPrimitive.createHandle

export function CommandDialogTrigger(
  props: CommandDialogPrimitive.Trigger.Props
): React.ReactElement {
  return (
    <CommandDialogPrimitive.Trigger
      data-bcn="command"
      data-slot="command-dialog-trigger"
      {...props}
    />
  )
}

export function CommandDialogBackdrop({
  className,
  ...props
}: CommandDialogPrimitive.Backdrop.Props): React.ReactElement {
  return (
    <CommandDialogPrimitive.Backdrop
      className={cn(
        "fixed inset-0 z-50 bg-black/32 supports-backdrop-filter:backdrop-blur-xs transition-opacity duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-160 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none dark:bg-black/60",
        className
      )}
      data-bcn="command"
      data-slot="command-dialog-backdrop"
      {...props}
    />
  )
}

export function CommandDialogViewport({
  className,
  ...props
}: CommandDialogPrimitive.Viewport.Props): React.ReactElement {
  return (
    <CommandDialogPrimitive.Viewport
      className={cn(
        "fixed inset-0 z-50 flex h-dvh max-h-full flex-col items-center pt-[max(16px,4dvh,env(safe-area-inset-top,0px))] pr-[max(16px,env(safe-area-inset-right,0px))] pb-[max(16px,env(safe-area-inset-bottom,0px))] pl-[max(16px,env(safe-area-inset-left,0px))] sm:pt-[max(16px,10dvh,env(safe-area-inset-top,0px))]",
        className
      )}
      data-bcn="command"
      data-slot="command-dialog-viewport"
      {...props}
    />
  )
}

export function CommandDialogPopup({
  className,
  children,
  portalProps,
  ...props
}: CommandDialogPrimitive.Popup.Props & {
  portalProps?: CommandDialogPrimitive.Portal.Props
}): React.ReactElement {
  return (
    <CommandDialogPortal {...portalProps}>
      <CommandDialogBackdrop />
      <CommandDialogViewport>
        <CommandDialogPrimitive.Popup
          className={cn(
            "box-border min-h-0 min-w-0 rounded-[max(0px,calc(var(--radius)+6px))] text-sm/5 wrap-anywhere shadow-[0_12px_32px_rgb(0_0_0/0.12)] outline-none [--modal-gap-bottom:max(16px,env(safe-area-inset-bottom,0px))] [--modal-gap-left:max(16px,env(safe-area-inset-left,0px))] [--modal-gap-right:max(16px,env(safe-area-inset-right,0px))] [--modal-gap-top:max(16px,env(safe-area-inset-top,0px))] dark:shadow-[0_12px_32px_rgb(0_0_0/0.24)] z-50 transition-[opacity,scale] duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-160 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none relative flex max-h-[min(26.25rem,100%)] w-full max-w-xl shrink flex-col overflow-hidden border border-border bg-popover text-popover-foreground **:data-[slot=scroll-area-viewport]:data-has-overflow-y:pe-1",
            className
          )}
          data-bcn="command"
          data-slot="command-dialog-popup"
          {...props}
        >
          {children}
        </CommandDialogPrimitive.Popup>
      </CommandDialogViewport>
    </CommandDialogPortal>
  )
}

export function Command({
  autoHighlight = "always",
  keepHighlight = true,
  ...props
}: React.ComponentProps<typeof Autocomplete>): React.ReactElement {
  return (
    <Autocomplete
      data-bcn="command"
      autoHighlight={autoHighlight}
      inline
      keepHighlight={keepHighlight}
      open
      {...props}
    />
  )
}

export function CommandInput({
  className,
  placeholder = undefined,
  ...props
}: React.ComponentProps<typeof AutocompleteInput>): React.ReactElement {
  return (
    <div
      data-bcn="command"
      className="box-border shrink-0 border-b border-border px-2 pt-2 pb-[calc(--spacing(2)-1px)] dark:border-b-[color-mix(in_oklab,var(--border)_60%,transparent)] has-[input:focus-visible]:border-b-ring forced-colors:has-[input:focus-visible]:border-b-[Highlight] [&_[data-slot=autocomplete-input-group]]:rounded-none! [&_[data-slot=autocomplete-input-group]]:border-0! [&_[data-slot=autocomplete-input-group]]:bg-transparent! [&_[data-slot=autocomplete-input-group]]:text-inherit! [&_[data-slot=autocomplete-input-group]]:shadow-none! [&_[data-slot=autocomplete-input-group]]:outline-none! [&_[data-slot=input-control]]:h-(--control-h)!"
    >
      <AutocompleteInput
        autoFocus
        className={className}
        placeholder={placeholder}
        size="lg"
        startAddon={<SearchIcon />}
        {...props}
      />
    </div>
  )
}

export function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteList>): React.ReactElement {
  return (
    <AutocompleteList
      className={cn("max-h-80", className)}
      data-bcn="command"
      data-slot="command-list"
      {...props}
    />
  )
}

export function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteEmpty>): React.ReactElement {
  return (
    <AutocompleteEmpty
      className={cn("not-empty:py-6", className)}
      data-bcn="command"
      data-slot="command-empty"
      {...props}
    />
  )
}

export function CommandPanel({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      data-bcn="command"
      className={cn("relative flex min-h-0 flex-1 flex-col", className)}
      {...props}
    />
  )
}

export function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteGroup>): React.ReactElement {
  return (
    <AutocompleteGroup
      className={className}
      data-bcn="command"
      data-slot="command-group"
      {...props}
    />
  )
}

export function CommandGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteGroupLabel>): React.ReactElement {
  return (
    <AutocompleteGroupLabel
      className={className}
      data-bcn="command"
      data-slot="command-group-label"
      {...props}
    />
  )
}

export function CommandCollection({
  ...props
}: React.ComponentProps<typeof AutocompleteCollection>): React.ReactElement {
  return <AutocompleteCollection data-bcn="command" data-slot="command-collection" {...props} />
}

export function CommandItem({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteItem>): React.ReactElement {
  return (
    <AutocompleteItem
      className={className}
      data-bcn="command"
      data-slot="command-item"
      {...props}
    />
  )
}

export function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteSeparator>): React.ReactElement {
  return (
    <AutocompleteSeparator
      className={className}
      data-bcn="command"
      data-slot="command-separator"
      {...props}
    />
  )
}

export function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"kbd">): React.ReactElement {
  return (
    <kbd
      className={cn(
        "ms-auto shrink-0 [font-family:inherit] text-xs/4.5 font-normal text-muted-foreground",
        className
      )}
      data-bcn="command"
      data-slot="command-shortcut"
      {...props}
    />
  )
}

export function CommandFooter({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-between gap-2 border-t border-border/60 px-5 py-3 text-xs text-muted-foreground",
        className
      )}
      data-bcn="command"
      data-slot="command-footer"
      {...props}
    />
  )
}

export { CommandDialogPrimitive }
