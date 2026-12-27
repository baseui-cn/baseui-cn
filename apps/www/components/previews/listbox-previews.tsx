"use client"

import * as React from "react"
import { FileText, Image as ImageIcon, Music, Video } from "lucide-react"

import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxLabel,
  ListboxList,
} from "@/components/ui/listbox"

const regions = [
  { value: "us-east", label: "US East (Virginia)" },
  { value: "us-west", label: "US West (Oregon)" },
  { value: "eu-central", label: "EU Central (Frankfurt)" },
  { value: "ap-south", label: "Asia Pacific (Mumbai)" },
  { value: "ap-northeast", label: "Asia Pacific (Tokyo)", disabled: true },
]

function ListboxDemoPreview() {
  const [value, setValue] = React.useState<string | null>("eu-central")

  return (
    <div className="w-full max-w-xs">
      <Listbox value={value} onValueChange={setValue}>
        <ListboxLabel>Deploy region</ListboxLabel>
        <ListboxList>
          {regions.map((region) => (
            <ListboxItem key={region.value} value={region.value} disabled={region.disabled}>
              {region.label}
            </ListboxItem>
          ))}
        </ListboxList>
      </Listbox>
      <p className="mt-2 text-xs text-muted-foreground">Selected: {value ?? "none"}</p>
    </div>
  )
}

const permissions = ["Read", "Write", "Comment", "Invite members", "Manage billing", "Delete project"]

function ListboxMultiplePreview() {
  const [value, setValue] = React.useState<string[]>(["Read", "Comment"])

  return (
    <div className="w-full max-w-xs">
      <Listbox multiple value={value} onValueChange={setValue}>
        <ListboxLabel>Permissions</ListboxLabel>
        <ListboxList>
          {permissions.map((permission) => (
            <ListboxItem key={permission} value={permission}>
              {permission}
            </ListboxItem>
          ))}
        </ListboxList>
      </Listbox>
      <p className="mt-2 text-xs text-muted-foreground">
        {value.length} of {permissions.length} selected
      </p>
    </div>
  )
}

const files = [
  { name: "brief.pdf", icon: FileText },
  { name: "cover.png", icon: ImageIcon },
  { name: "teaser.mp4", icon: Video },
  { name: "theme.mp3", icon: Music },
  { name: "notes.txt", icon: FileText },
]

function ListboxOptInPreview() {
  const [value, setValue] = React.useState<string[]>([])

  return (
    <div className="w-full max-w-xs">
      <Listbox multiple="opt-in" value={value} onValueChange={setValue}>
        <ListboxLabel>Files</ListboxLabel>
        <ListboxList>
          {files.map((file) => (
            <ListboxItem key={file.name} value={file.name}>
              <file.icon aria-hidden="true" className="text-muted-foreground" />
              {file.name}
            </ListboxItem>
          ))}
        </ListboxList>
      </Listbox>
      <p className="mt-2 text-xs text-muted-foreground">
        Click to select one file. Hold Ctrl, Cmd or Shift to select more.
        {value.length ? ` Selected: ${value.join(", ")}` : ""}
      </p>
    </div>
  )
}

const models = [
  { provider: "Anthropic", items: ["Claude Opus", "Claude Sonnet", "Claude Haiku"] },
  { provider: "Open weights", items: ["Llama", "Mistral", "Qwen"] },
]

function ListboxGroupsPreview() {
  return (
    <div className="w-full max-w-xs">
      <Listbox defaultValue="Claude Sonnet">
        <ListboxLabel>Model</ListboxLabel>
        <ListboxList>
          {models.map((group) => (
            <ListboxGroup key={group.provider}>
              <ListboxGroupLabel>{group.provider}</ListboxGroupLabel>
              {group.items.map((model) => (
                <ListboxItem key={model} value={model}>
                  {model}
                </ListboxItem>
              ))}
            </ListboxGroup>
          ))}
        </ListboxList>
      </Listbox>
    </div>
  )
}

const sizes = ["XS", "S", "M", "L", "XL", "XXL"]

function ListboxHorizontalPreview() {
  return (
    <div className="w-full max-w-sm">
      <Listbox orientation="horizontal" defaultValue="M" activateOnFocus>
        <ListboxLabel>Size</ListboxLabel>
        <ListboxList className="w-fit max-w-full">
          {sizes.map((size) => (
            <ListboxItem key={size} value={size} className="min-w-12 justify-center">
              {size}
            </ListboxItem>
          ))}
        </ListboxList>
      </Listbox>
    </div>
  )
}

export const listboxPreviewMap: Record<string, React.ComponentType> = {
  listbox: ListboxDemoPreview,
  "listbox-demo": ListboxDemoPreview,
  "listbox-multiple": ListboxMultiplePreview,
  "listbox-opt-in": ListboxOptInPreview,
  "listbox-groups": ListboxGroupsPreview,
  "listbox-horizontal": ListboxHorizontalPreview,
}
