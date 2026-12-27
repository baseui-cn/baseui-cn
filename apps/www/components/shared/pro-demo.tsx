"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowUpRightIcon, PlayIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { trackEvent } from "@/lib/events"
import { proDemosUrl, type ProBlock } from "@/lib/pro"
import { cn } from "@/lib/utils"

type ProDemoProps = Pick<ProBlock, "name" | "label" | "alt" | "demoHeight" | "phoneHeight">

/**
 * A picture of a Pro block that turns into the running demo. The demo is a built
 * page on another host, so no Pro source is part of this site. It loads on request
 * because the 3D code is large. Narrow screens open it in its own tab instead.
 */
export function ProDemo({ name, label, alt, demoHeight, phoneHeight }: ProDemoProps) {
  const { resolvedTheme } = useTheme()
  const [state, setState] = React.useState<"picture" | "loading" | "running">("picture")
  const frame = React.useRef<HTMLIFrameElement>(null)
  const demoUrl = proDemosUrl && `${proDemosUrl}/${name}.html`
  const running = state === "running"
  const track = () => trackEvent("pro_demo_open", { block: name })

  // The start button goes away, so focus moves to the demo that replaces it.
  React.useEffect(() => {
    if (running) frame.current?.focus({ preventScroll: true })
  }, [running])

  return (
    <div>
      <div
        className="relative"
        style={{ "--demo-height": `${demoHeight}px` } as React.CSSProperties}
      >
        <div className={cn(running && "lg:invisible lg:absolute lg:inset-0 lg:overflow-hidden")}>
          {(["light", "dark"] as const).map((theme) => (
            <React.Fragment key={theme}>
              <Image
                alt={alt}
                className={cn(
                  "h-auto w-full max-md:hidden",
                  theme === "light" ? "dark:hidden" : "not-dark:hidden"
                )}
                height={demoHeight * 2}
                sizes="(min-width: 1320px) 1240px, 95vw"
                src={`/pro/${name}-wide-${theme}.webp`}
                width={2480}
              />
              <Image
                alt={alt}
                className={cn(
                  "h-auto w-full rounded-2xl border border-border md:hidden",
                  theme === "light" ? "dark:hidden" : "not-dark:hidden"
                )}
                height={phoneHeight}
                sizes="95vw"
                src={`/pro/${name}-phone-${theme}.webp`}
                width={956}
              />
            </React.Fragment>
          ))}
        </div>
        {demoUrl && state !== "picture" && (
          <iframe
            allow="clipboard-write"
            className={cn(
              "h-(--demo-height) w-full max-lg:hidden",
              !running && "invisible absolute inset-0"
            )}
            onLoad={() => setState("running")}
            ref={frame}
            sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-popups"
            src={`${demoUrl}?theme=${resolvedTheme === "light" ? "light" : "dark"}`}
            style={{ colorScheme: resolvedTheme === "light" ? "light" : "dark" }}
            title={`${label} demo`}
          />
        )}
        {demoUrl && !running && (
          <div className="absolute inset-0 grid place-items-center pe-[29%] max-lg:hidden">
            <Button
              className="shadow-lg"
              aria-disabled={state === "loading"}
              onClick={() => {
                if (state === "loading") return
                setState("loading")
                track()
              }}
              size="xl"
            >
              {state === "loading" ? <Spinner /> : <PlayIcon aria-hidden="true" />}
              {state === "loading" ? "Starting the demo" : "Start the demo"}
            </Button>
          </div>
        )}
      </div>
      {demoUrl && (
        <Button
          className="mt-4 w-full lg:hidden"
          onClick={track}
          render={<a href={demoUrl} target="_blank" rel="noopener noreferrer" />}
          size="xl"
        >
          Open the {label} demo <ArrowUpRightIcon aria-hidden="true" />
        </Button>
      )}
    </div>
  )
}
