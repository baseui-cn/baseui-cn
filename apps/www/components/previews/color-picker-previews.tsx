"use client"

import * as React from "react"
import { ArrowLeftRightIcon, CheckIcon, CopyIcon, FolderKanbanIcon, PlusIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { InputGroup } from "@/components/ui/input-group"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  ColorPicker,
  ColorPickerChannelInput,
  ColorPickerContent,
  ColorPickerSwatch,
  ColorPickerTrigger,
  formatColor,
  parseColor,
  ColorPickerInput,
  ColorPickerPanel,
  ColorPickerSlider,
  ColorPickerSwatches,
  getContrastRatio,
} from "@/components/ui/color-picker"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

function ColorPickerDemoFrame({
  children,
  wide = false,
  name,
}: {
  children: React.ReactNode
  wide?: boolean
  name: string
}) {
  return (
    <div className="w-full min-w-0">
      <div
        data-color-picker-demo={name}
        className={`mx-auto w-full min-w-0 ${wide ? "max-w-md" : "max-w-sm"}`}
      >
        {children}
      </div>
    </div>
  )
}

function ColorPickerFieldPreview() {
  const id = React.useId()
  return (
    <ColorPickerDemoFrame name="field">
      <Field>
        <FieldLabel id={`${id}-label`} htmlFor={id}>
          Interface accent
        </FieldLabel>
        <ColorPicker
          id={id}
          defaultValue="#0ea5e9"
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-description`}
          className="w-full"
        />
        <FieldDescription id={`${id}-description`}>
          Choose a shared accent for navigation and key actions.
        </FieldDescription>
      </Field>
    </ColorPickerDemoFrame>
  )
}

function ColorPickerInputPreview() {
  const id = React.useId()
  return (
    <ColorPickerDemoFrame name="input">
      <Field>
        <FieldLabel htmlFor={id}>Drawing surface</FieldLabel>
        <ColorPicker id={id} defaultValue="#f8fafc" aria-label="Drawing surface">
          <ColorPickerInput aria-describedby={`${id}-description`} />
          <ColorPickerContent />
        </ColorPicker>
        <FieldDescription id={`${id}-description`}>
          Paste a CSS color, or try a named color such as rebeccapurple.
        </FieldDescription>
      </Field>
    </ColorPickerDemoFrame>
  )
}

const BRAND_PRESETS = ["#2563eb", "#7c3aed", "#db2777", "#ea580c", "#15803d", "#0f766e"]

function ColorPickerBrandPreview() {
  const [color, setColor] = React.useState<string | null>("#2563eb")
  const id = React.useId()
  const dialogId = React.useId()
  const foreground =
    (getContrastRatio("#ffffff", color ?? "#2563eb") ?? 0) >= 4.5 ? "#ffffff" : "#000000"
  return (
    <ColorPickerDemoFrame name="workspace">
      <div className="grid gap-4">
        <Field>
          <FieldLabel id={`${id}-label`} htmlFor={id}>
            Workspace accent
          </FieldLabel>
          <ColorPicker
            id={id}
            value={color}
            onValueChange={setColor}
            swatches={BRAND_PRESETS}
            aria-labelledby={`${id}-label`}
            className="w-full"
          />
        </Field>
        <div className="grid gap-3 rounded-[var(--radius)] border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <span
              className="rounded-[var(--control-radius,var(--radius))] p-2"
              style={{ backgroundColor: color ?? "#2563eb", color: foreground }}
            >
              <FolderKanbanIcon className="size-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-medium">Studio board</p>
          </div>
          <p className="text-sm text-muted-foreground">
            Carry your accent from the workspace badge to its primary action.
          </p>
          <span
            className="w-fit rounded-[var(--control-radius,var(--radius))] px-4 py-2 text-sm font-medium"
            style={{ backgroundColor: color ?? "#2563eb", color: foreground }}
          >
            Open board
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setColor("#2563eb")}>
            Restore default
          </Button>
          <Dialog>
            <DialogTrigger render={<Button variant="outline" size="sm" />}>
              Workspace settings
            </DialogTrigger>
            <DialogContent noPadding={false} className="max-w-sm">
              <DialogTitle>Personalize your workspace</DialogTitle>
              <DialogDescription>
                Set the color that helps your team recognize this space.
              </DialogDescription>
              <Field className="mt-4">
                <FieldLabel id={`${dialogId}-label`} htmlFor={dialogId}>
                  Workspace accent
                </FieldLabel>
                <ColorPicker
                  id={dialogId}
                  value={color}
                  onValueChange={setColor}
                  swatches={BRAND_PRESETS}
                  aria-labelledby={`${dialogId}-label`}
                  className="w-full"
                />
              </Field>
            </DialogContent>
          </Dialog>
        </div>
        <output className="text-xs text-muted-foreground">Selected: {color}</output>
      </div>
    </ColorPickerDemoFrame>
  )
}

function ColorPickerBannerPreview() {
  const [overlay, setOverlay] = React.useState<string | null>("rgb(15 23 42 / 0.42)")
  const id = React.useId()
  return (
    <ColorPickerDemoFrame name="banner" wide>
      <div className="overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground">
        <div
          className="relative flex min-h-48 items-end overflow-hidden p-6"
          style={{
            background:
              "radial-gradient(ellipse at 12% 0%, #ffb76b, transparent 65%), linear-gradient(125deg, #ef6ca4 20%, #a87ee8 65%, #6f83f5)",
          }}
        >
          <div
            data-banner-overlay
            className="absolute inset-0"
            style={{ backgroundColor: overlay ?? "transparent" }}
          />
          <div className="relative text-white">
            <p className="text-xs font-medium uppercase tracking-widest">Fresh perspectives</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">
              Make room for your next idea
            </p>
          </div>
        </div>
        <div className="p-5">
          <Field>
            <FieldLabel id={`${id}-label`} htmlFor={id}>
              Artwork tint
            </FieldLabel>
            <ColorPicker
              id={id}
              value={overlay}
              onValueChange={setOverlay}
              alpha
              format="rgb"
              aria-labelledby={`${id}-label`}
              aria-describedby={`${id}-description`}
              className="w-full"
            />
            <FieldDescription id={`${id}-description`}>
              Balance the artwork and headline with a translucent tint.
            </FieldDescription>
          </Field>
        </div>
      </div>
    </ColorPickerDemoFrame>
  )
}

function ColorPickerContrastPreview() {
  const [text, setText] = React.useState<string | null>("#1e3a8a")
  const [background, setBackground] = React.useState<string | null>("#dbeafe")
  const id = React.useId()
  const ratio = getContrastRatio(text ?? "#000000", background ?? "#ffffff") ?? 1
  return (
    <ColorPickerDemoFrame name="contrast" wide>
      <div className="grid gap-5 rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground">
        <div>
          <p className="text-base font-semibold">Check your color pair</p>
          <p className="mt-1 text-sm text-muted-foreground">
            See how two colors work together before you ship.
          </p>
        </div>
        <div
          className="rounded-[var(--control-radius,var(--radius))] border border-border p-5"
          style={{ backgroundColor: background ?? "#ffffff", color: text ?? "#000000" }}
        >
          <p className="text-lg font-semibold">Your weekly digest has arrived</p>
          <p className="mt-2 text-sm leading-relaxed">
            Catch up on saved ideas, project notes, and updates from your team.
          </p>
        </div>
        <div className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Field className="min-w-0">
            <FieldLabel id={`${id}-text-label`} htmlFor={`${id}-text`}>
              Text
            </FieldLabel>
            <ColorPicker
              id={`${id}-text`}
              value={text}
              onValueChange={setText}
              aria-labelledby={`${id}-text-label`}
              className="w-full min-w-0"
            />
          </Field>
          <Button
            variant="outline"
            size="icon"
            className="justify-self-center"
            aria-label="Swap text and background colors"
            onClick={() => {
              setText(background)
              setBackground(text)
            }}
          >
            <ArrowLeftRightIcon aria-hidden="true" />
          </Button>
          <Field className="min-w-0">
            <FieldLabel id={`${id}-background-label`} htmlFor={`${id}-background`}>
              Background
            </FieldLabel>
            <ColorPicker
              id={`${id}-background`}
              value={background}
              onValueChange={setBackground}
              aria-labelledby={`${id}-background-label`}
              className="w-full min-w-0"
            />
          </Field>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4" aria-live="polite">
          <div>
            <output data-contrast-ratio className="text-3xl font-semibold tabular-nums">
              {ratio.toFixed(2)}:1
            </output>
            <p className="mt-1 text-xs text-muted-foreground">Contrast ratio</p>
          </div>
          <div className="grid gap-1.5 text-xs">
            {[
              ["Body AA", 4.5],
              ["Body AAA", 7],
              ["Large AA", 3],
            ].map(([label, minimum]) => (
              <div key={label} className="flex items-center justify-end gap-2">
                <span className="text-muted-foreground">{label}</span>
                <Badge
                  variant={ratio >= Number(minimum) ? "success-outline" : "destructive"}
                  size="sm"
                >
                  {ratio >= Number(minimum) ? "Pass" : "Fail"}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ColorPickerDemoFrame>
  )
}

const MIXER_CHANNELS = [
  { channel: "red", short: "R" },
  { channel: "green", short: "G" },
  { channel: "blue", short: "B" },
  { channel: "alpha", short: "A" },
] as const

function ColorPickerInlinePreview() {
  const [color, setColor] = React.useState<string | null>("rgb(82 130 184 / 0.8)")
  const id = React.useId()
  return (
    <ColorPickerDemoFrame name="mixer" wide>
      <div className="rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground">
        <ColorPicker
          value={color}
          onValueChange={setColor}
          format="rgb"
          alpha
          aria-label="Fine-tune a color"
        >
          <div className="mb-6 flex items-center gap-3">
            <ColorPickerSwatch shape="circle" className="size-10" />
            <div className="min-w-0">
              <p className="text-base font-semibold">Fine-tune a color</p>
              <output className="break-all font-mono text-xs text-muted-foreground">{color}</output>
            </div>
          </div>
          <ColorPickerPanel>
            {MIXER_CHANNELS.map(({ channel, short }) => (
              <div
                key={channel}
                className="grid grid-cols-[1rem_minmax(0,1fr)_4.5rem] items-center gap-3"
              >
                <label htmlFor={`${id}-${channel}`} className="text-xs text-muted-foreground">
                  {short}
                </label>
                <ColorPickerSlider channel={channel} colorSpace="rgb" />
                <InputGroup data-slot="color-picker-fields">
                  <ColorPickerChannelInput
                    id={`${id}-${channel}`}
                    channel={channel}
                    colorSpace="rgb"
                  />
                </InputGroup>
              </div>
            ))}
          </ColorPickerPanel>
        </ColorPicker>
      </div>
    </ColorPickerDemoFrame>
  )
}

const LABEL_COLORS = [
  { value: "#ef4444", label: "Red" },
  { value: "#f97316", label: "Orange" },
  { value: "#eab308", label: "Yellow" },
  { value: "#22c55e", label: "Green" },
  { value: "#14b8a6", label: "Teal" },
  { value: "#3b82f6", label: "Blue" },
  { value: "#8b5cf6", label: "Purple" },
  { value: "#ec4899", label: "Pink" },
  { value: "#64748b", label: "Slate" },
]

function ColorPickerLabelPreview() {
  const [name, setName] = React.useState("Ready to explore")
  const [color, setColor] = React.useState<string | null>("#8b5cf6")
  const id = React.useId()
  const foreground =
    (getContrastRatio("#ffffff", color ?? "#8b5cf6") ?? 0) >= 4.5 ? "#ffffff" : "#000000"
  return (
    <ColorPickerDemoFrame name="label" wide>
      <div className="grid gap-5 rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground">
        <div>
          <p className="text-base font-semibold">Create a project tag</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Give related work a color you can recognize at a glance.
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor={id}>Tag name</FieldLabel>
          <Input
            id={id}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={40}
          />
        </Field>
        <div>
          <p id={`${id}-colors`} className="mb-3 text-sm font-medium">
            Tag color
          </p>
          <ColorPicker value={color} onValueChange={setColor} aria-label="Custom tag color">
            <div className="flex items-start gap-3">
              <ColorPickerSwatches
                aria-labelledby={`${id}-colors`}
                shape="circle"
                colors={LABEL_COLORS}
                className="flex flex-1 flex-wrap justify-start gap-2 [--color-picker-swatch-size:1.75rem]"
              />
              <ColorPickerTrigger size="icon-sm" aria-label="Custom tag color">
                <PlusIcon aria-hidden="true" />
              </ColorPickerTrigger>
              <ColorPickerContent />
            </div>
          </ColorPicker>
        </div>
        <div className="flex min-w-0 items-center gap-3">
          <span className="text-sm text-muted-foreground">Live tag</span>
          <span
            data-label-preview
            className="min-w-0 break-words rounded-[var(--control-radius,var(--radius))] px-2 py-1 text-sm font-medium"
            style={{ backgroundColor: color ?? "#8b5cf6", color: foreground }}
          >
            {name || "Untitled tag"}
          </span>
        </div>
      </div>
    </ColorPickerDemoFrame>
  )
}

const BRAND_SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

function createBrandScale(value: string) {
  const parsed = parseColor(value) ?? parseColor("#7c3aed")!
  const [lightness, chroma, hue] = parseColor(formatColor(parsed, "oklch"))!.channels
  return BRAND_SHADE_STEPS.map((step, index) => {
    const lighter = index < 5
    const progress = lighter ? index / 5 : (index - 5) / 5
    const light = lighter
      ? lightness + (100 - lightness) * 0.96 * (1 - progress)
      : lightness * (1 - progress) + Math.min(18, lightness * 0.35) * progress
    const color =
      index === 5
        ? parsed
        : {
            space: "oklch" as const,
            channels: [
              light,
              chroma * (lighter ? 0.12 + 0.88 * progress : 1 - 0.55 * progress),
              hue,
            ] as [number, number, number],
            alpha: 1,
          }
    return { step, value: formatColor(color, "hex") }
  })
}

function ColorPickerScalePreview() {
  const [base, setBase] = React.useState<string | null>("#7c3aed")
  const [copyState, setCopyState] = React.useState("")
  const id = React.useId()
  const shades = createBrandScale(base ?? "#7c3aed")
  const css = `:root {\n${shades.map((shade) => `  --brand-${shade.step}: ${shade.value};`).join("\n")}\n}`
  async function copyCSS() {
    try {
      await navigator.clipboard.writeText(css)
      setCopyState("CSS copied")
    } catch {
      setCopyState("Copy unavailable. Select the CSS below to copy it manually.")
    }
  }
  return (
    <ColorPickerDemoFrame name="scale" wide>
      <div className="grid gap-5 rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-base font-semibold">Brand scale</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Start with one hue. Export a full palette.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={copyCSS}>
            <CopyIcon aria-hidden="true" />
            Copy CSS
          </Button>
        </div>
        <Field>
          <FieldLabel htmlFor={id}>Starting color</FieldLabel>
          <ColorPicker
            id={id}
            value={base}
            onValueChange={(value) => {
              setBase(value)
              setCopyState("")
            }}
            aria-label="Starting color"
          >
            <ColorPickerInput />
            <ColorPickerContent />
          </ColorPicker>
        </Field>
        <div
          className="grid grid-cols-6 gap-x-1.5 gap-y-3 sm:grid-cols-11"
          role="group"
          aria-label="Generated brand shades"
        >
          {shades.map((shade) => (
            <div key={shade.step} className="min-w-0 text-center">
              <div
                data-brand-swatch
                className="aspect-square w-full rounded-[var(--control-radius,var(--radius))] border border-foreground/10"
                style={{ backgroundColor: shade.value }}
                title={`${shade.step}: ${shade.value}`}
              />
              <p className="mt-1.5 text-[10px] tabular-nums text-muted-foreground">{shade.step}</p>
            </div>
          ))}
        </div>
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer">View CSS</summary>
          <pre
            data-brand-css
            className="mt-3 overflow-x-auto rounded-[var(--control-radius,var(--radius))] bg-muted p-3 text-foreground"
          >
            <code>{css}</code>
          </pre>
        </details>
        <span
          data-brand-copy-status
          role="status"
          className={copyState ? "text-xs text-muted-foreground" : "sr-only"}
        >
          {copyState}
        </span>
      </div>
    </ColorPickerDemoFrame>
  )
}

export const colorPickerPreviewMap: Record<string, React.ComponentType> = {
  "color-picker": ColorPickerFieldPreview,
  "color-picker-demo": ColorPickerFieldPreview,
  "color-picker-field": ColorPickerFieldPreview,
  "color-picker-input": ColorPickerInputPreview,
  "color-picker-brand": ColorPickerBrandPreview,
  "color-picker-banner": ColorPickerBannerPreview,
  "color-picker-label": ColorPickerLabelPreview,
  "color-picker-scale": ColorPickerScalePreview,
  "color-picker-contrast": ColorPickerContrastPreview,
  "color-picker-inline": ColorPickerInlinePreview,
}
