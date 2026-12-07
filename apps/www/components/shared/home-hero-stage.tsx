"use client"

import * as React from "react"
import { CheckIcon, FileTextIcon, SearchIcon, SparklesIcon, UsersIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Kbd } from "@/components/ui/kbd"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { useHomeTheme } from "@/components/shared/home-theme-provider"
import { CustomColorControls } from "@/components/shared/custom-color-controls"
import { colorLabel, themePresets, themeVariables, type ColorPreset } from "@/lib/theme-presets"

const tasks = [
  { id: "tokens", label: "Connect the design tokens", done: true },
  { id: "palette", label: "Build the command palette", done: true },
  { id: "handoff", label: "Write the handoff notes", done: false },
]

function subscribeToMode(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  return () => observer.disconnect()
}

/** Reads the site's light or dark mode from the class that next-themes sets on <html>. */
function useDocumentMode(): "light" | "dark" {
  return React.useSyncExternalStore(
    subscribeToMode,
    () => (document.documentElement.classList.contains("light") ? "light" : "dark"),
    () => "dark"
  )
}

/** Color swatches that restyle the hero stage and pre-select the Create project theme. */
export function HeroThemePicker() {
  const { color, setColor } = useHomeTheme()
  const mode = useDocumentMode()
  const keys = Object.keys(themePresets.colors) as ColorPreset[]
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])

  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (index + step + keys.length) % keys.length
    setColor(keys[next])
    refs.current[next]?.focus()
  }

  return (
    <div className="lp-picker">
      <span id="lp-picker-label" className="lp-picker-label">
        Try a color
      </span>
      <div role="radiogroup" aria-labelledby="lp-picker-label" className="lp-picker-swatches">
        {keys.map((key, index) => {
          const preset = themePresets.colors[key]
          const checked = key === color
          return (
            <button
              key={key}
              ref={(node) => {
                refs.current[index] = node
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={preset.label}
              title={preset.label}
              tabIndex={checked || (index === 0 && !keys.includes(color as ColorPreset)) ? 0 : -1}
              className="lp-swatch"
              style={{ "--swatch": preset[mode]["--primary"] } as React.CSSProperties}
              onClick={() => setColor(key)}
              onKeyDown={(event) => onKeyDown(event, index)}
            />
          )
        })}
      </div>
      <CustomColorControls color={color} onChange={setColor} idPrefix="lp" />
      <span className="lp-picker-value" aria-live="polite">
        {colorLabel(color)}
      </span>
    </div>
  )
}

/** A small, live composition of real components, themed by the picker above. */
export function HeroStage() {
  const { color, radius } = useHomeTheme()
  const mode = useDocumentMode()
  const values = themeVariables(color, radius, mode) as React.CSSProperties
  const [done, setDone] = React.useState<Record<string, boolean>>(() =>
    Object.fromEntries(tasks.map((task) => [task.id, task.done]))
  )
  const complete = Object.values(done).filter(Boolean).length
  const percent = Math.round((complete / tasks.length) * 100)

  return (
    <div className="lp-stage" style={values} data-mode={mode}>
      <div className="lp-stage-card" role="group" aria-label="Live component example">
        <div className="lp-stage-head">
          <div>
            <p className="lp-stage-kicker">Release 2.0</p>
            <h2 className="lp-stage-title">Launch checklist</h2>
          </div>
          <Badge variant={percent === 100 ? "default" : "outline"}>
            {percent === 100 ? "Ready" : "In progress"}
          </Badge>
        </div>
        <Progress value={percent} aria-label="Checklist progress" className="lp-stage-progress" />
        <p className="lp-stage-meta">
          {complete} of {tasks.length} done
        </p>
        <ul className="lp-stage-tasks">
          {tasks.map((task) => (
            <li key={task.id}>
              <label>
                <Checkbox
                  checked={done[task.id]}
                  onCheckedChange={(checked) =>
                    setDone((value) => ({ ...value, [task.id]: checked === true }))
                  }
                />
                <span data-done={done[task.id] || undefined}>{task.label}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="lp-stage-foot">
          <label className="lp-stage-switch">
            <Switch defaultChecked /> Notify the team
          </label>
          <div className="lp-stage-people" aria-hidden="true">
            {["A", "M", "S"].map((initials) => (
              <Avatar key={initials} size="sm">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            ))}
          </div>
        </div>
        <div className="lp-stage-actions">
          <Button size="sm" variant="outline">
            Preview
          </Button>
          <Button size="sm">Ship it</Button>
        </div>
      </div>

      <div className="lp-stage-float lp-stage-menu" aria-hidden="true" inert>
        <div className="lp-stage-menu-search">
          <SearchIcon size={14} aria-hidden="true" />
          <span>Search commands</span>
          <Kbd>⌘K</Kbd>
        </div>
        <ul>
          <li data-active>
            <SparklesIcon size={14} aria-hidden="true" /> New release
          </li>
          <li>
            <UsersIcon size={14} aria-hidden="true" /> Invite people
          </li>
          <li>
            <FileTextIcon size={14} aria-hidden="true" /> Open changelog
          </li>
        </ul>
      </div>

      <div className="lp-stage-float lp-stage-toast" aria-hidden="true" inert>
        <span className="lp-stage-toast-icon">
          <CheckIcon size={14} aria-hidden="true" />
        </span>
        <div>
          <strong>Theme applied</strong>
          <span>{colorLabel(color)} on every component.</span>
        </div>
      </div>
    </div>
  )
}
