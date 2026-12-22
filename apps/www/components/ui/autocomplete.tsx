/*! @license MIT | baseui-cn/autocomplete | https://baseui-cn.com */
"use client"

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { ChevronsUpDownIcon, XIcon } from "lucide-react"
import type React from "react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { InputGroup } from "@/components/ui/input-group"
import { ScrollArea } from "@/components/ui/scroll-area"

export const Autocomplete: typeof AutocompletePrimitive.Root = AutocompletePrimitive.Root

export function AutocompleteInput({
  className,
  showTrigger = false,
  showClear = false,
  startAddon,
  size,
  triggerProps,
  clearProps,
  ...props
}: Omit<AutocompletePrimitive.Input.Props, "size"> & {
  showTrigger?: boolean
  showClear?: boolean
  startAddon?: React.ReactNode
  size?: "sm" | "default" | "lg" | number
  ref?: React.Ref<HTMLInputElement>
  triggerProps?: AutocompletePrimitive.Trigger.Props
  clearProps?: AutocompletePrimitive.Clear.Props
}): React.ReactElement {
  const sizeValue = (size ?? "default") as "sm" | "default" | "lg" | number

  return (
    <AutocompletePrimitive.InputGroup
      className="has-[[data-slot=autocomplete-start-addon]]:[&_input]:ps-1.5 has-[[data-slot=autocomplete-clear]]:*:data-[slot=autocomplete-trigger]:hidden pointer-coarse:has-[[data-slot=autocomplete-clear],[data-slot=autocomplete-trigger]]:min-h-13"
      render={<InputGroup />}
      data-bcn="autocomplete"
      data-slot="autocomplete-input-group"
    >
      {startAddon && (
        <div
          aria-hidden="true"
          className="pointer-events-none flex shrink-0 items-center justify-center ps-[11px] text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          data-bcn="autocomplete"
          data-slot="autocomplete-start-addon"
        >
          {startAddon}
        </div>
      )}
      <AutocompletePrimitive.Input
        className={className}
        data-bcn="autocomplete"
        data-slot="autocomplete-input"
        render={<Input nativeInput unstyled size={sizeValue} />}
        {...props}
      />
      {showTrigger && (
        <AutocompleteTrigger aria-label="Show suggestions" {...triggerProps}>
          <AutocompletePrimitive.Icon data-bcn="autocomplete" data-slot="autocomplete-icon">
            <ChevronsUpDownIcon />
          </AutocompletePrimitive.Icon>
        </AutocompleteTrigger>
      )}
      {showClear && (
        <AutocompleteClear {...clearProps}>
          <XIcon />
        </AutocompleteClear>
      )}
    </AutocompletePrimitive.InputGroup>
  )
}

export function AutocompletePopup({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  alignOffset,
  align = "start",
  anchor,
  portalProps,
  ...props
}: AutocompletePrimitive.Popup.Props & {
  align?: AutocompletePrimitive.Positioner.Props["align"]
  sideOffset?: AutocompletePrimitive.Positioner.Props["sideOffset"]
  alignOffset?: AutocompletePrimitive.Positioner.Props["alignOffset"]
  side?: AutocompletePrimitive.Positioner.Props["side"]
  anchor?: AutocompletePrimitive.Positioner.Props["anchor"]
  portalProps?: AutocompletePrimitive.Portal.Props
}): React.ReactElement {
  return (
    <AutocompletePrimitive.Portal {...portalProps}>
      <AutocompletePrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
        data-bcn="autocomplete"
        data-slot="autocomplete-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <AutocompletePrimitive.Popup
          className={cn(
            "relative box-border flex w-(--anchor-width) max-w-(--available-width) min-w-[min(--spacing(36),var(--available-width))] max-h-[min(var(--available-height),--spacing(92))] flex-col overflow-hidden rounded-[max(0px,calc(var(--radius)+4px))] shadow-[0_4px_12px_rgb(17_24_39/0.08),0_1px_3px_rgb(17_24_39/0.06)] dark:shadow-[0_6px_18px_rgb(0_0_0/0.2)] origin-(--transform-origin) transition-[opacity,scale] duration-160 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-100 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none motion-reduce:scale-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none border border-border bg-popover text-popover-foreground",
            className
          )}
          data-bcn="autocomplete"
          data-slot="autocomplete-popup"
          {...props}
        >
          {children}
        </AutocompletePrimitive.Popup>
      </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
  )
}

export const AutocompleteContent = AutocompletePopup

export function AutocompleteItem({
  className,
  children,
  ...props
}: AutocompletePrimitive.Item.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Item
      className={cn(
        "box-border flex min-h-8 w-full min-w-0 cursor-default items-center gap-2 rounded-[max(0px,calc(var(--radius)-2px))] px-2 py-1.5 text-sm/5 font-normal wrap-anywhere outline-none select-none [&_:where(svg:not([class*='size-']))]:pointer-events-none [&_:where(svg:not([class*='size-']))]:size-4 [&_:where(svg:not([class*='size-']))]:shrink-0 data-disabled:pointer-events-none pointer-coarse:min-h-11 forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] group/option text-popover-foreground data-[highlighted]:bg-muted data-[disabled]:text-muted-foreground",
        className
      )}
      data-bcn="autocomplete"
      data-slot="autocomplete-item"
      {...props}
    >
      {children}
    </AutocompletePrimitive.Item>
  )
}

export function AutocompleteSeparator({
  className,
  ...props
}: AutocompletePrimitive.Separator.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Separator
      className={cn(
        "pointer-events-none m-1 h-px bg-border dark:bg-[color-mix(in_oklab,var(--border)_60%,transparent)]",
        className
      )}
      data-bcn="autocomplete"
      data-slot="autocomplete-separator"
      {...props}
    />
  )
}

export function AutocompleteGroup({
  className,
  ...props
}: AutocompletePrimitive.Group.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Group
      className={cn("[&+&]:mt-1", className)}
      data-bcn="autocomplete"
      data-slot="autocomplete-group"
      {...props}
    />
  )
}

export function AutocompleteGroupLabel({
  className,
  ...props
}: AutocompletePrimitive.GroupLabel.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.GroupLabel
      className={cn("p-2 text-xs/4.5 font-medium text-muted-foreground", className)}
      data-bcn="autocomplete"
      data-slot="autocomplete-group-label"
      {...props}
    />
  )
}

export function AutocompleteEmpty({
  className,
  ...props
}: AutocompletePrimitive.Empty.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Empty
      className={cn(
        "p-3 text-center text-sm/5 wrap-anywhere text-muted-foreground empty:m-0 empty:p-0",
        className
      )}
      data-bcn="autocomplete"
      data-slot="autocomplete-empty"
      {...props}
    />
  )
}

export function AutocompleteRow({
  className,
  ...props
}: AutocompletePrimitive.Row.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Row
      className={className}
      data-bcn="autocomplete"
      data-slot="autocomplete-row"
      {...props}
    />
  )
}

export function AutocompleteValue({
  ...props
}: AutocompletePrimitive.Value.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Value
      data-bcn="autocomplete"
      data-slot="autocomplete-value"
      {...props}
    />
  )
}

export function AutocompleteList({
  className,
  ...props
}: AutocompletePrimitive.List.Props): React.ReactElement {
  return (
    <ScrollArea
      className="flex min-h-0 w-full max-h-[inherit] flex-1 flex-col overflow-hidden *:data-[slot=scroll-area-viewport]:min-h-0 *:data-[slot=scroll-area-viewport]:max-h-[inherit] *:data-[slot=scroll-area-viewport]:flex-1 h-auto"
      scrollbarGutter
    >
      <AutocompletePrimitive.List
        className={cn("box-border min-h-0 scroll-py-1 p-1 outline-none", className)}
        data-bcn="autocomplete"
        data-slot="autocomplete-list"
        {...props}
      />
    </ScrollArea>
  )
}

export function AutocompleteClear({
  className,
  ...props
}: AutocompletePrimitive.Clear.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Clear
      aria-label="Clear input"
      tabIndex={0}
      className={cn(
        "box-border inline-flex size-7 flex-[0_0_auto] cursor-pointer items-center justify-center rounded-[max(0px,calc(var(--radius)-2px))] border-0 bg-transparent p-0 text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] [&:is(:disabled,[data-disabled],[aria-disabled=true])]:cursor-default [&:is(:disabled,[data-disabled],[aria-disabled=true])]:text-muted-foreground [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[aria-disabled=true]):hover]:bg-muted [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[aria-disabled=true]):hover]:text-foreground pointer-coarse:min-h-11 pointer-coarse:min-w-11 [[data-slot=autocomplete-input-group]>&]:me-[3px]",
        className
      )}
      data-bcn="autocomplete"
      data-slot="autocomplete-clear"
      {...props}
    >
      <XIcon />
    </AutocompletePrimitive.Clear>
  )
}

export function AutocompleteStatus({
  className,
  ...props
}: AutocompletePrimitive.Status.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Status
      className={cn(
        "shrink-0 p-3 text-xs/4.5 wrap-anywhere text-muted-foreground empty:m-0 empty:p-0",
        className
      )}
      data-bcn="autocomplete"
      data-slot="autocomplete-status"
      {...props}
    />
  )
}

export function AutocompleteCollection({
  ...props
}: AutocompletePrimitive.Collection.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Collection
      data-bcn="autocomplete"
      data-slot="autocomplete-collection"
      {...props}
    />
  )
}

export function AutocompleteTrigger({
  className,
  children,
  ...props
}: AutocompletePrimitive.Trigger.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Trigger
      className={cn(
        "box-border inline-flex size-7 flex-[0_0_auto] cursor-pointer items-center justify-center rounded-[max(0px,calc(var(--radius)-2px))] border-0 bg-transparent p-0 text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] [&:is(:disabled,[data-disabled],[aria-disabled=true])]:cursor-default [&:is(:disabled,[data-disabled],[aria-disabled=true])]:text-muted-foreground [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[aria-disabled=true]):hover]:bg-muted [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[aria-disabled=true]):hover]:text-foreground pointer-coarse:min-h-11 pointer-coarse:min-w-11 [[data-slot=autocomplete-input-group]>&]:me-[3px]",
        className
      )}
      data-bcn="autocomplete"
      data-slot="autocomplete-trigger"
      {...props}
    >
      {children}
    </AutocompletePrimitive.Trigger>
  )
}

export const useAutocompleteFilter: typeof AutocompletePrimitive.useFilter =
  AutocompletePrimitive.useFilter

export { AutocompletePrimitive }
