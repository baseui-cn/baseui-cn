"use client"

import * as React from "react"
import { ExternalLinkIcon, MonitorIcon, MoonIcon, SmartphoneIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { previewFrameUrl, type PreviewTheme } from "@/lib/preview-frame"
import { CodeBlock } from "./code-block"
import { PreviewFrame } from "./preview-frame"

interface ComponentPreviewProps {
  /** Demo name, used to load the same demo in a frame. */
  name: string
  preview: React.ReactNode
  code: string
  className?: string
}

const noSubscription = () => () => {}

export function ComponentPreview({ name, preview, code, className }: ComponentPreviewProps) {
  const [tab, setTab] = React.useState("preview")
  const [phone, setPhone] = React.useState(false)
  // Null follows the site theme.
  const [ownTheme, setOwnTheme] = React.useState<PreviewTheme | null>(null)
  const { resolvedTheme } = useTheme()
  const hydrated = React.useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  )
  const siteTheme: PreviewTheme = hydrated && resolvedTheme === "light" ? "light" : "dark"
  const theme = ownTheme ?? siteTheme
  const otherTheme = theme === "dark" ? "light" : "dark"

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(String(value))}
      className={cn("component-preview", className)}
    >
      <div className="preview-toolbar flex items-center justify-between gap-2">
        <TabsList variant="underline" aria-label="Component presentation">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
        {tab === "preview" && (
          <div className="flex items-center gap-1">
            <ToggleGroup
              aria-label="Preview width"
              className="hidden md:flex"
              size="sm"
              value={[phone ? "phone" : "desktop"]}
              onValueChange={([value]) => {
                if (value) setPhone(value === "phone")
              }}
            >
              <ToggleGroupItem value="desktop" aria-label="Desktop width" title="Desktop width">
                <MonitorIcon aria-hidden="true" />
              </ToggleGroupItem>
              <ToggleGroupItem value="phone" aria-label="Phone width" title="Phone width">
                <SmartphoneIcon aria-hidden="true" />
              </ToggleGroupItem>
            </ToggleGroup>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Show preview in ${otherTheme} theme`}
              title={`Show preview in ${otherTheme} theme`}
              onClick={() => setOwnTheme(otherTheme === siteTheme ? null : otherTheme)}
            >
              {theme === "dark" ? <SunIcon aria-hidden="true" /> : <MoonIcon aria-hidden="true" />}
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Open preview in a new tab"
              title="Open preview in a new tab"
              render={<a href={previewFrameUrl(name, theme)} target="_blank" rel="noreferrer" />}
            >
              <ExternalLinkIcon aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
      <TabsContent
        value="preview"
        className={phone || ownTheme ? "preview-frame-panel" : "preview-panel"}
      >
        {phone || ownTheme ? (
          <PreviewFrame name={name} theme={theme} phone={phone} />
        ) : (
          <div className="preview-specimen">{preview}</div>
        )}
      </TabsContent>
      <TabsContent value="code" className="preview-code-panel">
        <CodeBlock code={code} />
      </TabsContent>
    </Tabs>
  )
}
