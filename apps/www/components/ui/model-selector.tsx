/*! @license MIT | baseui-cn/model-selector | https://baseui-cn.com */
"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export interface ModelOption {
  value: string
  label: string
  description?: string
  icon?: React.ReactNode
  disabled?: boolean
}

export interface ModelGroup {
  /** Group heading, such as the provider name. */
  label?: string
  options: ModelOption[]
}

export interface ModelSelectorProps extends Omit<
  ButtonProps,
  "value" | "defaultValue" | "onChange" | "children"
> {
  /** Options, either flat or grouped under headings. */
  options: ModelOption[] | ModelGroup[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Muted text before the selected value, for example "Effort". */
  label?: React.ReactNode
  placeholder?: string
  /** Props for the popup, such as `side` and `align`. */
  contentProps?: React.ComponentProps<typeof DropdownMenuContent>
  "aria-label"?: string
}

function isGrouped(options: ModelOption[] | ModelGroup[]): options is ModelGroup[] {
  return options.length > 0 && "options" in options[0]
}

/**
 * A compact picker for models, modes or effort levels. It uses Base UI Menu with
 * radio items, so it opens above a prompt without fighting the input's focus.
 */
export function ModelSelector({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  label,
  placeholder = "Select",
  contentProps,
  className,
  size = "sm",
  variant = "outline",
  "aria-label": ariaLabel,
  ...props
}: ModelSelectorProps) {
  const groups: ModelGroup[] = isGrouped(options) ? options : [{ options }]
  const all = groups.flatMap((group) => group.options)
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? all[0]?.value)
  const value = valueProp ?? uncontrolled
  const selected = all.find((option) => option.value === value)
  const labelText = typeof label === "string" ? label : undefined

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label={
              ariaLabel ?? [labelText ?? "Model", selected?.label].filter(Boolean).join(": ")
            }
            className={cn(
              "rounded-lg data-popup-open:bg-muted [&_svg]:text-muted-foreground",
              className
            )}
            data-bcn="model-selector"
            data-slot="model-selector-trigger"
            size={size}
            variant={variant}
            {...props}
          />
        }
      >
        {label ? (
          <span
            className="text-muted-foreground"
            data-bcn="model-selector"
            data-slot="model-selector-label"
          >
            {label}
          </span>
        ) : null}
        {selected?.icon}
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <ChevronDownIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-auto min-w-[min(--spacing(56),var(--available-width))]"
        side="top"
        sideOffset={6}
        {...contentProps}
      >
        <DropdownMenuRadioGroup
          onValueChange={(next) => {
            const nextValue = String(next)
            if (valueProp === undefined) setUncontrolled(nextValue)
            onValueChange?.(nextValue)
          }}
          value={value}
        >
          {groups.map((group, index) => (
            <React.Fragment key={group.label ?? index}>
              {index > 0 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuGroup>
                {group.label ? <DropdownMenuLabel>{group.label}</DropdownMenuLabel> : null}
                {group.options.map((option) => (
                  <DropdownMenuRadioItem
                    disabled={option.disabled}
                    key={option.value}
                    value={option.value}
                  >
                    {option.icon}
                    <span
                      className="flex min-w-0 flex-col"
                      data-bcn="model-selector"
                      data-slot="menu-item-text"
                    >
                      <span>{option.label}</span>
                      {option.description ? (
                        <span data-bcn="model-selector" data-slot="menu-item-description">
                          {option.description}
                        </span>
                      ) : null}
                    </span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuGroup>
            </React.Fragment>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
