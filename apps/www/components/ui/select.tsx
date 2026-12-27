/*! @license MIT | baseui-cn/select | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"

import { cn } from "@/lib/utils"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon, SearchIcon, XIcon } from "lucide-react"

const Select = SelectPrimitive.Root

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-bcn="select"
      data-slot="select-group"
      className={cn("[&+&]:mt-1", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-bcn="select"
      data-slot="select-value"
      className={cn("flex min-w-0 flex-1 items-center gap-1.5 truncate text-start", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default" | "lg"
}) {
  return (
    <SelectPrimitive.Trigger
      data-bcn="select"
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "box-border inline-flex h-9 w-fit max-w-full min-w-0 items-center justify-between gap-1.5 rounded-lg px-[calc(--spacing(3)-1px)] text-start text-sm/5 font-medium transition-[border-color,background-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none data-[size=sm]:h-8 data-[size=sm]:px-[calc(--spacing(2.5)-1px)] data-[size=sm]:text-[0.8125rem]/4.5 data-[size=lg]:h-10 data-[size=lg]:px-[calc(--spacing(3.5)-1px)] pointer-coarse:h-11 pointer-coarse:data-[size]:h-11 data-placeholder:font-normal [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_:where(svg:not([class*='size-']))]:size-4 disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground data-disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[aria-invalid=true],[data-invalid],[data-popup-open]):hover]:border-[color-mix(in_oklab,var(--input)_75%,var(--foreground))] border border-input bg-background text-foreground focus-visible:outline-ring",
        "data-[popup-open]:border-foreground/60 aria-invalid:border-destructive data-[invalid]:border-destructive",
        "data-[popup-open]:aria-invalid:border-destructive data-[popup-open]:data-[invalid]:border-destructive data-[readonly]:bg-muted",
        "data-[disabled]:border-border data-[disabled]:bg-muted data-[disabled]:text-muted-foreground",
        "data-[disabled]:aria-invalid:border-border data-[disabled]:data-[invalid]:border-border",

        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        className="shrink-0 text-muted-foreground [[data-slot=select-trigger]:is(:disabled,[data-disabled])_&]:text-inherit"
        render={<ChevronDownIcon aria-hidden="true" />}
      />
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  search,
  empty,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  > & {
    /** A `SelectSearch` shown above the list. Needs `SelectFilterProvider` around the select. */
    search?: React.ReactNode
    /** Text shown when no item matches the search. */
    empty?: React.ReactNode
  }) {
  const filterable = search != null
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-bcn="select"
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger && !filterable}
          className={cn(
            "relative box-border flex w-(--anchor-width) max-w-(--available-width) min-w-[min(--spacing(36),var(--available-width))] max-h-[min(var(--available-height),--spacing(92))] flex-col overflow-hidden rounded-[max(0px,calc(var(--radius)+4px))] shadow-[0_4px_12px_rgb(17_24_39/0.08),0_1px_3px_rgb(17_24_39/0.06)] dark:shadow-[0_6px_18px_rgb(0_0_0/0.2)] origin-(--transform-origin) transition-[opacity,scale] duration-160 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-100 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none motion-reduce:scale-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none overflow-y-auto overscroll-contain data-[align-trigger=true]:scale-none data-[align-trigger=true]:transition-opacity data-[align-trigger=true]:duration-100 data-[align-trigger=true]:ease-[ease] data-[align-trigger=true]:data-starting-style:scale-none data-[align-trigger=true]:data-ending-style:scale-none border border-border bg-popover text-popover-foreground",
            className
          )}
          {...props}
        >
          {search}
          {filterable ? null : <SelectScrollUpButton />}
          <SelectPrimitive.List
            className={cn(
              "box-border min-h-0 scroll-py-1 p-1 outline-none",
              filterable && "flex-1 overflow-y-auto overscroll-contain empty:p-0"
            )}
          >
            {children}
          </SelectPrimitive.List>
          {filterable && empty != null ? <SelectEmpty>{empty}</SelectEmpty> : null}
          {filterable ? null : <SelectScrollDownButton />}
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-bcn="select"
      data-slot="select-label"
      className={cn("p-2 text-xs/4.5 font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-bcn="select"
      data-slot="select-item"
      className={cn(
        "box-border flex min-h-8 w-full min-w-0 cursor-default items-center gap-2 rounded-[max(0px,calc(var(--radius)-2px))] px-2 py-1.5 text-sm/5 font-normal wrap-anywhere outline-none select-none [&_:where(svg:not([class*='size-']))]:pointer-events-none [&_:where(svg:not([class*='size-']))]:size-4 [&_:where(svg:not([class*='size-']))]:shrink-0 data-disabled:pointer-events-none pointer-coarse:min-h-11 forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] group/option text-popover-foreground data-[highlighted]:bg-muted",
        "data-[disabled]:text-muted-foreground",

        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex min-w-0 flex-1 items-center gap-2 wrap-anywhere">
        {children}
      </SelectPrimitive.ItemText>
      <span
        className="ms-auto flex flex-[0_0_--spacing(4)] items-center justify-center self-center [&_svg]:size-3 [[data-check-position=left]>&]:-order-1 [[data-check-position=left]>&]:ms-0 text-accent-foreground group-data-[disabled]/option:text-muted-foreground"
        aria-hidden="true"
      >
        <SelectPrimitive.ItemIndicator>
          <CheckIcon />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-bcn="select"
      data-slot="select-separator"
      className={cn(
        "pointer-events-none m-1 h-px bg-border dark:bg-[color-mix(in_oklab,var(--border)_60%,transparent)]",
        className
      )}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-bcn="select"
      data-slot="select-scroll-up-button"
      className={cn(
        "sticky z-1 flex min-h-6 w-full items-center justify-center bg-popover [&_svg:not([class*='size-'])]:size-4 top-0",
        className
      )}
      {...props}
    >
      <ChevronUpIcon aria-hidden="true" />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-bcn="select"
      data-slot="select-scroll-down-button"
      className={cn(
        "sticky z-1 flex min-h-6 w-full items-center justify-center bg-popover [&_svg:not([class*='size-'])]:size-4 bottom-0",
        className
      )}
      {...props}
    >
      <ChevronDownIcon aria-hidden="true" />
    </SelectPrimitive.ScrollDownArrow>
  )
}

/** Makes the `Select` inside it filterable. Pair it with `search` on `SelectContent`. */
const SelectFilterProvider = SelectPrimitive.FilterProvider

function SelectSearch({
  className,
  placeholder = "Search...",
  ...props
}: SelectPrimitive.Input.Props) {
  return (
    <div
      data-bcn="select"
      data-slot="select-search"
      className="box-border flex shrink-0 items-center gap-2 border-b border-border px-3 dark:border-b-[color-mix(in_oklab,var(--border)_60%,transparent)] has-[input:focus-visible]:border-b-ring forced-colors:has-[input:focus-visible]:border-b-[Highlight]"
    >
      <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <SelectPrimitive.Input
        data-bcn="select"
        data-slot="select-search-input"
        placeholder={placeholder}
        className={cn(
          "box-border h-10 w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 text-foreground outline-none placeholder:text-muted-foreground max-sm:text-base/6 pointer-coarse:text-base/6",
          className
        )}
        {...props}
      />
      <SelectPrimitive.Clear
        data-bcn="select"
        data-slot="select-search-clear"
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none [@media(hover:hover)]:hover:bg-muted [@media(hover:hover)]:hover:text-foreground [&_svg]:size-3.5"
      >
        <XIcon aria-hidden="true" />
      </SelectPrimitive.Clear>
    </div>
  )
}

function SelectEmpty({ className, ...props }: SelectPrimitive.Empty.Props) {
  return (
    <SelectPrimitive.Empty
      data-bcn="select"
      data-slot="select-empty"
      className={cn(
        "p-3 text-center text-sm/5 wrap-anywhere text-muted-foreground empty:m-0 empty:p-0",
        className
      )}
      {...props}
    />
  )
}

export {
  Select,
  SelectEmpty,
  SelectFilterProvider,
  SelectSearch,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
