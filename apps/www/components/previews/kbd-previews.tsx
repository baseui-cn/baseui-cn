"use client"

import type * as React from "react"

import { ArrowDownIcon, ArrowUpIcon, CommandIcon, CornerDownLeftIcon, SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

function KbdPreview() {
  return (
    <div className="flex flex-col items-center gap-4">
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      <p className="text-sm text-muted-foreground">
        Press{" "}
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <span>+</span>
          <Kbd>B</Kbd>
        </KbdGroup>{" "}
        to toggle the sidebar.
      </p>
    </div>
  )
}

function KbdGroupPreview() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <KbdGroup>
          <Kbd>
            <ArrowUpIcon />
          </Kbd>
          <Kbd>
            <ArrowDownIcon />
          </Kbd>
        </KbdGroup>
        Navigate
      </span>
      <span className="flex items-center gap-1.5">
        <Kbd>
          <CornerDownLeftIcon />
        </Kbd>
        Open
      </span>
      <span className="flex items-center gap-1.5">
        <Kbd>Esc</Kbd>
        Close
      </span>
    </div>
  )
}

function KbdButtonPreview() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button className="w-56 justify-start text-muted-foreground" size="sm" variant="outline">
        <SearchIcon />
        <span className="flex-1 text-start">Search docs</span>
        <KbdGroup>
          <Kbd>
            <CommandIcon />
          </Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <Tooltip>
        <TooltipTrigger render={<Button size="sm" variant="secondary" />}>Save</TooltipTrigger>
        <TooltipContent>
          Save draft{" "}
          <KbdGroup className="ms-1">
            <Kbd>⌘</Kbd>
            <Kbd>S</Kbd>
          </KbdGroup>
        </TooltipContent>
      </Tooltip>
    </div>
  )
}

export const kbdPreviewMap: Record<string, React.ComponentType> = {
  "kbd-demo": KbdPreview,
  "kbd-group": KbdGroupPreview,
  "kbd-button": KbdButtonPreview,
}
