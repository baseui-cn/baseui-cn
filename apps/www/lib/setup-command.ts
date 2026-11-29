import { typography, type BodyFont, type HeadingFont } from "./typography-presets"

import {
  themePresets,
  defaultColor,
  defaultRadius,
  type ColorChoice,
  type RadiusPreset,
  colorFlag,
  parseColorChoice,
} from "./theme-presets"

export const setupFrameworks = [
  { value: "next", label: "Next.js" },
  { value: "tanstack-start", label: "TanStack Start" },
  { value: "react-router", label: "React Router" },
  { value: "vite", label: "Vite" },
  { value: "react", label: "Custom React" },
] as const
export const setupManagers = ["npm", "pnpm", "yarn", "bun"] as const
export type SetupFramework = (typeof setupFrameworks)[number]["value"]
export type SetupManager = (typeof setupManagers)[number]
export interface SetupInput {
  framework: SetupFramework
  projectMode: "new" | "existing"
  structure: "single" | "monorepo"
  packageManager: SetupManager
  projectName: string
  workspace: string
  color?: ColorChoice
  radius?: RadiusPreset
  bodyFont?: BodyFont
  headingFont?: HeadingFont
}
export function packageInvocation(pm: SetupManager) {
  return { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" }[pm]
}
export function setupCommand(input: SetupInput): {
  primary: string
  followUp?: string
  description: string
  error?: string
} {
  if (
    !setupManagers.includes(input.packageManager) ||
    !setupFrameworks.some((f) => f.value === input.framework) ||
    !["new", "existing"].includes(input.projectMode) ||
    !["single", "monorepo"].includes(input.structure)
  )
    return { primary: "", description: "", error: "Choose a supported setup configuration." }
  const invoke = `${packageInvocation(input.packageManager)} baseui-cn@latest`
  if (
    (input.color !== undefined && parseColorChoice(input.color) === null) ||
    (input.radius !== undefined && !Object.hasOwn(themePresets.radii, input.radius)) ||
    (input.bodyFont !== undefined && !typography.bodyFonts.includes(input.bodyFont)) ||
    (input.headingFont !== undefined && !typography.headingFonts.includes(input.headingFont))
  )
    return { primary: "", description: "", error: "Choose supported appearance presets." }
  const themeFlags =
    input.projectMode === "new"
      ? ` --color ${colorFlag(input.color ?? defaultColor)} --radius ${input.radius ?? defaultRadius}`
      : `${input.color ? ` --color ${colorFlag(input.color)}` : ""}${input.radius ? ` --radius ${input.radius}` : ""}`
  const fontFlags =
    input.projectMode === "new"
      ? ` --body-font ${input.bodyFont ?? typography.defaultBodyFont} --heading-font ${input.headingFont ?? typography.defaultHeadingFont}`
      : `${input.bodyFont ? ` --body-font ${input.bodyFont}` : ""}${input.headingFont ? ` --heading-font ${input.headingFont}` : ""}`
  const appearanceFlags = themeFlags + fontFlags
  const label = setupFrameworks.find((f) => f.value === input.framework)!.label
  if (input.projectMode === "new") {
    if (input.framework === "react")
      return {
        primary: "",
        description: "Custom React uses your existing application.",
        error: "Choose a framework to create a new app, or switch to Existing project.",
      }
    if (
      !/^[a-z0-9][a-z0-9-]{0,99}$/.test(input.projectName) ||
      ["node_modules", "favicon.ico"].includes(input.projectName)
    )
      return {
        primary: "",
        description: "",
        error: "Use lowercase letters, numbers and hyphens for the project name.",
      }
    return {
      primary: `${invoke} create ${input.projectName} --framework ${input.framework} --package-manager ${input.packageManager}${input.structure === "monorepo" ? " --monorepo" : ""}${appearanceFlags}`,
      followUp: `cd ${input.projectName}${input.structure === "monorepo" ? "/apps/web" : ""} && ${input.packageManager} run dev`,
      description: `Official ${label} scaffold + baseui-cn.${input.structure === "monorepo" ? " App in apps/web." : " Ready to add components."}${input.packageManager === "yarn" ? " Requires Yarn 2+." : ""}`,
    }
  }
  if (
    input.structure === "monorepo" &&
    input.workspace &&
    !/^[a-zA-Z0-9_][a-zA-Z0-9_.-]*(?:\/[a-zA-Z0-9_][a-zA-Z0-9_.-]*)*$/.test(input.workspace)
  )
    return {
      primary: "",
      description: "",
      error: "Enter a relative workspace path, such as apps/web.",
    }
  return {
    primary: `${invoke} init${input.structure === "monorepo" && input.workspace ? ` --workspace ${input.workspace}` : ""}${appearanceFlags}`,
    followUp: `${invoke} add button${input.structure === "monorepo" && input.workspace ? ` --workspace ${input.workspace}` : ""}`,
    description: `${input.structure === "monorepo" ? "Run this from the existing workspace root." : `Run this from your existing ${label} app.`} Framework and package manager are detected automatically.${appearanceFlags ? " Applies your selected appearance values." : " Preserves your existing theme."}${input.structure === "monorepo" && !input.workspace ? " Choose an app when prompted." : ""}${input.packageManager === "yarn" ? " Runner requires Yarn 2+." : ""}`,
  }
}

/** Mode changes never reuse a hidden workspace or implicitly opt existing apps into styling. */
export function changeProjectMode(
  input: SetupInput,
  projectMode: SetupInput["projectMode"]
): SetupInput {
  if (input.projectMode === projectMode) return input
  return {
    ...input,
    projectMode,
    workspace: "",
    projectName: "my-app",
    framework: projectMode === "new" && input.framework === "react" ? "next" : input.framework,
    color: undefined,
    radius: undefined,
    bodyFont: undefined,
    headingFont: undefined,
  }
}

/** Everything the Create project dialog lets people choose, in shareable form. */
export interface SetupShareState {
  input: SetupInput
  color: ColorChoice
  radius: RadiusPreset
  bodyFont: BodyFont
  headingFont: HeadingFont
}

export const SETUP_OPEN_PARAM = "create"

/** Encodes a setup as URL search params; defaults are left out to keep links short. */
export function setupToSearchParams(state: SetupShareState): URLSearchParams {
  const params = new URLSearchParams()
  params.set(SETUP_OPEN_PARAM, "")
  const { input } = state
  if (input.framework !== "next") params.set("framework", input.framework)
  if (input.projectMode !== "new") params.set("project", input.projectMode)
  if (input.structure !== "single") params.set("structure", input.structure)
  if (input.packageManager !== "npm") params.set("pm", input.packageManager)
  if (input.projectMode === "new" && input.projectName !== "my-app")
    params.set("name", input.projectName)
  if (state.color !== defaultColor) params.set("color", colorFlag(state.color))
  if (state.radius !== defaultRadius) params.set("radius", state.radius)
  if (state.bodyFont !== typography.defaultBodyFont) params.set("body", state.bodyFont)
  if (state.headingFont !== typography.defaultHeadingFont) params.set("heading", state.headingFont)
  return params
}

/** Reads a shared setup, ignoring any value that is not a supported option. */
export function setupFromSearchParams(params: URLSearchParams): {
  input: Partial<SetupInput>
  color?: ColorChoice
  radius?: RadiusPreset
  bodyFont?: BodyFont
  headingFont?: HeadingFont
} {
  const pick = <T extends string>(key: string, allowed: readonly T[]): T | undefined => {
    const value = params.get(key)
    return value !== null && (allowed as readonly string[]).includes(value)
      ? (value as T)
      : undefined
  }
  const name = params.get("name")
  const input: Partial<SetupInput> = {
    framework: pick(
      "framework",
      setupFrameworks.map((f) => f.value)
    ),
    projectMode: pick("project", ["new", "existing"] as const),
    structure: pick("structure", ["single", "monorepo"] as const),
    packageManager: pick("pm", setupManagers),
    projectName: name && /^[a-z0-9][a-z0-9-]{0,99}$/.test(name) ? name : undefined,
  }
  if (input.framework === "react" && input.projectMode !== "existing") input.framework = undefined
  return {
    input: Object.fromEntries(
      Object.entries(input).filter(([, v]) => v !== undefined)
    ) as Partial<SetupInput>,
    color: parseColorChoice(params.get("color")) ?? undefined,
    radius: pick("radius", Object.keys(themePresets.radii) as RadiusPreset[]),
    bodyFont: pick("body", typography.bodyFonts as readonly BodyFont[]),
    headingFont: pick("heading", typography.headingFonts as readonly HeadingFont[]),
  }
}
