"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowUpRightIcon,
  FilePenIcon,
  FileTextIcon,
  PauseIcon,
  PlayIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SkipForwardIcon,
  SparklesIcon,
  TerminalIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { CopyButton } from "@/components/shared/copy-button"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import {
  Message,
  MessageAction,
  MessageActions,
  MessageBody,
  MessageContent,
  MessageCopyAction,
} from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerContent,
  useMessageScroller,
} from "@/components/ui/message-scroller"
import { ModelSelector, type ModelGroup } from "@/components/ui/model-selector"
import {
  PromptInput,
  PromptInputAttachButton,
  PromptInputAttachments,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ui/prompt-input"
import {
  QuestionPrompt,
  QuestionPromptDescription,
  QuestionPromptFooter,
  QuestionPromptHeader,
  QuestionPromptOption,
  QuestionPromptOptions,
  QuestionPromptSubmit,
  QuestionPromptTitle,
} from "@/components/ui/question-prompt"
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/reasoning"
import { Suggestion, Suggestions } from "@/components/ui/suggestion"
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput } from "@/components/ui/tool"
import { Trace, TraceOutput, TraceStep } from "@/components/ui/trace"

/* -------------------------------------------------------------------------------------------------
 * Script
 * -----------------------------------------------------------------------------------------------*/

/** The run moves through these in order. It stops at `question` until the visitor answers. */
const Phase = {
  prompt: 0,
  reasoning: 1,
  tool: 2,
  read: 3,
  failingTest: 4,
  question: 5,
  edit: 6,
  passingTest: 7,
  answer: 8,
  done: 9,
} as const

/** Phases that end on a timer. The others end when their text has streamed, or on an answer. */
const phaseDuration: Record<number, number> = {
  [Phase.prompt]: 900,
  [Phase.tool]: 1500,
  [Phase.read]: 1100,
  [Phase.failingTest]: 1500,
  [Phase.edit]: 1300,
  [Phase.passingTest]: 1600,
}

type Choice = "hide" | "optional"

const prompt = "Some customers can't check out. Find out why and fix it."

const reasoning =
  "Some, not all, so it depends on what they enter. Group the failed checkouts by error and by country first, then read the form that rejects them."

const question = {
  title: "How should the form treat countries without postcodes?",
  description: "The UAE and Hong Kong don't use them, but the field is required.",
  options: [
    { value: "hide", label: "Hide the field", description: "Only for those countries" },
    { value: "optional", label: "Keep it, but optional", description: "Same layout everywhere" },
  ],
}

const outcomes: Record<Choice, { code: string; answer: string }> = {
  hide: {
    code: `+const noPostcode = new Set(["AE", "HK"])
+
 export function AddressForm({ country }: Props) {
+  const hasPostcode = !noPostcode.has(country)
   return (
     <Fieldset>
       <TextField name="city" label="City" />
-      <TextField name="postcode" label="Postcode" required />
+      {hasPostcode && <TextField name="postcode" label="Postcode" required />}`,
    answer:
      "Fixed. The address form required a postcode in countries that don't have them. It now hides the field for the UAE and Hong Kong, and stays the same everywhere else. All 19 address tests pass.",
  },
  optional: {
    code: `+const noPostcode = new Set(["AE", "HK"])
+
 export function AddressForm({ country }: Props) {
+  const hasPostcode = !noPostcode.has(country)
   return (
     <Fieldset>
       <TextField name="city" label="City" />
-      <TextField name="postcode" label="Postcode" required />
+      <TextField name="postcode" label="Postcode" required={hasPostcode} />`,
    answer:
      "Fixed. The address form required a postcode in countries that don't have them. The field still shows for the UAE and Hong Kong, but it can be left empty. All 19 address tests pass.",
  },
}

const followUps: Record<string, string> = {
  "Which customers were affected?":
    "214 checkouts failed in the last 7 days: 131 from the UAE and 83 from Hong Kong. No other country hit this error.",
  "Write the pull request":
    "Let people check out without a postcode. The address form no longer requires one for the UAE and Hong Kong, and a new test covers both countries.",
}

const fallbackReply =
  "This run is scripted, so I can't answer that one. The AI Chat block uses these same parts with the AI SDK's useChat. Point it at your route and a real model answers here."

const models: ModelGroup[] = [
  {
    label: "Anthropic",
    options: [
      { value: "claude-sonnet", label: "Claude Sonnet" },
      { value: "claude-haiku", label: "Claude Haiku" },
    ],
  },
  {
    label: "OpenAI",
    options: [
      { value: "gpt-5", label: "GPT-5" },
      { value: "gpt-5-mini", label: "GPT-5 mini" },
    ],
  },
]

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

export interface ShowroomPart {
  name: string
  label: string
  /** What the part does in this run. */
  role: string
}

/** When each part first appears in the run. */
const firstPhase: Record<string, number> = {
  reasoning: Phase.reasoning,
  tool: Phase.tool,
  trace: Phase.read,
  "question-prompt": Phase.question,
  "code-block": Phase.passingTest,
  suggestion: Phase.done,
}

/** The part each phase is about, marked in the list while the run plays. */
const livePart: Record<number, string> = {
  [Phase.prompt]: "message",
  [Phase.reasoning]: "reasoning",
  [Phase.tool]: "tool",
  [Phase.read]: "trace",
  [Phase.failingTest]: "trace",
  [Phase.question]: "question-prompt",
  [Phase.edit]: "trace",
  [Phase.passingTest]: "code-block",
  [Phase.answer]: "message",
}

const PartsContext = React.createContext<{ active: string | null; labels: Map<string, string> }>({
  active: null,
  labels: new Map(),
})

/** Marks a component in the run, so pointing at it outlines it and names it. */
function Part({
  name,
  inset = false,
  className,
  children,
}: {
  name: string
  /** Draw the outline inside the edges, for parts that fill their container. */
  inset?: boolean
  className?: string
  children: React.ReactNode
}) {
  const { active, labels } = React.useContext(PartsContext)
  const isActive = active === name
  return (
    <div
      className={cn(
        "relative min-w-0 rounded-xl outline-1 outline-transparent outline-dashed transition-[outline-color] duration-150 motion-reduce:transition-none",
        inset ? "-outline-offset-6" : "outline-offset-4",
        isActive && "outline-primary",
        className
      )}
      data-part={name}
    >
      {children}
      {isActive ? (
        // Sticky, so the name stays in view when the top of a tall part is scrolled away.
        <span
          className={cn(
            "pointer-events-none absolute z-20 flex items-start justify-end",
            inset ? "inset-3" : "-inset-x-1 -top-7 bottom-0"
          )}
        >
          {/* The parts list has the same link, so this one stays out of the tab order. */}
          <Link
            aria-hidden="true"
            className="pointer-events-auto sticky top-2 inline-flex h-6 items-center gap-1 rounded-md bg-primary px-2 text-xs font-medium whitespace-nowrap text-primary-foreground no-underline"
            href={`/docs/components/${name}`}
            tabIndex={-1}
          >
            {labels.get(name)}
            <ArrowUpRightIcon className="size-3" />
          </Link>
        </span>
      ) : null}
    </div>
  )
}

/** Reveals text word by word while `live`, then calls `onDone`. */
function StreamedText({
  text,
  live,
  playing = true,
  onDone,
}: {
  text: string
  live: boolean
  playing?: boolean
  onDone?: () => void
}) {
  const words = text.split(" ")
  const [count, setCount] = React.useState(0)
  const running = live && playing
  const finished = count >= words.length

  React.useEffect(() => {
    if (!running) return
    const timer = setTimeout(
      () => (finished ? onDone?.() : setCount((current) => current + 1)),
      finished ? 500 : 55
    )
    return () => clearTimeout(timer)
  }, [running, finished, count, onDone])

  return live ? words.slice(0, count).join(" ") : text
}

/** Jumps to the newest message when the visitor sends one, even if they had scrolled up. */
function ScrollOnSend({ count }: { count: number }) {
  const { scrollToBottom } = useMessageScroller()
  React.useEffect(() => {
    if (count) scrollToBottom("instant")
  }, [count, scrollToBottom])
  return null
}

/* -------------------------------------------------------------------------------------------------
 * Run
 * -----------------------------------------------------------------------------------------------*/

interface FollowUp {
  id: number
  prompt: string
  reply: string
}

export function AiShowroom({ parts, className }: { parts: ShowroomPart[]; className?: string }) {
  const [run, setRun] = React.useState(0)
  const [phase, setPhase] = React.useState<number>(Phase.prompt)
  const [paused, setPaused] = React.useState(false)
  const [choice, setChoice] = React.useState<Choice>("hide")
  const [extra, setExtra] = React.useState<FollowUp[]>([])
  const [streamingId, setStreamingId] = React.useState<number | null>(null)
  const [model, setModel] = React.useState("claude-sonnet")
  const [active, setActive] = React.useState<string | null>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)

  const done = phase >= Phase.done
  const waiting = phase === Phase.question
  const playing = !paused && !done && !waiting
  const outcome = outcomes[choice]

  const next = React.useCallback(() => setPhase((current) => current + 1), [])
  const endReply = React.useCallback(() => setStreamingId(null), [])

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPhase(Phase.done)
  }, [])

  React.useEffect(() => {
    const duration = phaseDuration[phase]
    if (paused || duration === undefined) return
    const timer = setTimeout(next, duration)
    return () => clearTimeout(timer)
  }, [phase, paused, run, next])

  const replay = () => {
    setRun((current) => current + 1)
    setPhase(Phase.prompt)
    setPaused(false)
    setChoice("hide")
    setExtra([])
    setStreamingId(null)
  }

  const finish = () => {
    setPhase(Phase.done)
    setPaused(false)
  }

  const send = (text: string) => {
    const value = text.trim()
    if (!value) return
    if (!done) finish()
    const id = extra.length
    setExtra([...extra, { id, prompt: value, reply: followUps[value] ?? fallbackReply }])
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStreamingId(id)
  }

  const labels = React.useMemo(() => new Map(parts.map((part) => [part.name, part.label])), [parts])
  const context = React.useMemo(() => ({ active, labels }), [active, labels])

  const point = (event: React.SyntheticEvent) => {
    const name = (event.target as Element).closest?.("[data-part]")?.getAttribute("data-part")
    if (name) setActive(name)
  }

  /** Point at a part from the list. Once the run is over, also bring it into view. */
  const show = (name: string) => {
    setActive(name)
    if (!done && !waiting) return
    const part = stageRef.current?.querySelector(`[data-part="${name}"]`)
    const viewport = part?.closest("[data-slot=message-scroller-viewport]")
    if (!part || !viewport) return
    const box = part.getBoundingClientRect()
    const view = viewport.getBoundingClientRect()
    if (box.top >= view.top + 32 && box.bottom <= view.bottom) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    viewport.scrollBy({ top: box.top - view.top - 56, behavior: reduced ? "instant" : "smooth" })
  }

  const remaining = Object.keys(followUps).filter(
    (item) => !extra.some((followUp) => followUp.prompt === item)
  )

  return (
    <PartsContext.Provider value={context}>
      <div
        className={cn(
          "grid overflow-hidden rounded-2xl border border-border bg-background shadow-[0_24px_60px_-28px_rgb(0_0_0/0.25)] lg:h-[calc(100svh-220px)] lg:max-h-[860px] lg:min-h-[670px] lg:grid-cols-[minmax(0,1fr)_340px]",
          className
        )}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setActive(null)
        }}
      >
        <section
          aria-label="Agent run"
          className="flex h-[680px] min-w-0 flex-col lg:h-auto lg:min-h-0"
          onFocus={point}
          onPointerDown={point}
          onPointerMove={point}
          ref={stageRef}
        >
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border ps-4 pe-2">
            <p
              className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground"
              role="status"
            >
              <SparklesIcon className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {done
                  ? "Run finished"
                  : waiting
                    ? "Waiting for your answer"
                    : paused
                      ? "Paused"
                      : "Agent is working"}
              </span>
            </p>
            <div className="flex shrink-0 items-center gap-1">
              {done || waiting ? null : (
                <Button onClick={() => setPaused(!paused)} size="sm" variant="ghost">
                  {paused ? <PlayIcon /> : <PauseIcon />}
                  {paused ? "Resume" : "Pause"}
                </Button>
              )}
              {done ? null : (
                <Button onClick={finish} size="sm" variant="ghost">
                  <SkipForwardIcon />
                  Skip to end
                </Button>
              )}
              {done ? (
                <Button onClick={replay} size="sm" variant="ghost">
                  <RotateCcwIcon />
                  Replay
                </Button>
              ) : null}
            </div>
          </div>

          <Part className="min-h-0 flex-1 rounded-none" inset name="message-scroller">
            <MessageScroller key={run}>
              <ScrollOnSend count={extra.length} />
              <MessageScrollerContent className="max-w-2xl pt-10">
                <Part name="message">
                  <Message from="user">
                    <MessageBody>
                      <MessageContent tail="top">{prompt}</MessageContent>
                    </MessageBody>
                  </Message>
                </Part>

                {phase >= Phase.reasoning ? (
                  <Message from="assistant">
                    <MessageBody className="gap-5">
                      <Part name="reasoning">
                        <Reasoning
                          defaultOpen={false}
                          duration={3}
                          isStreaming={phase === Phase.reasoning}
                        >
                          <ReasoningTrigger />
                          <ReasoningContent>
                            <StreamedText
                              live={phase === Phase.reasoning}
                              onDone={next}
                              playing={!paused}
                              text={reasoning}
                            />
                          </ReasoningContent>
                        </Reasoning>
                      </Part>

                      {phase >= Phase.tool ? (
                        <Part name="tool">
                          <Tool>
                            <ToolHeader
                              name="search_logs"
                              state={phase === Phase.tool ? "input-available" : "output-available"}
                            />
                            <ToolContent>
                              <ToolInput
                                input={{
                                  event: "checkout_failed",
                                  since: "7d",
                                  groupBy: "country",
                                }}
                              />
                              {phase > Phase.tool ? (
                                <ToolOutput
                                  output={{
                                    total: 214,
                                    error: "postcode_required",
                                    countries: { AE: 131, HK: 83 },
                                  }}
                                />
                              ) : null}
                            </ToolContent>
                          </Tool>
                        </Part>
                      ) : null}

                      {phase >= Phase.read ? (
                        <Part name="trace">
                          <Trace>
                            <TraceStep
                              icon={<FileTextIcon />}
                              status={phase === Phase.read ? "running" : "done"}
                              title="Read checkout/address-form.tsx"
                            />
                            {phase >= Phase.failingTest ? (
                              <TraceStep
                                icon={<TerminalIcon />}
                                status={phase === Phase.failingTest ? "running" : "error"}
                                title="Ran pnpm test address"
                              >
                                {phase > Phase.failingTest ? (
                                  <TraceOutput>
                                    {
                                      "✓ 18 passed\n✗ accepts an address in Hong Kong\n  Error: Postcode is required"
                                    }
                                  </TraceOutput>
                                ) : null}
                              </TraceStep>
                            ) : null}
                          </Trace>
                        </Part>
                      ) : null}

                      {phase >= Phase.question ? (
                        <Part name="question-prompt">
                          <QuestionPrompt
                            onSubmit={next}
                            onValueChange={([value]) => value && setChoice(value as Choice)}
                            submitted={phase > Phase.question}
                            value={[choice]}
                          >
                            <QuestionPromptHeader>
                              <QuestionPromptTitle>{question.title}</QuestionPromptTitle>
                              <QuestionPromptDescription>
                                {question.description}
                              </QuestionPromptDescription>
                            </QuestionPromptHeader>
                            <QuestionPromptOptions>
                              {question.options.map((option, index) => (
                                <QuestionPromptOption
                                  key={option.value}
                                  shortcut={index + 1}
                                  {...option}
                                />
                              ))}
                            </QuestionPromptOptions>
                            <QuestionPromptFooter>
                              <QuestionPromptSubmit>Continue</QuestionPromptSubmit>
                            </QuestionPromptFooter>
                          </QuestionPrompt>
                        </Part>
                      ) : null}

                      {phase >= Phase.edit ? (
                        <Part name="trace">
                          <Trace>
                            <TraceStep
                              description={phase > Phase.edit ? "+5 −1" : undefined}
                              icon={<FilePenIcon />}
                              status={phase === Phase.edit ? "running" : "done"}
                              title="Edited checkout/address-form.tsx"
                            />
                            {phase >= Phase.passingTest ? (
                              <TraceStep
                                description={phase > Phase.passingTest ? "19 passed" : undefined}
                                icon={<TerminalIcon />}
                                status={phase === Phase.passingTest ? "running" : "done"}
                                title="Ran pnpm test address"
                              />
                            ) : null}
                          </Trace>
                        </Part>
                      ) : null}

                      {phase >= Phase.passingTest ? (
                        <Part name="code-block">
                          <CodeBlock
                            code={outcome.code}
                            filename="checkout/address-form.tsx"
                            language="diff"
                          />
                        </Part>
                      ) : null}

                      {phase >= Phase.answer ? (
                        <Part name="message">
                          <MessageContent>
                            <StreamedText
                              live={phase === Phase.answer}
                              onDone={next}
                              playing={!paused}
                              text={outcome.answer}
                            />
                          </MessageContent>
                          {done ? (
                            <MessageActions aria-label="Message actions" className="mt-1.5">
                              <MessageCopyAction value={outcome.answer} />
                              <MessageAction label="Good response">
                                <ThumbsUpIcon />
                              </MessageAction>
                              <MessageAction label="Bad response">
                                <ThumbsDownIcon />
                              </MessageAction>
                              <MessageAction label="Run again" onClick={replay}>
                                <RefreshCwIcon />
                              </MessageAction>
                            </MessageActions>
                          ) : null}
                        </Part>
                      ) : null}
                    </MessageBody>
                  </Message>
                ) : null}

                {extra.map((item) => (
                  <Part className="flex flex-col gap-6" key={item.id} name="message">
                    <Message from="user">
                      <MessageBody>
                        <MessageContent tail="top">{item.prompt}</MessageContent>
                      </MessageBody>
                    </Message>
                    <Message from="assistant">
                      <MessageBody>
                        <MessageContent>
                          <StreamedText
                            live={streamingId === item.id}
                            onDone={endReply}
                            text={item.reply}
                          />
                        </MessageContent>
                      </MessageBody>
                    </Message>
                  </Part>
                ))}
              </MessageScrollerContent>
            </MessageScroller>
          </Part>

          <div className="mx-auto flex w-full max-w-2xl shrink-0 flex-col gap-3 px-4 pt-3 pb-4">
            {done && remaining.length ? (
              <Part name="suggestion">
                <Suggestions aria-label="Suggested follow-ups">
                  {remaining.map((item) => (
                    <Suggestion key={item} onSelect={send}>
                      {item}
                    </Suggestion>
                  ))}
                </Suggestions>
              </Part>
            ) : null}
            <Part name="prompt-input">
              <PromptInput
                onStop={() => setPaused(true)}
                onSubmit={({ text }) => send(text)}
                status={playing ? "streaming" : "ready"}
              >
                <PromptInputAttachments />
                <PromptInputTextarea placeholder="Ask a follow-up..." />
                <PromptInputFooter>
                  <PromptInputTools>
                    <PromptInputAttachButton />
                  </PromptInputTools>
                  <PromptInputTools>
                    <Part name="model-selector">
                      <ModelSelector onValueChange={setModel} options={models} value={model} />
                    </Part>
                    <PromptInputSubmit labels={{ stop: "Pause the run" }} />
                  </PromptInputTools>
                </PromptInputFooter>
              </PromptInput>
            </Part>
          </div>
        </section>

        <section
          aria-labelledby="showroom-parts-title"
          className="flex min-w-0 flex-col border-border bg-muted/40 max-lg:border-t lg:min-h-0 lg:border-s"
        >
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
            <p className="text-sm font-medium" id="showroom-parts-title">
              Parts in this run
            </p>
            <span className="text-sm text-muted-foreground tabular-nums">{parts.length}</span>
          </div>
          <ul className="flex-1 p-2 sm:max-lg:grid sm:max-lg:grid-cols-2 lg:min-h-0 lg:overflow-y-auto">
            {parts.map((part) => {
              const seen = phase >= (firstPhase[part.name] ?? 0)
              const live = !done && livePart[phase] === part.name
              return (
                <li key={part.name}>
                  <Link
                    className={cn(
                      "group/part flex items-start gap-3 rounded-lg px-2.5 py-1.5 no-underline pointer-coarse:py-2 transition-colors duration-100",
                      active === part.name && "bg-primary/10"
                    )}
                    href={`/docs/components/${part.name}`}
                    onFocus={() => show(part.name)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") show(part.name)
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full border border-muted-foreground/60",
                        seen && "border-primary bg-primary",
                        live && "animate-pulse ring-4 ring-primary/20 motion-reduce:animate-none"
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm/5 font-medium text-foreground">
                        {part.label}
                      </span>
                      <span className="block text-xs/4.5 text-muted-foreground">{part.role}</span>
                    </span>
                    <ArrowUpRightIcon
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-100 pointer-coarse:opacity-100",
                        active === part.name && "opacity-100"
                      )}
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
          <div className="shrink-0 border-t border-border p-4">
            <p className="text-sm text-muted-foreground">Get all of them, wired together:</p>
            <div className="mt-2 flex min-w-0 items-center gap-1 rounded-lg border border-border bg-background py-1 ps-3 pe-1">
              <code className="min-w-0 flex-1 truncate font-mono text-xs">{installCommand}</code>
              <CopyButton size="icon-xs" text={installCommand} />
            </div>
          </div>
        </section>
      </div>
    </PartsContext.Provider>
  )
}

const installCommand = "npx baseui-cn@latest add ai-chat"
