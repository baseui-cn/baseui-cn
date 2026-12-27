import { dirname, join } from "path"
import { fileURLToPath } from "url"

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))

export const REPO_ROOT = join(SCRIPT_DIR, "..")
export const UI_DIR = join(REPO_ROOT, "apps", "www", "components", "ui")
export const REGISTRY_DIR = join(REPO_ROOT, "packages", "registry", "registry")
export const PUBLIC_REGISTRY_DIR = join(REPO_ROOT, "apps", "www", "public", "registry")
export const CLI_REGISTRY_DIR = join(REPO_ROOT, "packages", "cli", "registry")
export const REGISTRY_PACKAGE_INDEX = join(REPO_ROOT, "packages", "registry", "index.json")
export const SITE_CATALOG_FILE = join(
  REPO_ROOT,
  "apps",
  "www",
  "lib",
  "__generated__",
  "catalog.json"
)
export const CLI_PACKAGE_FILE = join(REPO_ROOT, "packages", "cli", "package.json")

export const SECTION_ORDER = [
  "Display",
  "Form",
  "Overlays",
  "Layout",
  "Navigation & Data",
  "AI",
  "Blocks",
]

const COMPONENT_BADGE = "New"
const BASE_UI_VERSION = "1.10.0"

function slugToLabel(name) {
  return name.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function slugToExportName(name) {
  return name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")
}

function defineEntry(name, meta) {
  const targetPath = meta.targetPath ?? `${name}.tsx`
  const files = meta.files?.map((file) => ({
    sourcePath: file.sourcePath,
    targetPath: file.targetPath,
    type: file.type ?? meta.type ?? "component",
  })) ?? [
    {
      sourcePath: meta.sourcePath ?? `${name}.tsx`,
      targetPath,
      type: meta.type ?? "component",
    },
  ]

  return {
    name,
    type: meta.type ?? "component",
    label: meta.label ?? slugToLabel(name),
    section: meta.section,
    description: meta.description,
    tags: meta.tags,
    deps: meta.deps ?? [],
    registryDeps: meta.registryDeps ?? [],
    sourcePath: files[0].sourcePath,
    targetPath: files[0].targetPath,
    files,
    installedPath: meta.installedPath ?? `components/ui/${targetPath}`,
    exportName: meta.exportName ?? slugToExportName(name),
    badge: meta.badge,
    baseUIPrimitive: meta.baseUIPrimitive,
  }
}

export const componentMeta = {
  // Display
  button: defineEntry("button", {
    section: "Display",
    description: "A clickable element that triggers an action.",
    tags: ["form", "primitive"],
    baseUIPrimitive: "Button",
    deps: ["@base-ui/react", "class-variance-authority"],
    registryDeps: ["utils", "spinner"],
  }),
  badge: defineEntry("badge", {
    section: "Display",
    description: "A small status descriptor for UI elements.",
    tags: ["display", "primitive"],
    deps: ["@base-ui/react", "class-variance-authority"],
    registryDeps: ["utils"],
  }),
  alert: defineEntry("alert", {
    section: "Display",
    description: "A semantic feedback container for errors, warnings, and status messaging.",
    tags: ["display", "feedback"],
    deps: ["class-variance-authority"],
    registryDeps: ["utils"],
  }),
  avatar: defineEntry("avatar", {
    section: "Display",
    description: "An image element with a fallback for representing the user.",
    tags: ["display", "primitive"],
    baseUIPrimitive: "Avatar",
    deps: ["@base-ui/react", "class-variance-authority"],
    registryDeps: ["utils"],
  }),
  card: defineEntry("card", {
    section: "Display",
    description: "A container for grouping related content and actions.",
    tags: ["display", "layout"],
    deps: ["@base-ui/react", "class-variance-authority"],
    registryDeps: ["utils"],
  }),
  item: defineEntry("item", {
    section: "Display",
    description: "A flexible list item component with media, content, actions, and variants.",
    tags: ["display", "layout", "list"],
    deps: ["@base-ui/react", "class-variance-authority"],
    registryDeps: ["utils", "separator"],
  }),
  separator: defineEntry("separator", {
    section: "Display",
    description: "Visually or semantically separates content.",
    tags: ["display", "primitive"],
    baseUIPrimitive: "Separator",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  "scroll-area": defineEntry("scroll-area", {
    section: "Display",
    description: "Augments native scroll functionality for custom, cross-browser styling.",
    tags: ["display", "layout"],
    baseUIPrimitive: "ScrollArea",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  skeleton: defineEntry("skeleton", {
    section: "Display",
    description: "Loading placeholder with pulse animation.",
    tags: ["display", "feedback"],
    registryDeps: ["utils"],
  }),
  spinner: defineEntry("spinner", {
    section: "Display",
    description: "An animated loading spinner indicator.",
    tags: ["display", "feedback"],
    deps: ["lucide-react"],
    registryDeps: ["utils"],
  }),
  kbd: defineEntry("kbd", {
    section: "Display",
    label: "Kbd",
    description: "Displays a keyboard key or shortcut.",
    tags: ["display", "primitive"],
    badge: COMPONENT_BADGE,
    registryDeps: ["utils"],
  }),
  progress: defineEntry("progress", {
    section: "Display",
    description: "Displays an indicator showing the completion progress of a task.",
    tags: ["display", "feedback"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Progress",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  toggle: defineEntry("toggle", {
    section: "Display",
    description: "A two-state button that can be toggled on or off.",
    tags: ["form", "primitive", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Toggle",
    deps: ["@base-ui/react", "class-variance-authority"],
    registryDeps: ["utils"],
  }),
  "toggle-group": defineEntry("toggle-group", {
    section: "Display",
    description: "A set of two-state buttons grouped together.",
    tags: ["form", "primitive", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "ToggleGroup",
    deps: ["@base-ui/react", "class-variance-authority"],
    registryDeps: ["utils", "toggle"],
  }),

  // Form
  input: defineEntry("input", {
    section: "Form",
    description: "A text input field.",
    tags: ["form", "primitive"],
    baseUIPrimitive: "Input",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  textarea: defineEntry("textarea", {
    section: "Form",
    description: "A multi-line text input field.",
    tags: ["form", "primitive"],
    registryDeps: ["utils"],
  }),
  label: defineEntry("label", {
    section: "Form",
    description: "Accessible form label with required indicator.",
    tags: ["form", "primitive"],
    registryDeps: ["utils"],
  }),
  field: defineEntry("field", {
    section: "Form",
    description:
      "A form field component that provides labeling, description, and validation for form controls.",
    tags: ["form", "layout"],
    baseUIPrimitive: "Field",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  form: defineEntry("form", {
    section: "Form",
    description:
      "A Base UI form wrapper for submission handling, validation wiring, and consistent layout.",
    tags: ["form", "layout", "validation"],
    baseUIPrimitive: "Form",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  fieldset: defineEntry("fieldset", {
    section: "Form",
    description: "A semantic form section wrapper with a legend for grouped inputs.",
    tags: ["form", "layout", "semantic"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Fieldset",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  checkbox: defineEntry("checkbox", {
    section: "Form",
    description: "A control that allows the user to toggle between checked and unchecked states.",
    tags: ["form", "interactive"],
    baseUIPrimitive: "Checkbox",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils"],
  }),
  "checkbox-group": defineEntry("checkbox-group", {
    section: "Form",
    description: "A semantic group for managing multiple related checkboxes with shared state.",
    tags: ["form", "interactive", "group"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "CheckboxGroup",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  switch: defineEntry("switch", {
    section: "Form",
    description: "A control that allows the user to toggle between checked and not checked.",
    tags: ["form", "interactive"],
    baseUIPrimitive: "Switch",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  "radio-group": defineEntry("radio-group", {
    section: "Form",
    description: "A set of checkable buttons where no more than one can be checked at a time.",
    tags: ["form", "interactive"],
    baseUIPrimitive: "RadioGroup + Radio",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  select: defineEntry("select", {
    section: "Form",
    description: "Displays a list of options for the user to pick from, triggered by a button.",
    tags: ["form", "overlay", "interactive"],
    baseUIPrimitive: "Select",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils"],
  }),
  combobox: defineEntry("combobox", {
    section: "Form",
    description: "An input combined with a listbox for selecting from a list of options.",
    tags: ["form", "overlay", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Combobox",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button", "input-group"],
  }),
  autocomplete: defineEntry("autocomplete", {
    section: "Form",
    description: "An input with a list of filtered options that appear as the user types.",
    tags: ["form", "overlay", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Autocomplete",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "scroll-area", "input", "input-group"],
  }),
  "color-picker": defineEntry("color-picker", {
    section: "Form",
    description: "A composable color picker with CSS color input, channels, opacity, and presets.",
    tags: ["form", "color", "overlay", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Popover, Menu, Input, Button",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button", "dropdown-menu", "input-group", "popover", "separator"],
  }),
  slider: defineEntry("slider", {
    section: "Form",
    description: "An input where the user selects a value from within a given range.",
    tags: ["form", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Slider",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  "number-field": defineEntry("number-field", {
    section: "Form",
    description: "A numeric input with increment and decrement buttons.",
    tags: ["form", "primitive", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "NumberField",
    deps: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDeps: ["utils", "label"],
  }),
  "otp-field": defineEntry("otp-field", {
    section: "Form",
    description: "A one-time password input composed of individual character slots.",
    tags: ["form", "primitive", "interactive"],
    badge: "Stable",
    baseUIPrimitive: "OTPField",
    deps: ["@base-ui/react", "class-variance-authority"],
    registryDeps: ["utils"],
  }),
  listbox: defineEntry("listbox", {
    section: "Form",
    description: "An always-visible list of options for single or multiple selection.",
    tags: ["form", "primitive", "interactive"],
    badge: "Preview",
    baseUIPrimitive: "Listbox",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils"],
  }),
  "password-field": defineEntry("password-field", {
    section: "Form",
    description: "A password input with a built-in show and hide toggle.",
    tags: ["form", "primitive", "interactive"],
    badge: "Preview",
    baseUIPrimitive: "PasswordField",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils"],
  }),
  "date-picker": defineEntry("date-picker", {
    section: "Form",
    description:
      "Single-date and date-range calendars with popover inputs, presets, and formatting.",
    tags: ["form", "calendar", "overlay", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Popover",
    deps: ["@base-ui/react", "@daypicker/react", "date-fns", "lucide-react"],
    registryDeps: ["utils", "button", "field", "input", "popover"],
    files: [
      {
        sourcePath: "date-picker.tsx",
        targetPath: "components/ui/date-picker.tsx",
      },
    ],
    installedPath: "components/ui/date-picker.tsx",
    exportName: "DatePicker",
  }),
  "time-picker": defineEntry("time-picker", {
    section: "Form",
    description:
      "Static, popover, and dialog time pickers with clock and list modes, steps, and formatting.",
    tags: ["form", "time", "overlay", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Popover, Dialog",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button", "field", "input", "popover", "dialog"],
    files: [
      {
        sourcePath: "time-picker.tsx",
        targetPath: "components/ui/time-picker.tsx",
      },
    ],
    installedPath: "components/ui/time-picker.tsx",
    exportName: "TimePicker",
  }),
  "input-group": defineEntry("input-group", {
    section: "Form",
    description: "A composite input component with addons, icons, and buttons.",
    tags: ["form", "composite"],
    deps: ["class-variance-authority"],
    registryDeps: ["utils", "button", "input", "textarea"],
  }),

  // Overlays
  dialog: defineEntry("dialog", {
    section: "Overlays",
    description: "A window overlaid on either the primary window or another dialog window.",
    tags: ["overlay", "interactive"],
    baseUIPrimitive: "Dialog",
    deps: ["@base-ui/react", "lucide-react", "class-variance-authority"],
    registryDeps: ["utils", "button"],
  }),
  "alert-dialog": defineEntry("alert-dialog", {
    section: "Overlays",
    description:
      "A modal dialog that interrupts the user with important content and expects a response.",
    tags: ["overlay", "interactive"],
    baseUIPrimitive: "AlertDialog",
    deps: ["@base-ui/react"],
    registryDeps: ["utils", "button"],
  }),
  drawer: defineEntry("drawer", {
    section: "Overlays",
    description: "A panel that slides in from the edge of the screen.",
    tags: ["overlay", "interactive", "mobile"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Drawer",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  popover: defineEntry("popover", {
    section: "Overlays",
    description: "Displays rich content in a portal, triggered by a button.",
    tags: ["overlay", "interactive"],
    baseUIPrimitive: "Popover",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  tooltip: defineEntry("tooltip", {
    section: "Overlays",
    description: "A popup that displays information related to an element when focused or hovered.",
    tags: ["overlay", "interactive"],
    baseUIPrimitive: "Tooltip",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  "preview-card": defineEntry("preview-card", {
    section: "Overlays",
    description: "A card that appears on hover to preview linked content.",
    tags: ["overlay", "display"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "PreviewCard",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  "dropdown-menu": defineEntry("dropdown-menu", {
    section: "Overlays",
    description:
      "Displays a menu to the user, such as a set of actions or functions, triggered by a button.",
    tags: ["overlay", "interactive", "navigation"],
    baseUIPrimitive: "Menu",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils"],
  }),
  "context-menu": defineEntry("context-menu", {
    section: "Overlays",
    description:
      "Displays a menu at the pointer when the user right clicks or long presses an area.",
    tags: ["overlay", "interactive"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "ContextMenu",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "dropdown-menu"],
  }),
  toast: defineEntry("toast", {
    section: "Overlays",
    description: "A succinct message that is displayed temporarily.",
    tags: ["overlay", "feedback"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Toast",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils"],
  }),
  command: defineEntry("command", {
    section: "Overlays",
    description: "A command palette component for searching and executing actions.",
    tags: ["overlay", "navigation"],
    badge: COMPONENT_BADGE,
    registryDeps: ["utils", "autocomplete"],
  }),

  // Layout
  collapsible: defineEntry("collapsible", {
    section: "Layout",
    description: "An interactive component which expands or collapses a panel.",
    tags: ["disclosure", "interactive"],
    baseUIPrimitive: "Collapsible",
    deps: ["@base-ui/react"],
    registryDeps: ["utils"],
  }),
  accordion: defineEntry("accordion", {
    section: "Layout",
    description:
      "A vertically stacked set of interactive headings that each reveal a section of content.",
    tags: ["disclosure", "interactive"],
    baseUIPrimitive: "Accordion",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils"],
  }),
  frame: defineEntry("frame", {
    section: "Layout",
    description: "A layered panel shell for grouping sections, headers, and supporting content.",
    tags: ["layout", "display"],
    badge: COMPONENT_BADGE,
    registryDeps: ["utils"],
  }),
  sidebar: defineEntry("sidebar", {
    section: "Layout",
    description:
      "A composable app sidebar that collapses to an icon rail on desktop and opens as a Base UI Drawer on phones.",
    tags: ["layout", "navigation"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button", "drawer", "separator", "tooltip"],
  }),
  tabs: defineEntry("tabs", {
    section: "Layout",
    description:
      "A set of layered sections of content known as tab panels that are displayed one at a time.",
    tags: ["navigation", "interactive"],
    baseUIPrimitive: "Tabs",
    deps: ["@base-ui/react", "class-variance-authority"],
    registryDeps: ["utils"],
  }),

  // Navigation & Data
  table: defineEntry("table", {
    section: "Navigation & Data",
    description: "Semantic table primitives for displaying data.",
    tags: ["data", "display"],
    registryDeps: ["utils"],
  }),
  "data-grid": defineEntry("data-grid", {
    section: "Navigation & Data",
    description:
      "A composable TanStack data grid family with editing, virtualization, drag-and-drop, and Base UI-friendly controls.",
    tags: ["data", "table", "interactive"],
    badge: COMPONENT_BADGE,
    installedPath: "components/data-grid/*",
    exportName: "DataGrid",
    deps: [
      "@dnd-kit/core",
      "@dnd-kit/modifiers",
      "@dnd-kit/sortable",
      "@dnd-kit/utilities",
      "@tanstack/react-table@^9.2.8",
      "@tanstack/react-virtual",
      "class-variance-authority",
      "clsx",
      "lucide-react",
      "tailwind-merge",
    ],
    registryDeps: [
      "utils",
      "badge",
      "button",
      "card",
      "checkbox",
      "dialog",
      "date-picker",
      "dropdown-menu",
      "field",
      "input",
      "input-group",
      "label",
      "number-field",
      "popover",
      "radio-group",
      "scroll-area",
      "select",
      "separator",
      "skeleton",
      "spinner",
      "switch",
      "textarea",
      "tooltip",
    ],
    files: [
      {
        sourcePath: "apps/www/components/data-grid/data-grid.tsx",
        targetPath: "components/data-grid/data-grid.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-utils.ts",
        targetPath: "components/data-grid/data-grid-utils.ts",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-mutations.ts",
        targetPath: "components/data-grid/data-grid-mutations.ts",
      },
      {
        sourcePath: "apps/www/components/data-grid/table-features.ts",
        targetPath: "components/data-grid/table-features.ts",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-column-filter.tsx",
        targetPath: "components/data-grid/data-grid-column-filter.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-filter-menu.tsx",
        targetPath: "components/data-grid/data-grid-filter-menu.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-filter-client.ts",
        targetPath: "components/data-grid/data-grid-filter-client.ts",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-filter-server.ts",
        targetPath: "components/data-grid/data-grid-filter-server.ts",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-column-header.tsx",
        targetPath: "components/data-grid/data-grid-column-header.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-column-visibility.tsx",
        targetPath: "components/data-grid/data-grid-column-visibility.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-editing.tsx",
        targetPath: "components/data-grid/data-grid-editing.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-inline-editor.tsx",
        targetPath: "components/data-grid/data-grid-inline-editor.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-inline-layout.tsx",
        targetPath: "components/data-grid/data-grid-inline-layout.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-pagination.tsx",
        targetPath: "components/data-grid/data-grid-pagination.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-scroll-area.tsx",
        targetPath: "components/data-grid/data-grid-scroll-area.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-table.tsx",
        targetPath: "components/data-grid/data-grid-table.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-table-dnd.tsx",
        targetPath: "components/data-grid/data-grid-table-dnd.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-table-dnd-rows.tsx",
        targetPath: "components/data-grid/data-grid-table-dnd-rows.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-table-dnd-combined.tsx",
        targetPath: "components/data-grid/data-grid-table-dnd-combined.tsx",
      },
      {
        sourcePath: "apps/www/components/data-grid/data-grid-table-virtual.tsx",
        targetPath: "components/data-grid/data-grid-table-virtual.tsx",
      },
      {
        sourcePath: "apps/www/hooks/use-editable-data-grid.ts",
        targetPath: "hooks/use-editable-data-grid.ts",
      },
      {
        sourcePath: "apps/www/hooks/use-data-grid-feature-data.ts",
        targetPath: "hooks/use-data-grid-feature-data.ts",
      },
      {
        sourcePath: "apps/www/types/data-grid-data-source.ts",
        targetPath: "types/data-grid-data-source.ts",
      },
      {
        sourcePath: "apps/www/types/data-grid-filter.ts",
        targetPath: "types/data-grid-filter.ts",
      },
      {
        sourcePath: "apps/www/components/ui/rating.tsx",
        targetPath: "components/ui/rating.tsx",
      },
    ],
  }),
  breadcrumb: defineEntry("breadcrumb", {
    section: "Navigation & Data",
    description: "Displays the path to the current resource using a hierarchy of links.",
    tags: ["navigation", "display"],
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils"],
  }),
  pagination: defineEntry("pagination", {
    section: "Navigation & Data",
    description: "Page navigation with first, last, next, and previous buttons.",
    tags: ["navigation", "interactive"],
    deps: ["lucide-react"],
    registryDeps: ["utils", "button"],
  }),
  menubar: defineEntry("menubar", {
    section: "Navigation & Data",
    description:
      "A visually persistent menu common in desktop applications providing quick access to commands.",
    tags: ["navigation", "interactive", "overlay"],
    baseUIPrimitive: "Menubar",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "dropdown-menu"],
  }),
  "navigation-menu": defineEntry("navigation-menu", {
    section: "Navigation & Data",
    description: "A collection of navigation links with sub-menus that appear on hover.",
    tags: ["navigation", "interactive", "overlay"],
    baseUIPrimitive: "NavigationMenu",
    deps: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDeps: ["utils"],
  }),

  // AI
  message: defineEntry("message", {
    section: "AI",
    description:
      "A chat message for user and assistant turns, with avatar, header, typing indicator and actions.",
    tags: ["ai", "chat", "display"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Avatar, Tooltip",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "avatar", "button", "tooltip"],
  }),
  "message-scroller": defineEntry("message-scroller", {
    section: "AI",
    description:
      "A conversation scroll area that follows streaming replies and offers a jump to the latest message.",
    tags: ["ai", "chat", "layout"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "ScrollArea",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button"],
  }),
  "prompt-input": defineEntry("prompt-input", {
    section: "AI",
    description:
      "A chat input with an auto-growing textarea, attachments, toolbar buttons and a send or stop button.",
    tags: ["ai", "chat", "form"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Button, Tooltip",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button", "spinner", "tooltip"],
  }),
  "model-selector": defineEntry("model-selector", {
    section: "AI",
    description: "A compact menu for picking a model, mode or effort level, with grouped options.",
    tags: ["ai", "chat", "overlay"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Menu",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button", "dropdown-menu"],
  }),
  reasoning: defineEntry("reasoning", {
    section: "AI",
    description:
      "A collapsible panel for model reasoning that opens while thinking and shows how long it took.",
    tags: ["ai", "chat", "disclosure"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Collapsible",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils"],
  }),
  "question-prompt": defineEntry("question-prompt", {
    section: "AI",
    description:
      "A question from the assistant with single or multiple choice options, a free-text answer and skip.",
    tags: ["ai", "chat", "form"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "RadioGroup, CheckboxGroup",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button", "input"],
  }),
  suggestion: defineEntry("suggestion", {
    section: "AI",
    description: "A row of suggested prompts that fill or send a message when picked.",
    tags: ["ai", "chat"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Button",
    deps: ["@base-ui/react"],
    registryDeps: ["utils", "button"],
  }),
  trace: defineEntry("trace", {
    section: "AI",
    description:
      "A list of the steps an agent took, such as thinking, commands, errors and sources, each expandable.",
    tags: ["ai", "chat", "disclosure"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Collapsible",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "spinner"],
  }),
  "code-block": defineEntry("code-block", {
    section: "AI",
    description:
      "A block for generated code with a file name, copy button, line numbers and diff colors.",
    tags: ["ai", "chat", "display"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button"],
  }),
  markdown: defineEntry("markdown", {
    section: "AI",
    description:
      "Renders Markdown from a model as it streams, with code blocks, tables, task lists and safe links.",
    tags: ["ai", "chat", "display"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react", "marked", "remend"],
    registryDeps: ["utils", "code-block"],
  }),
  tool: defineEntry("tool", {
    section: "AI",
    description:
      "A collapsible card for an agent tool call with its status, parameters, approval, result or error.",
    tags: ["ai", "chat", "disclosure"],
    badge: COMPONENT_BADGE,
    baseUIPrimitive: "Collapsible, Button",
    deps: ["@base-ui/react", "lucide-react"],
    registryDeps: ["utils", "button", "spinner"],
  }),

  // Blocks
  "empty-state": defineEntry("empty-state", {
    section: "Blocks",
    type: "block",
    description: "Empty state with icon, title, description, and action.",
    tags: ["block", "feedback"],
    sourcePath: "blocks.tsx",
    targetPath: "blocks.tsx",
    exportName: "EmptyState",
    registryDeps: ["utils"],
  }),
  "ai-chat": defineEntry("ai-chat", {
    section: "Blocks",
    type: "block",
    label: "AI Chat",
    description:
      "A complete chat with streaming replies, reasoning, agent steps, generated code, tool approvals, questions and a model picker.",
    tags: ["block", "ai", "chat"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react", "ai", "@ai-sdk/react"],
    exportName: "AiChatBlock",
    registryDeps: [
      "utils",
      "button",
      "message",
      "message-scroller",
      "model-selector",
      "prompt-input",
      "question-prompt",
      "reasoning",
      "suggestion",
      "tool",
      "trace",
      "code-block",
      "markdown",
    ],
  }),
  "app-shell": defineEntry("app-shell", {
    section: "Blocks",
    type: "block",
    label: "App Shell",
    description:
      "Application layout with a collapsible sidebar, workspace and user menus, nested navigation and a breadcrumb header.",
    tags: ["block", "layout", "navigation"],
    deps: ["@base-ui/react", "lucide-react"],
    exportName: "AppShellBlock",
    registryDeps: [
      "utils",
      "avatar",
      "breadcrumb",
      "collapsible",
      "dropdown-menu",
      "separator",
      "sidebar",
    ],
  }),
  "chat-shell": defineEntry("chat-shell", {
    section: "Blocks",
    type: "block",
    label: "Chat Shell",
    description:
      "AI assistant layout with searchable chat history grouped by date, pinning, rename and delete dialogs, and an account menu.",
    tags: ["block", "layout", "navigation", "ai", "chat"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react"],
    exportName: "ChatShellBlock",
    registryDeps: [
      "alert-dialog",
      "avatar",
      "button",
      "dialog",
      "dropdown-menu",
      "input",
      "input-group",
      "sidebar",
    ],
  }),
  "editor-shell": defineEntry("editor-shell", {
    section: "Blocks",
    type: "block",
    label: "Editor Shell",
    description:
      "Workspace layout for editors and query tools, with a filterable tree on the left, an inspector on the right and a toolbar.",
    tags: ["block", "layout", "navigation"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react"],
    exportName: "EditorShellBlock",
    registryDeps: ["button", "collapsible", "input-group", "sidebar"],
  }),
  "inbox-shell": defineEntry("inbox-shell", {
    section: "Blocks",
    type: "block",
    label: "Inbox Shell",
    description:
      "Three-pane layout for mail, support and messaging, with an icon rail, a filterable list and a detail pane that takes over on phones.",
    tags: ["block", "layout", "navigation"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react"],
    exportName: "InboxShellBlock",
    registryDeps: ["utils", "button", "input-group", "sidebar", "toggle-group"],
  }),
  "portal-shell": defineEntry("portal-shell", {
    section: "Blocks",
    type: "block",
    label: "Portal Shell",
    description:
      "Layout for internal and customer portals, with a full-width header, organization switcher, notifications and links filtered by role.",
    tags: ["block", "layout", "navigation"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react"],
    exportName: "PortalShellBlock",
    registryDeps: ["utils", "avatar", "badge", "button", "dropdown-menu", "popover", "sidebar"],
  }),
  "settings-shell": defineEntry("settings-shell", {
    section: "Blocks",
    type: "block",
    label: "Settings Shell",
    description:
      "Settings layout with grouped pages, keyword search, a back link and a centered form column.",
    tags: ["block", "layout", "navigation", "form"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react"],
    exportName: "SettingsShellBlock",
    registryDeps: ["input-group", "sidebar"],
  }),
  "activity-log": defineEntry("activity-log", {
    section: "Blocks",
    type: "block",
    label: "Activity Log",
    description:
      "Filterable history of who did what and what changed, as a timeline or an audit table, with CSV export.",
    tags: ["block", "saas", "security"],
    badge: COMPONENT_BADGE,
    deps: ["lucide-react"],
    exportName: "ActivityLog",
    registryDeps: ["utils", "avatar", "button", "input-group", "select"],
  }),
  "ai-insight-card": defineEntry("ai-insight-card", {
    section: "Blocks",
    type: "block",
    label: "AI Insight Card",
    description:
      "A short AI summary with a source behind every claim, and a next step that people approve.",
    tags: ["block", "ai", "saas"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react"],
    exportName: "AiInsightCard",
    registryDeps: ["utils", "badge", "button", "popover", "skeleton", "textarea"],
  }),
  "billing-settings": defineEntry("billing-settings", {
    section: "Blocks",
    type: "block",
    label: "Billing Settings",
    description:
      "Current plan, usage limits, a plan picker with the amount due, payment method and invoices.",
    tags: ["block", "saas", "billing"],
    badge: COMPONENT_BADGE,
    deps: ["lucide-react"],
    exportName: "BillingSettings",
    registryDeps: [
      "utils",
      "alert-dialog",
      "badge",
      "button",
      "progress",
      "skeleton",
      "toggle-group",
    ],
  }),
  "import-wizard": defineEntry("import-wizard", {
    section: "Blocks",
    type: "block",
    label: "Import Wizard",
    description:
      "Import a CSV or pasted rows: match columns, fix the cells that are wrong, then save the rest.",
    tags: ["block", "form", "data", "saas"],
    badge: COMPONENT_BADGE,
    deps: ["lucide-react"],
    exportName: "ImportWizard",
    registryDeps: [
      "utils",
      "button",
      "input",
      "progress",
      "select",
      "switch",
      "table",
      "textarea",
      "toggle-group",
    ],
    files: [
      { sourcePath: "import-wizard.tsx", targetPath: "import-wizard.tsx" },
      { sourcePath: "import-wizard-data.ts", targetPath: "import-wizard-data.ts" },
    ],
  }),
  "kpi-dashboard": defineEntry("kpi-dashboard", {
    section: "Blocks",
    type: "block",
    label: "KPI Dashboard",
    description:
      "Headline figures against the previous period, a trend chart, breakdowns and a forecast, with no chart library.",
    tags: ["block", "saas", "analytics"],
    badge: COMPONENT_BADGE,
    deps: ["@base-ui/react", "lucide-react"],
    exportName: "KpiDashboard",
    registryDeps: ["utils", "button", "date-picker", "switch", "tooltip"],
  }),
  "list-detail": defineEntry("list-detail", {
    section: "Blocks",
    type: "block",
    label: "List and Detail",
    description:
      "An inbox-style list with a reading pane: search, filters, bulk actions, arrow keys and a phone layout.",
    tags: ["block", "layout", "data", "saas"],
    badge: COMPONENT_BADGE,
    deps: ["lucide-react"],
    exportName: "ListDetail",
    registryDeps: ["utils", "button", "checkbox", "input-group", "skeleton", "toggle-group"],
  }),
  "pipeline-board": defineEntry("pipeline-board", {
    section: "Blocks",
    type: "block",
    label: "Pipeline Board",
    description:
      "Deals in stages with counts and totals. Drag, use the keyboard or a menu, with undo on a failed save.",
    tags: ["block", "saas", "crm"],
    badge: COMPONENT_BADGE,
    deps: ["@dnd-kit/core", "@dnd-kit/sortable", "@dnd-kit/utilities", "lucide-react"],
    exportName: "PipelineBoard",
    registryDeps: [
      "utils",
      "avatar",
      "badge",
      "button",
      "dialog",
      "dropdown-menu",
      "input-group",
      "radio-group",
      "select",
      "spinner",
      "textarea",
    ],
  }),
  "record-detail": defineEntry("record-detail", {
    section: "Blocks",
    type: "block",
    label: "Record Detail",
    description:
      "The page behind one record: stages, tabs, details edited in place, a timeline with a composer, related records.",
    tags: ["block", "saas", "crm"],
    badge: COMPONENT_BADGE,
    deps: ["lucide-react"],
    exportName: "RecordDetail",
    registryDeps: [
      "utils",
      "avatar",
      "button",
      "dropdown-menu",
      "input",
      "select",
      "tabs",
      "textarea",
      "toggle-group",
    ],
  }),
  "record-form": defineEntry("record-form", {
    section: "Blocks",
    type: "block",
    label: "Record Form",
    description:
      "Create, edit and delete in a drawer or on a page, with validation, unsaved changes and optimistic saves.",
    tags: ["block", "saas", "form"],
    badge: COMPONENT_BADGE,
    deps: [],
    exportName: "RecordFormDrawer",
    registryDeps: [
      "utils",
      "alert-dialog",
      "button",
      "date-picker",
      "drawer",
      "input",
      "select",
      "switch",
      "textarea",
    ],
  }),
  "resource-table": defineEntry("resource-table", {
    section: "Blocks",
    type: "block",
    label: "Resource Table",
    description:
      "A list page on the Data Grid: search, filters, saved views, bulk actions, column choice and CSV export.",
    tags: ["block", "saas", "data", "table"],
    badge: COMPONENT_BADGE,
    deps: ["@tanstack/react-table@^9.2.8", "lucide-react"],
    exportName: "ResourceTable",
    registryDeps: [
      "utils",
      "data-grid",
      "alert-dialog",
      "badge",
      "button",
      "checkbox",
      "dialog",
      "dropdown-menu",
      "input",
      "input-group",
    ],
  }),
  "settings-pages": defineEntry("settings-pages", {
    section: "Blocks",
    type: "block",
    label: "Settings Pages",
    description:
      "Settings navigation and forms, with members and roles, API keys, notifications and a danger zone.",
    tags: ["block", "saas", "settings", "form"],
    badge: COMPONENT_BADGE,
    deps: ["lucide-react"],
    exportName: "SettingsLayout",
    registryDeps: [
      "utils",
      "alert-dialog",
      "avatar",
      "badge",
      "button",
      "checkbox",
      "dialog",
      "dropdown-menu",
      "input",
      "select",
      "textarea",
    ],
  }),
  login: defineEntry("login", {
    section: "Blocks",
    type: "block",
    description: "Card-based login form built with Base UI Form, alerts, and toast success states.",
    tags: ["block", "form", "auth"],
    deps: ["lucide-react", "zod"],
    files: [
      {
        sourcePath: "auth.tsx",
        targetPath: "auth.tsx",
        type: "block",
      },
      {
        sourcePath: "apps/www/components/shared/icons.tsx",
        targetPath: "components/shared/icons.tsx",
        type: "component",
      },
    ],
    installedPath: "components/ui/auth.tsx",
    exportName: "LoginBlock",
    registryDeps: [
      "utils",
      "alert",
      "button",
      "card",
      "checkbox",
      "field",
      "form",
      "input",
      "toast",
    ],
  }),
  signup: defineEntry("signup", {
    section: "Blocks",
    type: "block",
    label: "Sign Up",
    description:
      "Card-based signup form built with Base UI Form, password rules, alerts, and success toasts.",
    tags: ["block", "form", "auth"],
    deps: ["lucide-react", "zod"],
    files: [
      {
        sourcePath: "auth.tsx",
        targetPath: "auth.tsx",
        type: "block",
      },
      {
        sourcePath: "apps/www/components/shared/icons.tsx",
        targetPath: "components/shared/icons.tsx",
        type: "component",
      },
    ],
    installedPath: "components/ui/auth.tsx",
    exportName: "SignupBlock",
    registryDeps: [
      "utils",
      "alert",
      "button",
      "card",
      "checkbox",
      "field",
      "form",
      "input",
      "toast",
    ],
  }),
}

// Preserve the independently installable separator composition.
componentMeta["toggle-group"].registryDeps.push("separator")
componentMeta.fieldset.deps.push("class-variance-authority")

export function buildEntry(name, files, meta, version) {
  return {
    name,
    type: meta.type,
    label: meta.label,
    section: meta.section,
    description: meta.description,
    version,
    baseUIVersion: BASE_UI_VERSION,
    files,
    dependencies: {
      required: meta.deps,
      peer: [],
    },
    registryDependencies: meta.registryDeps,
    tags: meta.tags,
    exportName: meta.exportName,
    installedPath: meta.installedPath,
    ...(meta.badge ? { badge: meta.badge } : {}),
    ...(meta.baseUIPrimitive ? { baseUIPrimitive: meta.baseUIPrimitive } : {}),
  }
}

export function buildCatalog(version) {
  const components = Object.values(componentMeta).map((meta) => ({
    name: meta.name,
    type: meta.type,
    section: meta.section,
    label: meta.label,
    description: meta.description,
    tags: meta.tags,
    version,
    exportName: meta.exportName,
    installedPath: meta.installedPath,
    ...(meta.badge ? { badge: meta.badge } : {}),
    ...(meta.baseUIPrimitive ? { baseUIPrimitive: meta.baseUIPrimitive } : {}),
  }))

  const sections = SECTION_ORDER.map((title) => ({
    title,
    items: components
      .filter((component) => component.section === title)
      .map((component) => ({
        name: component.name,
        label: component.label,
        ...(component.badge ? { badge: component.badge } : {}),
      })),
  })).filter((section) => section.items.length > 0)

  return {
    version,
    components,
    sections,
  }
}
