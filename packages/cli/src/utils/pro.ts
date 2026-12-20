import os from "os"
import path from "path"
import fs from "fs-extra"
import type { ComponentEntry, RegistryListEntry } from "./registry"

/**
 * baseui-cn Pro: items served from a private registry that needs a personal
 * access token. Users install them with the same commands as free items,
 * using an "@pro/" prefix: `baseui-cn add @pro/onboarding-checklist`.
 */

export const PRO_PREFIX = "@pro/"
// The namespace the shadcn CLI uses for the same registry, accepted as an alias.
const PRO_ALIASES = ["@baseui-cn-pro/"]
export const PRO_SITE_URL = "https://baseui-cn.com/pro"
const DEFAULT_PRO_REGISTRY_URL = "https://pro.baseui-cn.com"
const PRO_FETCH_TIMEOUT_MS = 8000
export const PRO_TOKEN_ENV = "BASEUI_CN_PRO_TOKEN"

export class ProAccessError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ProAccessError"
  }
}

export function isProName(name: string) {
  const lower = name.trim().toLowerCase()
  return [PRO_PREFIX, ...PRO_ALIASES].some((prefix) => lower.startsWith(prefix))
}

/** "@pro/x" or "@baseui-cn-pro/x" -> "@pro/x". Free names are returned unchanged. */
export function normalizeItemName(name: string) {
  const lower = name.trim().toLowerCase()
  for (const alias of PRO_ALIASES) {
    if (lower.startsWith(alias)) return `${PRO_PREFIX}${lower.slice(alias.length)}`
  }
  return lower
}

export function proSlug(name: string) {
  return normalizeItemName(name).slice(PRO_PREFIX.length)
}

export function proRegistryUrl() {
  const raw = (process.env.BASEUI_CN_PRO_REGISTRY_URL || DEFAULT_PRO_REGISTRY_URL).replace(
    /\/+$/,
    ""
  )
  const url = new URL(raw)
  const local =
    url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]"
  // Tokens are only ever sent over HTTPS, or to a registry on this machine for testing.
  if (url.protocol !== "https:" && !(url.protocol === "http:" && local)) {
    throw new ProAccessError(
      `BASEUI_CN_PRO_REGISTRY_URL must use https (got ${url.origin}). Tokens are never sent over plain http.`
    )
  }
  return raw
}

function configDir() {
  if (process.env.BASEUI_CN_CONFIG_DIR) return process.env.BASEUI_CN_CONFIG_DIR
  if (process.platform === "win32" && process.env.APPDATA) {
    return path.join(process.env.APPDATA, "baseui-cn")
  }
  return path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "baseui-cn")
}

export function credentialsPath() {
  return path.join(configDir(), "credentials.json")
}

export type TokenSource = "env" | "file"

/** The Pro token from BASEUI_CN_PRO_TOKEN, else the one saved by `baseui-cn login`. */
export async function getProToken(): Promise<{ token: string; source: TokenSource } | null> {
  const fromEnv = process.env[PRO_TOKEN_ENV]?.trim()
  if (fromEnv) return { token: fromEnv, source: "env" }
  try {
    const saved = await fs.readJson(credentialsPath())
    if (typeof saved?.proToken === "string" && saved.proToken) {
      return { token: saved.proToken, source: "file" }
    }
  } catch {
    // No saved credentials.
  }
  return null
}

export async function saveProToken(token: string) {
  const file = credentialsPath()
  await fs.ensureDir(path.dirname(file))
  await fs.writeFile(file, `${JSON.stringify({ proToken: token }, null, 2)}\n`, { mode: 0o600 })
  // writeFile keeps the mode of an existing file, so set it explicitly too.
  await fs.chmod(file, 0o600).catch(() => null)
}

export async function removeProToken() {
  const file = credentialsPath()
  if (!(await fs.pathExists(file))) return false
  await fs.remove(file)
  return true
}

async function proFetch(pathname: string, token?: string) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), PRO_FETCH_TIMEOUT_MS)
  try {
    return await fetch(`${proRegistryUrl()}${pathname}`, {
      headers: token ? { authorization: `Bearer ${token}` } : {},
      signal: controller.signal,
      // Never forward the token to another host.
      redirect: "error",
    })
  } catch (error) {
    if (error instanceof ProAccessError) throw error
    throw new ProAccessError(
      `Could not reach the baseui-cn Pro registry at ${proRegistryUrl()}. Check your connection and try again.`
    )
  } finally {
    clearTimeout(timeout)
  }
}

async function errorFor(res: Response, name?: string) {
  let message = ""
  try {
    const body = (await res.json()) as { message?: string }
    message = body.message ?? ""
  } catch {
    // Not JSON.
  }
  if (res.status === 404 && name) {
    return new ProAccessError(
      `"${name}" is not a baseui-cn Pro item. Run npx baseui-cn list to see Pro items.`
    )
  }
  if (res.status === 401 || res.status === 403) {
    return new ProAccessError(
      message ||
        `This needs a baseui-cn Pro token. Run npx baseui-cn login or set ${PRO_TOKEN_ENV}. Get one at ${PRO_SITE_URL}.`
    )
  }
  return new ProAccessError(
    message || `The baseui-cn Pro registry answered HTTP ${res.status}. Try again in a moment.`
  )
}

let proIndexPromise: Promise<RegistryListEntry[]> | null = null

/** Pro items for list and search. Public, no token needed. Empty when the registry can't be reached. */
export function fetchProIndex(): Promise<RegistryListEntry[]> {
  if (!proIndexPromise) {
    proIndexPromise = (async () => {
      try {
        const res = await proFetch("/registry/index.json")
        if (!res.ok) return []
        const body = (await res.json()) as { components?: RegistryListEntry[] }
        return (body.components ?? []).map((item) => ({
          ...item,
          name: `${PRO_PREFIX}${item.name}`,
          badge: "Pro",
          tags: [...new Set([...(item.tags ?? []), "pro"])],
        }))
      } catch {
        return []
      }
    })()
  }
  return proIndexPromise
}

export async function fetchProItem(name: string): Promise<ComponentEntry> {
  const normalized = normalizeItemName(name)
  const slug = proSlug(normalized)
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new ProAccessError(`"${name}" is not a valid Pro item name.`)
  }
  const credentials = await getProToken()
  if (!credentials) {
    throw new ProAccessError(
      `${normalized} is a baseui-cn Pro item. Run npx baseui-cn login, or set ${PRO_TOKEN_ENV}.\nGet a token at ${PRO_SITE_URL}.`
    )
  }
  const res = await proFetch(`/registry/${slug}.json`, credentials.token)
  if (!res.ok) throw await errorFor(res, normalized)
  const entry = (await res.json()) as ComponentEntry
  return {
    ...entry,
    name: normalized,
    registryDependencies: (entry.registryDependencies ?? []).map(normalizeItemName),
  }
}

export interface ProTokenInfo {
  id: string
  plan: string | null
  updatesUntil: string | null
}

export async function verifyProToken(token: string): Promise<ProTokenInfo> {
  const res = await proFetch("/token", token)
  if (!res.ok) throw await errorFor(res)
  return (await res.json()) as ProTokenInfo
}
