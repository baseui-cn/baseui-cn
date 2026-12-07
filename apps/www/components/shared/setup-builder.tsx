"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { TerminalIcon, ArrowRightIcon, CheckIcon, XIcon, MoonIcon, SunIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import {
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from "@/components/ui/drawer"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import {
  typography,
  typographyVariables,
  type BodyFont,
  type HeadingFont,
} from "@/lib/typography-presets"
import { CopyButton } from "./copy-button"
import { CustomColorControls } from "@/components/shared/custom-color-controls"
import { useHomeTheme } from "./home-theme-provider"
import {
  themePresets,
  themeVariables,
  type ColorPreset,
  type ColorChoice,
  colorIdentity,
  colorLabel,
  type RadiusPreset,
} from "@/lib/theme-presets"
import {
  setupCommand,
  setupFromSearchParams,
  setupToSearchParams,
  changeProjectMode,
  setupFrameworks,
  setupManagers,
  packageInvocation,
  type SetupInput,
  type SetupManager,
} from "@/lib/setup-command"

const frameworkOptions = setupFrameworks.map((framework) =>
  framework.value === "react" ? { ...framework, label: "Existing React" } : framework
)

// Single-choice rows are radio groups: one Tab stop, arrow keys move and select.
function radioKeyHandler<T extends string>(
  values: readonly T[],
  value: T,
  onChange: (v: T) => void
) {
  return (event: React.KeyboardEvent<HTMLElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const index = values.indexOf(value)
    const next = values.at((index + step) % values.length) as T
    onChange(next)
    const group = event.currentTarget
    requestAnimationFrame(() =>
      group.querySelector<HTMLElement>(`[data-value="${CSS.escape(next)}"]`)?.focus()
    )
  }
}

function Choices<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string
  value: T
  choices: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  const labelId = React.useId()
  const onKeyDown = radioKeyHandler(
    choices.map((choice) => choice.value),
    value,
    onChange
  )
  return (
    // A div, not a fieldset: Safari does not treat a fieldset's legend as a grid item,
    // which collapsed these rows into the label column.
    <div className="setup-field">
      <span id={labelId} className="setup-field-label">
        {label}
      </span>
      <div
        className="setup-choices"
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={onKeyDown}
      >
        {choices.map((choice) => (
          <Button
            key={choice.value}
            variant="ghost"
            type="button"
            role="radio"
            data-value={choice.value}
            aria-checked={value === choice.value}
            tabIndex={value === choice.value ? 0 : -1}
            onClick={() => onChange(choice.value)}
          >
            {choice.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
export function CreateProjectTrigger() {
  return (
    <DrawerTrigger render={<Button size="xl" className="home-create-trigger" />}>
      Create your project <ArrowRightIcon size={16} aria-hidden="true" />
    </DrawerTrigger>
  )
}
function StartingThemePreview() {
  const selection = useHomeTheme()
  const { resolvedTheme } = useTheme()
  const [mode, setMode] = React.useState<"light" | "dark" | null>(null)
  const actualMode = mode ?? (resolvedTheme === "dark" ? "dark" : "light")
  const fonts = typographyVariables(selection.bodyFont, selection.headingFont)
  const values = { ...themeVariables(selection.color, selection.radius, actualMode), ...fonts }
  const color = {
    label: colorLabel(selection.color),
    light: colorIdentity(selection.color, "light"),
    dark: colorIdentity(selection.color, "dark"),
  }
  const fontImports = [
    ...new Set([
      ...typography.fonts[selection.bodyFont].imports,
      ...typography.fonts[selection.headingFont].imports,
    ]),
  ]
    .map((entry) => `@import "${entry}";`)
    .join("\n")
  const css = `${fontImports ? "/* Font dependencies are installed by the setup command. */\n" + fontImports + "\n\n" : ""}:root {\n${Object.entries(
    {
      ...color.light,
      ...fonts,
      "--radius": themePresets.radii[selection.radius].value,
    }
  )
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n")}\n}\n.dark {\n${Object.entries(color.dark)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join(
      "\n"
    )}\n}\nbody { font-family: var(--font-body); }\nh1, h2, h3, h4, h5, h6 { font-family: var(--font-heading); }`
  return (
    <div
      className="setup-theme-preview"
      role="group"
      aria-label="Your starting theme preview"
      style={values as React.CSSProperties}
    >
      <div className="setup-preview-heading">
        <span>
          {color.label} / {themePresets.radii[selection.radius].label}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Preview ${actualMode === "dark" ? "light" : "dark"} theme`}
          onClick={() => setMode(actualMode === "dark" ? "light" : "dark")}
        >
          {actualMode === "dark" ? (
            <SunIcon size={15} aria-hidden="true" />
          ) : (
            <MoonIcon size={15} aria-hidden="true" />
          )}
        </Button>
      </div>
      <h4 className="setup-preview-title">Make something your own.</h4>
      <p className="setup-preview-body">Pair a clear heading with comfortable body text.</p>
      <div className="setup-preview-controls">
        <Input aria-label="Try your starting theme input" placeholder="Try a focus state…" />
        <CopyButton key={css} text={css} showLabel label="Copy theme CSS" variant="default" />
      </div>
      <div className="setup-preview-sample" aria-hidden="true" inert>
        <div className="setup-preview-sample-row">
          <Button size="sm">Publish</Button>
          <Button size="sm" variant="outline">
            Preview
          </Button>
          <Badge>New</Badge>
          <Badge variant="outline">Draft</Badge>
        </div>
        <div className="setup-preview-sample-row">
          <span className="setup-preview-toggle">
            <Switch defaultChecked /> Notifications
          </span>
          <span className="setup-preview-toggle">
            <Checkbox defaultChecked /> Weekly digest
          </span>
        </div>
      </div>
      <div className="setup-preview-note">
        <Badge variant="outline">Editable source</Badge>
        <span>Your theme, in ordinary CSS.</span>
      </div>
    </div>
  )
}
function GeneratedCommand({
  command,
  shareUrl,
  idSuffix = "",
}: {
  command: ReturnType<typeof setupCommand>
  shareUrl: string
  idSuffix?: string
}) {
  return (
    <>
      <div className="setup-output-label">
        <span>
          <TerminalIcon size={14} aria-hidden="true" /> Generated command
        </span>
        <CopyButton key={shareUrl} text={shareUrl} showLabel label="Copy link" variant="ghost" />
      </div>
      {command.error ? (
        <p id={`setup-error${idSuffix}`} role="status" className="setup-error">
          {command.error}
        </p>
      ) : (
        <pre data-base-ui-swipe-ignore tabIndex={0} role="region" aria-label="Setup command">
          <code>{command.primary}</code>
        </pre>
      )}
    </>
  )
}
export function SetupBuilder() {
  // The keyboard can shrink/pan the visual viewport without changing 100dvh.
  // Keep this landing composition inside it; Base UI still owns modal behavior.
  const viewportRef = React.useCallback((node: HTMLDivElement | null) => {
    const viewport = window.visualViewport
    if (!node || !viewport) return
    const update = () => {
      node.style.setProperty("--setup-viewport-height", `${viewport.height}px`)
      node.style.setProperty("--setup-viewport-top", `${viewport.offsetTop}px`)
    }
    update()
    viewport.addEventListener("resize", update)
    viewport.addEventListener("scroll", update)
    return () => {
      viewport.removeEventListener("resize", update)
      viewport.removeEventListener("scroll", update)
    }
  }, [])
  const preview = useHomeTheme()
  const [input, setInput] = React.useState<SetupInput>({
    framework: "next",
    projectMode: "new",
    structure: "single",
    packageManager: "npm",
    projectName: "my-app",
    workspace: "",
  })
  const set = <K extends keyof SetupInput>(key: K, value: SetupInput[K]) =>
    setInput((previous) => ({ ...previous, [key]: value }))
  // Shared links: apply a setup from the URL once, then keep the URL in sync while open.
  const appliedFromUrl = React.useRef(false)
  React.useEffect(() => {
    if (appliedFromUrl.current || !preview.setupOpen) return
    appliedFromUrl.current = true
    const shared = setupFromSearchParams(new URLSearchParams(window.location.search))
    setInput((previous) => {
      const next = { ...previous, ...shared.input }
      return shared.input.projectMode && shared.input.projectMode !== previous.projectMode
        ? { ...changeProjectMode(previous, shared.input.projectMode), ...shared.input }
        : next
    })
    if (shared.color) preview.setColor(shared.color)
    if (shared.radius) preview.setRadius(shared.radius)
    if (shared.bodyFont) preview.setBodyFont(shared.bodyFont)
    if (shared.headingFont) preview.setHeadingFont(shared.headingFont)
    if (shared.input.projectMode === "existing") {
      setInput((previous) => ({
        ...previous,
        color: shared.color ?? previous.color,
        radius: shared.radius ?? previous.radius,
        bodyFont: shared.bodyFont ?? previous.bodyFont,
        headingFont: shared.headingFont ?? previous.headingFont,
      }))
    }
  }, [preview])
  const shareParams = setupToSearchParams({
    input,
    color: preview.color,
    radius: preview.radius,
    bodyFont: preview.bodyFont,
    headingFont: preview.headingFont,
  })
    .toString()
    .replace("create=", "create")
  React.useEffect(() => {
    if (!preview.setupOpen || !appliedFromUrl.current) return
    const next = `${window.location.pathname}?${shareParams}${window.location.hash}`
    if (next !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.replaceState(null, "", next)
    }
  }, [preview.setupOpen, shareParams])
  const [origin, setOrigin] = React.useState("")
  React.useEffect(() => setOrigin(window.location.origin), [])
  const shareUrl = `${origin}/?${shareParams}`
  const colorIds = Object.keys(themePresets.colors) as ColorPreset[]
  const selectColor = (id: ColorChoice) => {
    preview.setColor(id)
    set("color", id)
  }
  const onColorKeyDown = radioKeyHandler<ColorChoice>(colorIds, preview.color, selectColor)
  const availableFrameworks = frameworkOptions.filter(
    (f) => input.projectMode === "existing" || f.value !== "react"
  )
  const command = setupCommand(
    input.projectMode === "new"
      ? {
          ...input,
          color: preview.color,
          radius: preview.radius,
          bodyFont: preview.bodyFont,
          headingFont: preview.headingFont,
        }
      : input
  )
  return (
    <DrawerContent ref={viewportRef} side="right" className="project-setup-drawer">
      <DrawerHeader className="project-setup-header">
        <div>
          <DrawerTitle>
            {input.projectMode === "new" ? "Create new project" : "Initialize existing project"}
          </DrawerTitle>
          <DrawerDescription>
            {input.projectMode === "new"
              ? "Create a fresh application in a new directory."
              : "Set up components inside an application you already have."}
          </DrawerDescription>
        </div>
        <DrawerClose
          render={<Button variant="ghost" size="icon-xl" aria-label="Close project setup" />}
        >
          <XIcon size={18} aria-hidden="true" />
        </DrawerClose>
      </DrawerHeader>
      <div className="setup-builder" role="group" aria-label="Build your setup command">
        <div
          className="setup-scroll"
          role="region"
          aria-label="Project configuration and generated command"
          tabIndex={0}
        >
          <div className="setup-body">
            <section className="setup-group" aria-labelledby="setup-configuration">
              <h3 id="setup-configuration">Configuration</h3>
              <div className="setup-framework">
                <label id="framework-label">Framework</label>
                <Select
                  value={input.framework}
                  items={Object.fromEntries(availableFrameworks.map((f) => [f.value, f.label]))}
                  onValueChange={(value) => {
                    if (value)
                      setInput((previous) => ({
                        ...previous,
                        framework: value,
                      }))
                  }}
                >
                  <SelectTrigger aria-labelledby="framework-label" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableFrameworks.map((f) => (
                      <SelectItem key={f.value} value={f.value}>
                        {f.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Choices
                label="Project"
                value={input.projectMode}
                choices={[
                  { value: "new", label: "New project" },
                  { value: "existing", label: "Existing project" },
                ]}
                onChange={(value) => setInput((previous) => changeProjectMode(previous, value))}
              />
              <Choices
                label="Structure"
                value={input.structure}
                choices={[
                  { value: "single", label: "Single app" },
                  { value: "monorepo", label: "Monorepo" },
                ]}
                onChange={(value) => set("structure", value)}
              />
              <Choices
                label="Package manager"
                value={input.packageManager}
                choices={setupManagers.map((value) => ({ value, label: value }))}
                onChange={(value) => set("packageManager", value)}
              />
            </section>
            <section className="setup-group" aria-labelledby="setup-appearance">
              <h3 id="setup-appearance">Appearance</h3>
              <div className="setup-field setup-color-field">
                <span id="setup-color-label" className="setup-field-label">
                  Theme color
                </span>
                <div className="setup-swatch-row">
                  <div
                    className="setup-swatches"
                    role="radiogroup"
                    aria-labelledby="setup-color-label"
                    onKeyDown={onColorKeyDown}
                  >
                    {colorIds.map((id) => {
                      const preset = themePresets.colors[id]
                      const checked = preview.color === id
                      return (
                        <Button
                          key={id}
                          type="button"
                          variant="ghost"
                          role="radio"
                          data-value={id}
                          className="theme-swatch-button"
                          aria-label={preset.label}
                          title={preset.label}
                          aria-checked={checked}
                          tabIndex={
                            checked ||
                            (id === colorIds[0] && !colorIds.includes(preview.color as ColorPreset))
                              ? 0
                              : -1
                          }
                          onClick={() => selectColor(id)}
                        >
                          <span
                            style={{
                              backgroundColor: preset.light["--primary"],
                              color: preset.light["--primary-foreground"],
                            }}
                          >
                            {checked && <CheckIcon size={12} aria-hidden="true" />}
                          </span>
                        </Button>
                      )
                    })}
                  </div>
                  <CustomColorControls
                    color={preview.color}
                    onChange={selectColor}
                    idPrefix="setup"
                  />
                  <span className="setup-swatch-name" aria-hidden="true">
                    {colorLabel(preview.color)}
                  </span>
                </div>
              </div>
              <Choices
                label="Radius"
                value={preview.radius}
                choices={Object.entries(themePresets.radii).map(([value, preset]) => ({
                  value: value as RadiusPreset,
                  label: preset.label,
                }))}
                onChange={(value) => {
                  preview.setRadius(value)
                  set("radius", value)
                }}
              />
              {(["bodyFont", "headingFont"] as const).map((key) => {
                const label = key === "bodyFont" ? "Body font" : "Heading font"
                const presets = key === "bodyFont" ? typography.bodyFonts : typography.headingFonts
                const selected =
                  input.projectMode === "existing" ? (input[key] ?? "keep") : preview[key]
                const options = [
                  ...(input.projectMode === "existing"
                    ? [{ value: "keep", label: "Keep existing typography" }]
                    : []),
                  ...presets.map((value) => ({
                    value,
                    label: typography.fonts[value as keyof typeof typography.fonts].label,
                  })),
                ]
                return (
                  <div className="setup-framework" key={key}>
                    <label id={`${key}-label`}>{label}</label>
                    <Select
                      value={selected}
                      items={Object.fromEntries(options.map((o) => [o.value, o.label]))}
                      onValueChange={(value) => {
                        if (!value) return
                        if (key === "bodyFont") {
                          if (value !== "keep") preview.setBodyFont(value as BodyFont)
                          set("bodyFont", value === "keep" ? undefined : (value as BodyFont))
                        } else {
                          if (value !== "keep") preview.setHeadingFont(value as HeadingFont)
                          set("headingFont", value === "keep" ? undefined : (value as HeadingFont))
                        }
                      }}
                    >
                      <SelectTrigger aria-labelledby={`${key}-label`} className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {options.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )
              })}
              {input.projectMode === "existing" && (
                <p className="setup-theme-safety">
                  {input.color || input.radius || input.bodyFont || input.headingFont ? (
                    <>
                      Selected appearance values will replace existing CSS.{" "}
                      <button
                        type="button"
                        onClick={() =>
                          setInput((previous) => ({
                            ...previous,
                            color: undefined,
                            radius: undefined,
                            bodyFont: undefined,
                            headingFont: undefined,
                          }))
                        }
                      >
                        Preserve existing theme
                      </button>
                    </>
                  ) : (
                    "Your existing theme is preserved. Choose appearance values to explicitly change it."
                  )}
                </p>
              )}
            </section>
            <div className="setup-preview-pane">
              <StartingThemePreview />
            </div>
            {(input.projectMode === "new" || input.structure === "monorepo") && (
              <section className="setup-group" aria-labelledby="setup-project-details">
                <h3 id="setup-project-details">
                  {input.projectMode === "new" ? "Your project" : "Workspace"}
                </h3>
                {input.projectMode === "new" ? (
                  <div className="setup-name">
                    <label htmlFor="setup-project">Project name</label>
                    <Input
                      id="setup-project"
                      value={input.projectName}
                      onChange={(e) => set("projectName", e.target.value)}
                      spellCheck={false}
                      autoComplete="off"
                      aria-invalid={!!command.error}
                      aria-describedby={command.error ? "setup-error" : undefined}
                    />
                  </div>
                ) : (
                  <div className="setup-name">
                    <p>Run this from the existing workspace root.</p>
                    <label htmlFor="setup-workspace">
                      Workspace <span>(optional)</span>
                    </label>
                    <Input
                      id="setup-workspace"
                      value={input.workspace}
                      onChange={(e) => set("workspace", e.target.value)}
                      placeholder="apps/web"
                      spellCheck={false}
                      autoComplete="off"
                      aria-invalid={!!command.error}
                      aria-describedby={command.error ? "setup-error" : undefined}
                    />
                  </div>
                )}
              </section>
            )}
            <p className="setup-caption" aria-live="polite">
              {command.description}
            </p>
          </div>
          <div className="setup-output">
            <div className="setup-inline-command">
              <GeneratedCommand command={command} shareUrl={shareUrl} />
            </div>
            {!command.error && command.followUp && (
              <details className="setup-follow-up">
                <summary data-base-ui-swipe-ignore>
                  Then, {input.projectMode === "new" ? "start your app" : "add a component"}
                </summary>
                <div>
                  <code>{command.followUp}</code>
                  <CopyButton key={command.followUp} text={command.followUp} />
                </div>
              </details>
            )}
          </div>
        </div>
        <div className="setup-command-footer">
          <div className="setup-footer-command">
            <GeneratedCommand command={command} shareUrl={shareUrl} idSuffix="-footer" />
          </div>
          <div className="setup-output-actions">
            {!command.error && (
              <CopyButton
                key={command.primary}
                text={command.primary}
                showLabel
                label="Copy command"
                variant="default"
              />
            )}
          </div>
        </div>
      </div>
    </DrawerContent>
  )
}
export function QuickInstall() {
  const [pm, setPm] = React.useState<SetupManager>("npm")
  return (
    <div className="quick-install">
      <Choices
        label="Package manager"
        value={pm}
        choices={setupManagers.map((value) => ({ value, label: value }))}
        onChange={setPm}
      />
      {["init", "add button input dialog"].map((command, index) => (
        <div className="quick-command" key={command}>
          <span className="quick-number">0{index + 1}</span>
          <pre
            tabIndex={0}
            role="region"
            aria-label={index ? "Add components command" : "Initialize command"}
          >
            <code>
              {packageInvocation(pm)} baseui-cn@latest {command}
            </code>
          </pre>
          <CopyButton text={`${packageInvocation(pm)} baseui-cn@latest ${command}`} />
        </div>
      ))}
      <p>
        Inside an existing React app with Tailwind CSS v4.
        <br />
        Using Yarn? The dlx runner requires Yarn 2+.
      </p>
    </div>
  )
}
