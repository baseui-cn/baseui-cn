import { existsSync } from "fs"
import path from "path"
import {
  fetchComponent,
  fetchRegistry,
  type ComponentEntry,
  type RegistryListEntry,
} from "../utils/registry"
import { detectPackageManager, runner, type PackageManager } from "../utils/package-manager"
import { fetchProIndex, isProName, normalizeItemName, proSlug } from "../utils/pro"

export const SITE_URL = "https://baseui-cn.com"
const DOCS_FETCH_TIMEOUT_MS = 6000

export type ItemType = "component" | "block"

export function docsUrl(name: string) {
  return `${SITE_URL}/docs/components/${name}`
}

/** Free items, then Pro items ("@pro/<name>") when the Pro registry can be reached. */
async function allItems(): Promise<RegistryListEntry[]> {
  const [{ components }, pro] = await Promise.all([fetchRegistry(), fetchProIndex()])
  return [...components, ...pro]
}

export async function listItems(filter: { type?: ItemType; tag?: string } = {}) {
  const components = await allItems()
  const tag = filter.tag?.toLowerCase()
  return components.filter(
    (item) =>
      (!filter.type || item.type === filter.type) &&
      (!tag || item.tags?.some((t) => t.toLowerCase() === tag))
  )
}

function words(value: string) {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

/** Scores an item against a free-text query. 0 means no match. */
export function scoreItem(item: RegistryListEntry, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return 0
  const name = item.name.toLowerCase()
  const spacedName = name.replace(/-/g, " ")
  const tags = (item.tags ?? []).map((t) => t.toLowerCase())
  const description = item.description.toLowerCase()

  let score = 0
  if (name === q || spacedName === q) score += 100
  else if (name.startsWith(q) || spacedName.startsWith(q)) score += 60
  else if (name.includes(q) || spacedName.includes(q)) score += 40
  if (tags.includes(q)) score += 30
  if (description.includes(q)) score += 20

  const nameWords = words(item.name)
  const descriptionWords = new Set(words(item.description))
  for (const term of words(q)) {
    if (nameWords.some((w) => w === term)) score += 15
    else if (nameWords.some((w) => w.startsWith(term))) score += 8
    if (tags.includes(term)) score += 6
    if (descriptionWords.has(term)) score += 4
    else if ([...descriptionWords].some((w) => w.startsWith(term) && term.length > 2)) score += 2
  }
  return score
}

// Common names from other libraries that map to a baseui-cn item.
const ALIASES: Record<string, string[]> = {
  modal: ["dialog", "alert-dialog"],
  sheet: ["drawer"],
  "bottom sheet": ["drawer"],
  dropdown: ["dropdown-menu", "select"],
  menu: ["dropdown-menu", "context-menu", "menubar", "navigation-menu"],
  "right click": ["context-menu"],
  "right-click": ["context-menu"],
  contextmenu: ["context-menu"],
  popup: ["popover"],
  hovercard: ["preview-card"],
  "hover card": ["preview-card"],
  notification: ["toast"],
  snackbar: ["toast"],
  sonner: ["toast"],
  loader: ["spinner", "skeleton"],
  loading: ["spinner", "skeleton"],
  datagrid: ["data-grid", "table"],
  grid: ["data-grid"],
  calendar: ["date-picker"],
  list: ["listbox"],
  password: ["password-field"],
  otp: ["otp-field"],
  pin: ["otp-field"],
  palette: ["command"],
  "command palette": ["command"],
  divider: ["separator"],
  keyboard: ["kbd"],
  shortcut: ["kbd"],
  hotkey: ["kbd"],
  nav: ["navigation-menu", "sidebar", "breadcrumb"],
  layout: [
    "app-shell",
    "sidebar",
    "chat-shell",
    "editor-shell",
    "inbox-shell",
    "portal-shell",
    "settings-shell",
  ],
  inbox: ["inbox-shell", "list-detail"],
  mail: ["inbox-shell"],
  settings: ["settings-shell", "settings-pages"],
  portal: ["portal-shell"],
  editor: ["editor-shell"],
  tree: ["editor-shell"],
  "chat history": ["chat-shell"],
  kanban: ["pipeline-board"],
  pipeline: ["pipeline-board"],
  board: ["pipeline-board"],
  crm: ["pipeline-board"],
  crud: ["resource-table", "record-form"],
  "list page": ["resource-table"],
  "saved views": ["resource-table"],
  "bulk actions": ["resource-table"],
  "record page": ["record-detail"],
  timeline: ["record-detail", "activity-log"],
  "detail page": ["record-detail"],
  "create form": ["record-form"],
  "edit form": ["record-form"],
  "master detail": ["list-detail"],
  "split view": ["list-detail"],
  csv: ["import-wizard"],
  import: ["import-wizard"],
  upload: ["import-wizard"],
  "audit log": ["activity-log"],
  history: ["activity-log"],
  dashboard: ["kpi-dashboard"],
  chart: ["kpi-dashboard"],
  analytics: ["kpi-dashboard"],
  kpi: ["kpi-dashboard"],
  metrics: ["kpi-dashboard"],
  billing: ["billing-settings"],
  pricing: ["billing-settings"],
  subscription: ["billing-settings"],
  invoices: ["billing-settings"],
  members: ["settings-pages"],
  "api keys": ["settings-pages"],
  preferences: ["settings-pages"],
  summary: ["ai-insight-card"],
  insight: ["ai-insight-card"],
  citations: ["ai-insight-card"],
  auth: ["login", "signup"],
  "sign in": ["login"],
  "sign up": ["signup"],
  radio: ["radio-group"],
  toggle: ["toggle", "switch"],
}

export async function searchItems(query: string, limit = 10) {
  const components = await allItems()
  const aliased = new Set(ALIASES[query.trim().toLowerCase()] ?? [])
  return components
    .map((item) => ({
      item,
      score: scoreItem(item, query) + (aliased.has(item.name) ? 50 : 0),
    }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map((result) => result.item)
}

export async function splitKnownNames(names: string[]) {
  const components = await allItems()
  const known = new Set(components.map((item) => item.name))
  const unique = [...new Set(names.map(normalizeItemName).filter(Boolean))]
  // A Pro name is passed through even when the Pro index is unreachable:
  // the Pro registry gives the real answer when the item is fetched.
  const isKnown = (name: string) => known.has(name) || isProName(name)
  return {
    found: unique.filter(isKnown),
    missing: unique.filter((name) => !isKnown(name)),
  }
}

function editDistance(a: string, b: string) {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j]! + 1,
        current[j - 1]! + 1,
        previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
    }
    previous = current
  }
  return previous[b.length]!
}

/** Close names for an unknown one: misspellings first, then search matches. */
export async function suggestionsFor(name: string) {
  const components = await allItems()
  const query = name.trim().toLowerCase()
  const misspelt = components
    .map((item) => ({ name: item.name, distance: editDistance(query, item.name) }))
    .filter((match) => match.distance <= Math.max(1, Math.floor(query.length / 3)))
    .sort((a, b) => a.distance - b.distance)
    .map((match) => match.name)
  const searched = (await searchItems(query, 3)).map((item) => item.name)
  return [...new Set([...misspelt, ...searched])].slice(0, 3)
}

export async function getItem(name: string): Promise<ComponentEntry> {
  return fetchComponent(name)
}

export async function fetchDocsMarkdown(name: string): Promise<string | null> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), DOCS_FETCH_TIMEOUT_MS)
  try {
    const res = await fetch(`${docsUrl(name)}.md`, { signal: controller.signal })
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

export interface ProjectState {
  cwd: string
  packageManager: PackageManager
  hasBaseuiConfig: boolean
  hasShadcnConfig: boolean
}

export async function readProjectState(cwd = process.cwd()): Promise<ProjectState> {
  return {
    cwd,
    packageManager: await detectPackageManager(cwd),
    hasBaseuiConfig: existsSync(path.join(cwd, "baseui-cn.json")),
    hasShadcnConfig: existsSync(path.join(cwd, "components.json")),
  }
}

function commandLine(pm: PackageManager, pkg: string, args: string[]) {
  const { command, args: full } = runner(pm, pkg, args)
  return [command, ...full].join(" ")
}

export function addCommands(names: string[], project: ProjectState) {
  const pm = project.packageManager
  return {
    init: commandLine(pm, "baseui-cn@latest", ["init", "--yes"]),
    add: commandLine(pm, "baseui-cn@latest", ["add", ...names, "--yes"]),
    login: commandLine(pm, "baseui-cn@latest", ["login"]),
    shadcn: commandLine(pm, "shadcn@latest", [
      "add",
      ...names.map((name) =>
        isProName(name) ? `@baseui-cn-pro/${proSlug(name)}` : `${SITE_URL}/r/${name}.json`
      ),
    ]),
  }
}
