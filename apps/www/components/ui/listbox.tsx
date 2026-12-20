/*! @license MIT | baseui-cn/listbox | https://baseui-cn.com */
"use client"

import * as React from "react"
import { ListboxPreview as ListboxPrimitive } from "@base-ui/react/listbox"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type ClassName<State> = string | ((state: State) => string | undefined) | undefined

function resolveClassName<State>(className: ClassName<State>, state: State) {
  return typeof className === "function" ? className(state) : className
}

/** Holds the value and selection mode. Renders no element. */
const Listbox = ListboxPrimitive.Root

function ListboxLabel({ className, ...props }: ListboxPrimitive.Label.Props) {
  return (
    <ListboxPrimitive.Label
      data-bcn="listbox"
      data-slot="listbox-label"
      className={(state) =>
        cn("mb-2 text-sm/5 font-medium text-foreground", resolveClassName(className, state))
      }
      {...props}
    />
  )
}

function ListboxList({ className, ...props }: ListboxPrimitive.List.Props) {
  return (
    <ListboxPrimitive.List
      data-bcn="listbox"
      data-slot="listbox"
      className={(state) =>
        cn(
          "box-border flex max-h-72 w-full min-w-0 flex-col gap-px overflow-y-auto overscroll-contain rounded-lg border border-input bg-background p-1 text-foreground scroll-py-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring has-[[data-highlighted]:focus-visible]:border-ring forced-colors:focus-visible:outline-[Highlight] data-[orientation=horizontal]:max-h-none data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overflow-y-hidden data-[disabled]:cursor-not-allowed data-[disabled]:bg-muted data-[disabled]:opacity-60",
          resolveClassName(className, state)
        )
      }
      {...props}
    />
  )
}

function ListboxItem({ className, children, ...props }: ListboxPrimitive.Item.Props) {
  return (
    <ListboxPrimitive.Item
      data-bcn="listbox"
      data-slot="listbox-item"
      className={(state) =>
        cn(
          "group/option box-border flex min-h-8 w-full min-w-0 cursor-default items-center gap-2 rounded-[max(0px,calc(var(--radius)-2px))] px-2 py-1.5 text-sm/5 wrap-anywhere outline-none select-none pointer-coarse:min-h-11 [&_:where(svg:not([class*='size-']))]:size-4 [&_svg]:shrink-0 [&_svg]:pointer-events-none data-[highlighted]:bg-muted data-[selected]:font-medium data-[disabled]:pointer-events-none data-[disabled]:text-muted-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring forced-colors:data-[highlighted]:outline-2 forced-colors:data-[highlighted]:outline-[Highlight] [[data-orientation=horizontal]>&]:w-auto [[data-orientation=horizontal]>&]:shrink-0",
          resolveClassName(className, state)
        )
      }
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
      <ListboxPrimitive.ItemIndicator
        data-bcn="listbox"
        data-slot="listbox-item-indicator"
        keepMounted
        className="ms-auto flex size-4 shrink-0 items-center justify-center text-primary opacity-0 transition-opacity duration-100 data-[selected]:opacity-100 motion-reduce:transition-none [&_svg]:size-3.5"
      >
        <CheckIcon aria-hidden="true" />
      </ListboxPrimitive.ItemIndicator>
    </ListboxPrimitive.Item>
  )
}

function ListboxGroup({ className, ...props }: ListboxPrimitive.Group.Props) {
  return (
    <ListboxPrimitive.Group
      data-bcn="listbox"
      data-slot="listbox-group"
      className={(state) => cn("[&+&]:mt-1", resolveClassName(className, state))}
      {...props}
    />
  )
}

function ListboxGroupLabel({ className, ...props }: ListboxPrimitive.GroupLabel.Props) {
  return (
    <ListboxPrimitive.GroupLabel
      data-bcn="listbox"
      data-slot="listbox-group-label"
      className={(state) =>
        cn("px-2 py-1.5 text-xs/4.5 font-medium text-muted-foreground", resolveClassName(className, state))
      }
      {...props}
    />
  )
}

export { Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxLabel, ListboxList, ListboxPrimitive }
