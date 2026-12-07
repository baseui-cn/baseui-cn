"use client"

import * as React from "react"
import { ShuffleIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { isColorPreset, randomHexColor, type ColorChoice } from "@/lib/theme-presets"

/**
 * "Random color" plus a native color picker, so people aren't limited to the presets.
 * Both produce a custom "#rrggbb" choice that the CLI accepts as `--color rrggbb`.
 */
export function CustomColorControls({
  color,
  onChange,
  idPrefix,
}: {
  color: ColorChoice
  onChange: (color: ColorChoice) => void
  idPrefix: string
}) {
  const custom = isColorPreset(color) ? null : color
  return (
    <span className="custom-color-controls">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="custom-color-random"
        aria-label="Random color"
        title="Random color"
        onClick={() => onChange(`#${randomHexColor()}`)}
      >
        <ShuffleIcon size={14} aria-hidden="true" />
      </Button>
      <label
        htmlFor={`${idPrefix}-custom-color`}
        className="custom-color-input"
        data-active={custom ? "" : undefined}
        title="Pick any color"
        style={custom ? ({ "--custom-color": custom } as React.CSSProperties) : undefined}
      >
        <span className="sr-only">Custom color</span>
        <input
          id={`${idPrefix}-custom-color`}
          type="color"
          value={custom ?? "#0e7490"}
          onChange={(event) => onChange(event.target.value.toLowerCase() as ColorChoice)}
        />
      </label>
    </span>
  )
}
