/*! @license MIT | baseui-cn/combobox | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { ChevronDownIcon, ChevronsUpDownIcon, XIcon, CheckIcon } from "lucide-react"

export const ComboboxContext: React.Context<{
  chipsRef: React.RefObject<Element | null> | null
  multiple: boolean
}> = React.createContext<{
  chipsRef: React.RefObject<Element | null> | null
  multiple: boolean
}>({
  chipsRef: null,
  multiple: false,
})

const Combobox = ComboboxPrimitive.Root

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-bcn="combobox" data-slot="combobox-value" {...props} />
}

type ComboboxTriggerProps = ComboboxPrimitive.Trigger.Props & {
  /** Whether to render the built-in chevron icon. Defaults to `true`. */
  showIcon?: boolean
  /** Icon to render when `showIcon` is true. Defaults to `ChevronDownIcon`. */
  icon?: React.ReactNode
}

function ComboboxTrigger({
  className,
  children,
  showIcon = true,
  icon,
  ...props
}: ComboboxTriggerProps) {
  return (
    <ComboboxPrimitive.Trigger
      data-bcn="combobox"
      data-slot="combobox-trigger"
      className={cn(
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_:where(svg:not([class*='size-']))]:size-4 [[data-slot=combobox-clear]:is([data-visible],[data-has-query])~&]:hidden",
        className
      )}
      {...props}
    >
      {children}
      {showIcon && (icon ?? <ChevronDownIcon aria-hidden="true" />)}
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      aria-label="Clear selection"
      tabIndex={0}
      data-bcn="combobox"
      data-slot="combobox-clear"
      className={cn(
        "box-border inline-flex size-7 flex-[0_0_auto] cursor-pointer items-center justify-center rounded-[max(0px,calc(var(--radius)-2px))] border-0 bg-transparent p-0 text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] [&:is(:disabled,[data-disabled],[aria-disabled=true])]:cursor-default [&:is(:disabled,[data-disabled],[aria-disabled=true])]:text-muted-foreground [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[aria-disabled=true]):hover]:bg-muted [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[aria-disabled=true]):hover]:text-foreground pointer-coarse:min-h-11 pointer-coarse:min-w-11 [[data-slot=autocomplete-input-group]>&]:me-[3px] [&:not([data-visible],[data-has-query])]:hidden",
        className
      )}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled,
  showTrigger = true,
  showClear = false,
  autoFocus = false,
  startAddon,
  onChange,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean
  showClear?: boolean
  /**
   * Whether the input takes focus when it mounts.
   * Defaults to `false` so an inline combobox doesn't steal focus or scroll the page on load.
   * Pass `true` for an input rendered inside the popup so the user can type immediately.
   */
  autoFocus?: boolean
  /**
   * Content rendered at the leading edge of the input.
   * Typically an icon like `<SearchIcon />` to hint the input is for searching.
   */
  startAddon?: React.ReactNode
}) {
  // Track the input's current text locally so we can show/hide the clear button
  // whenever the user has typed something, independent of Base UI's selection-based
  // visibility on ComboboxClear (which only shows when a value is selected).
  const [hasValue, setHasValue] = React.useState(false)

  const handleChange: NonNullable<ComboboxPrimitive.Input.Props["onChange"]> = (event) => {
    setHasValue(event.currentTarget.value !== "")
    onChange?.(event)
  }

  return (
    <ComboboxPrimitive.InputGroup
      render={<InputGroup />}
      className={cn(
        "pointer-coarse:has-[[data-slot=combobox-clear],[data-slot=input-group-button]]:min-h-13 w-auto",
        className
      )}
    >
      {startAddon && (
        <InputGroupAddon
          align="inline-start"
          className="text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
        >
          {startAddon}
        </InputGroupAddon>
      )}
      <ComboboxPrimitive.Input
        render={<InputGroupInput nativeInput />}
        disabled={disabled}
        autoFocus={autoFocus}
        onChange={handleChange}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showClear && (
          <ComboboxClear
            disabled={disabled}
            keepMounted
            data-has-query={hasValue || undefined}
            onClick={() => setHasValue(false)}
          />
        )}
        {showTrigger && (
          <Button
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-bcn="combobox"
            data-slot="input-group-button"
            aria-label="Show options"
            disabled={disabled}
          />
        )}
      </InputGroupAddon>
      {children}
    </ComboboxPrimitive.InputGroup>
  )
}

function ComboboxContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-bcn="combobox"
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn(
            "relative box-border flex w-(--anchor-width) max-w-(--available-width) min-w-[min(--spacing(36),var(--available-width))] max-h-[min(var(--available-height),--spacing(92))] flex-col overflow-hidden rounded-[max(0px,calc(var(--radius)+4px))] shadow-[0_4px_12px_rgb(17_24_39/0.08),0_1px_3px_rgb(17_24_39/0.06)] dark:shadow-[0_6px_18px_rgb(0_0_0/0.2)] origin-(--transform-origin) transition-[opacity,scale] duration-160 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-100 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none motion-reduce:scale-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:shrink-0 border border-border bg-popover text-popover-foreground",
            className
          )}
          {...props}
        >
          {children}
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-bcn="combobox"
      data-slot="combobox-list"
      className={cn(
        "box-border min-h-0 scroll-py-1 p-1 outline-none overflow-y-auto overscroll-contain",
        className
      )}
      {...props}
    />
  )
}

type ComboboxItemProps = ComboboxPrimitive.Item.Props & {
  /**
   * Where to render the selected-state check indicator.
   * - `'right'` (default): indicator occupies a trailing flex slot.
   * - `'left'`: indicator occupies a leading flex slot.
   */
  checkPosition?: "left" | "right"
}

function ComboboxItem({
  className,
  children,
  checkPosition = "right",
  ...props
}: ComboboxItemProps) {
  return (
    <ComboboxPrimitive.Item
      data-bcn="combobox"
      data-slot="combobox-item"
      data-check-position={checkPosition}
      className={cn(
        "box-border flex min-h-8 w-full min-w-0 cursor-default items-center gap-2 rounded-[max(0px,calc(var(--radius)-2px))] px-2 py-1.5 text-sm/5 font-normal wrap-anywhere outline-none select-none [&_:where(svg:not([class*='size-']))]:pointer-events-none [&_:where(svg:not([class*='size-']))]:size-4 [&_:where(svg:not([class*='size-']))]:shrink-0 data-disabled:pointer-events-none pointer-coarse:min-h-11 forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] group/option text-popover-foreground data-[highlighted]:bg-muted",
        "data-[disabled]:text-muted-foreground",

        className
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 wrap-anywhere">{children}</div>
      <span
        className="ms-auto flex flex-[0_0_--spacing(4)] items-center justify-center self-center [&_svg]:size-3 [[data-check-position=left]>&]:-order-1 [[data-check-position=left]>&]:ms-0 text-accent-foreground group-data-[disabled]/option:text-muted-foreground"
        aria-hidden="true"
      >
        <ComboboxPrimitive.ItemIndicator>
          <CheckIcon />
        </ComboboxPrimitive.ItemIndicator>
      </span>
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-bcn="combobox"
      data-slot="combobox-group"
      className={cn("[&+&]:mt-1", className)}
      {...props}
    />
  )
}

function ComboboxLabel({ className, ...props }: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-bcn="combobox"
      data-slot="combobox-label"
      className={cn("p-2 text-xs/4.5 font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-bcn="combobox" data-slot="combobox-collection" {...props} />
  )
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-bcn="combobox"
      data-slot="combobox-empty"
      className={cn(
        "p-3 text-center text-sm/5 wrap-anywhere text-muted-foreground empty:m-0 empty:p-0",
        className
      )}
      {...props}
    />
  )
}

function ComboboxStatus({ className, ...props }: ComboboxPrimitive.Status.Props) {
  return (
    <ComboboxPrimitive.Status
      data-bcn="combobox"
      data-slot="combobox-status"
      className={cn(
        "shrink-0 p-3 text-xs/4.5 wrap-anywhere text-muted-foreground empty:m-0 empty:p-0",
        className
      )}
      {...props}
    />
  )
}

function ComboboxRow({ className, ...props }: ComboboxPrimitive.Row.Props) {
  return (
    <ComboboxPrimitive.Row
      data-bcn="combobox"
      data-slot="combobox-row"
      className={cn(className)}
      {...props}
    />
  )
}

function ComboboxSeparator({ className, ...props }: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-bcn="combobox"
      data-slot="combobox-separator"
      className={cn(
        "pointer-events-none m-1 h-px bg-border dark:bg-[color-mix(in_oklab,var(--border)_60%,transparent)]",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  children,
  startAddon,
  ...props
}: ComboboxPrimitive.Chips.Props & {
  startAddon?: React.ReactNode
}): React.ReactElement {
  const { chipsRef } = React.useContext(ComboboxContext)

  return (
    <ComboboxPrimitive.Chips
      className={cn(
        "box-border flex min-h-(--chips-h) w-full min-w-0 flex-wrap items-center gap-1 rounded-lg border border-input bg-card p-[3px] text-foreground [--chip-h:--spacing(7)] [--chips-h:--spacing(9)] has-[[data-size=sm]]:[--chip-h:--spacing(6)] has-[[data-size=sm]]:[--chips-h:--spacing(8)] has-[[data-size=lg]]:[--chips-h:--spacing(10)] has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-solid has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring forced-colors:has-[input:focus-visible]:outline-[Highlight] has-[input[data-popup-open]]:border-[color-mix(in_oklab,var(--input)_60%,var(--foreground))] has-[input[readonly]]:bg-muted has-[input[aria-invalid=true],input[data-invalid]]:border-destructive has-[input:disabled]:border-border has-[input:disabled]:bg-muted has-[input:disabled]:text-muted-foreground pointer-coarse:gap-2",
        className
      )}
      data-bcn="combobox"
      data-slot="combobox-chips"
      ref={chipsRef as React.Ref<HTMLDivElement> | null}
      {...props}
    >
      {startAddon && (
        <div
          aria-hidden="true"
          className="pointer-events-none flex shrink-0 items-center justify-center ps-[11px] text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          data-bcn="combobox"
          data-slot="combobox-start-addon"
        >
          {startAddon}
        </div>
      )}
      {children}
    </ComboboxPrimitive.Chips>
  )
}

function ComboboxChip({
  children,
  removeProps,
  className,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  removeProps?: ComboboxPrimitive.ChipRemove.Props
}): React.ReactElement {
  return (
    <ComboboxPrimitive.Chip
      className={cn(
        "inline-flex max-w-full min-h-(--chip-h) min-w-0 items-center rounded-[max(0px,calc(var(--radius)-2px))] ps-2 text-xs/4.5 font-medium pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] bg-accent text-foreground data-[disabled]:bg-muted data-[disabled]:text-muted-foreground",
        className
      )}
      data-bcn="combobox"
      data-slot="combobox-chip"
      {...props}
    >
      <span className="min-w-0 wrap-anywhere">{children}</span>
      <ComboboxChipRemove
        aria-label={
          props["aria-label"]
            ? `Remove ${props["aria-label"]}`
            : typeof children === "string"
              ? `Remove ${children}`
              : "Remove"
        }
        {...removeProps}
      />
    </ComboboxPrimitive.Chip>
  )
}

function ComboboxChipRemove({
  className,
  ...props
}: ComboboxPrimitive.ChipRemove.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.ChipRemove
      aria-label="Remove"
      className={cn(
        "box-border inline-flex size-7 flex-[0_0_auto] cursor-pointer items-center justify-center rounded-[max(0px,calc(var(--radius)-2px))] border-0 bg-transparent p-0 text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] [&:is(:disabled,[data-disabled],[aria-disabled=true])]:cursor-default [&:is(:disabled,[data-disabled],[aria-disabled=true])]:text-muted-foreground [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[aria-disabled=true]):hover]:bg-muted [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[aria-disabled=true]):hover]:text-foreground pointer-coarse:min-h-11 pointer-coarse:min-w-11 [[data-slot=autocomplete-input-group]>&]:me-[3px] ms-1 h-auto min-h-(--chip-h) self-stretch",
        className
      )}
      data-bcn="combobox"
      data-slot="combobox-chip-remove"
      {...props}
    >
      <XIcon />
    </ComboboxPrimitive.ChipRemove>
  )
}

function ComboboxChipsInput({
  className,
  size,
  ...props
}: Omit<ComboboxPrimitive.Input.Props, "size"> & {
  size?: "sm" | "default" | "lg" | number
  ref?: React.Ref<HTMLInputElement>
}): React.ReactElement {
  const sizeValue = (size ?? "default") as "sm" | "default" | "lg" | number

  return (
    <ComboboxPrimitive.Input
      className={cn(
        "box-border h-[calc(var(--chips-h)-8px)] w-0 min-w-16 flex-1 border-0 bg-transparent px-2 text-sm/5 text-inherit outline-none placeholder:text-muted-foreground placeholder:opacity-100 max-sm:text-base/6 pointer-coarse:text-base/6",
        className
      )}
      data-size={typeof sizeValue === "string" ? sizeValue : undefined}
      data-bcn="combobox"
      data-slot="combobox-chips-input"
      size={typeof sizeValue === "number" ? sizeValue : undefined}
      {...props}
    />
  )
}
function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

const useComboboxFilter: typeof ComboboxPrimitive.useFilter = ComboboxPrimitive.useFilter

// Re-exported for callers that want the Base UI up/down chevron convention.
export { ChevronsUpDownIcon as ComboboxUpDownIcon }

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxContent as ComboboxPopup,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxLabel as ComboboxGroupLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxStatus,
  ComboboxRow,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxChipRemove,
  ComboboxTrigger,
  ComboboxClear,
  ComboboxValue,
  useComboboxAnchor,
  useComboboxFilter,
}
