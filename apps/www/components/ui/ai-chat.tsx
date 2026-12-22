/*! @license MIT | baseui-cn/ai-chat | https://baseui-cn.com */
"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import {
  lastAssistantMessageIsCompleteWithToolCalls,
  type ChatTransport,
  type UIMessage,
  type UIMessageChunk,
} from "ai"
import {
  FileSearchIcon,
  FileTextIcon,
  GlobeIcon,
  PencilIcon,
  RefreshCwIcon,
  SquarePenIcon,
  TerminalIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import {
  Message,
  MessageAction,
  MessageActions,
  MessageBody,
  MessageContent,
  MessageCopyAction,
  MessageLoading,
} from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerEmpty,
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
  QuestionPromptOther,
  QuestionPromptSkip,
  QuestionPromptSubmit,
  QuestionPromptTitle,
} from "@/components/ui/question-prompt"
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/reasoning"
import { Suggestion, Suggestions } from "@/components/ui/suggestion"
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput } from "@/components/ui/tool"
import {
  Trace,
  TraceOutput,
  TraceSource,
  TraceStep,
  type TraceStatus,
} from "@/components/ui/trace"

/* -------------------------------------------------------------------------------------------------
 * Message types
 *
 * The block uses AI SDK UI messages. Tools and data parts are typed here so the
 * renderer below knows their inputs and outputs. Match these to the tools your
 * route handler registers.
 * -----------------------------------------------------------------------------------------------*/

interface QuestionInput {
  title: string
  description?: string
  multiple?: boolean
  options: { value: string; label: string; description?: string }[]
}

type ChatTools = {
  /** Asks the user to choose. Has no `execute`, so the answer comes from `addToolOutput`. */
  ask_question: { input: QuestionInput; output: { answer: string } }
  search_deals: {
    input: { stage: string; updatedSince: string }
    output: { count: number; value: string; movedForward: number; stalled: number }
  }
  search_code: { input: { query: string }; output: { matches: number } }
  read_file: { input: { path: string }; output: { content: string } }
  write_file: { input: { path: string }; output: { bytes: number } }
  run_command: { input: { command: string }; output: { stdout: string } }
}

type ChatData = {
  code: { filename: string; language: string; code: string }
}

export type AiChatMessage = UIMessage<unknown, ChatData, ChatTools>
type ChatPart = AiChatMessage["parts"][number]

/* -------------------------------------------------------------------------------------------------
 * Demo transport
 *
 * Streams scripted AI SDK chunks in the browser, so the block runs without an
 * API key. To use a real model, replace it with
 * `new DefaultChatTransport({ api: "/api/chat" })` from "ai".
 * -----------------------------------------------------------------------------------------------*/

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })

type Emit = (chunk: UIMessageChunk) => void

let chunkId = 0
const nextChunkId = (prefix: string) => `${prefix}-${++chunkId}`

async function streamText(emit: Emit, text: string, signal?: AbortSignal) {
  const id = nextChunkId("text")
  emit({ type: "text-start", id })
  for (const word of text.split(/(?<= )/)) {
    await sleep(30, signal)
    emit({ type: "text-delta", id, delta: word })
  }
  emit({ type: "text-end", id })
}

async function streamReasoning(emit: Emit, text: string, signal?: AbortSignal) {
  const id = nextChunkId("reasoning")
  emit({ type: "reasoning-start", id })
  for (const word of text.split(/(?<= )/)) {
    await sleep(40, signal)
    emit({ type: "reasoning-delta", id, delta: word })
  }
  await sleep(300, signal)
  emit({ type: "reasoning-end", id })
}

async function callTool(
  emit: Emit,
  toolName: keyof ChatTools,
  input: unknown,
  result: { output: unknown } | { errorText: string },
  signal?: AbortSignal,
  delay = 700
) {
  const toolCallId = nextChunkId("call")
  emit({ type: "tool-input-available", toolCallId, toolName, input })
  await sleep(delay, signal)
  if ("errorText" in result) emit({ type: "tool-output-error", toolCallId, ...result })
  else emit({ type: "tool-output-available", toolCallId, output: result.output })
  // Tools with a result run on the server, so the model continues in a new step,
  // as with `stopWhen` in streamText. Only `ask_question` ends a step without one.
  emit({ type: "finish-step" })
  emit({ type: "start-step" })
}

const debounceHook = `import { useEffect, useState } from "react"

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
`

async function respond(messages: AiChatMessage[], emit: Emit, signal?: AbortSignal) {
  const last = messages.at(-1)

  // The user answered a question: the SDK resends with the tool output, so continue.
  if (last?.role === "assistant") {
    const answered = last.parts.findLast(
      (part): part is Extract<ChatPart, { type: "tool-ask_question" }> =>
        part.type === "tool-ask_question" && part.state === "output-available"
    )
    const answer = answered?.output?.answer ?? "your team"
    await streamText(
      emit,
      `Here is a three-week launch plan for ${answer.toLowerCase()}. Week one: announce the change and share a short walkthrough. Week two: run a live session and collect questions. Week three: follow up with the people who have not tried it yet, and share what changed based on their feedback.`,
      signal
    )
    return
  }

  const prompt =
    last?.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join(" ")
      .toLowerCase() ?? ""
  await sleep(500, signal)

  if (prompt.includes("launch") || prompt.includes("plan")) {
    await streamReasoning(
      emit,
      "The request is open ended. A launch plan depends on the audience, so ask before writing a long answer.",
      signal
    )
    emit({
      type: "tool-input-available",
      toolCallId: nextChunkId("call"),
      toolName: "ask_question",
      input: {
        title: "Who is the launch for?",
        description: "I'll tailor the plan to the audience you pick.",
        options: [
          { value: "existing", label: "Existing customers", description: "Upsell and adoption" },
          { value: "new", label: "New customers", description: "Awareness and sign-ups" },
          { value: "internal", label: "Internal team", description: "Enablement and rollout" },
        ],
      } satisfies QuestionInput,
    })
    return
  }

  if (prompt.includes("hook") || prompt.includes("code") || prompt.includes("write")) {
    await streamReasoning(
      emit,
      "Check whether the project already has a debounce helper, follow the hooks folder conventions, then write a typed hook and run the tests.",
      signal
    )
    await callTool(emit, "search_code", { query: "useDebounce" }, { output: { matches: 0 } }, signal)
    await callTool(
      emit,
      "read_file",
      { path: "src/hooks/index.ts" },
      { output: { content: 'export * from "./use-media-query"\nexport * from "./use-mounted"' } },
      signal
    )
    await callTool(
      emit,
      "write_file",
      { path: "src/hooks/use-debounced-value.ts" },
      { output: { bytes: debounceHook.length } },
      signal
    )
    await callTool(
      emit,
      "run_command",
      { command: "pnpm test hooks" },
      { output: { stdout: "✓ use-debounced-value.test.ts (3 tests)\nTests  3 passed (3)" } },
      signal,
      1100
    )
    await streamText(
      emit,
      "I added a typed hook that returns the value once it has stopped changing for the given delay:",
      signal
    )
    emit({
      type: "data-code",
      data: { filename: "src/hooks/use-debounced-value.ts", language: "tsx", code: debounceHook },
    })
    await streamText(
      emit,
      "It is exported from src/hooks/index.ts. Use it to wait until the user stops typing before you search.",
      signal
    )
    return
  }

  if (/\bci\b/.test(prompt) || prompt.includes("fail")) {
    await streamReasoning(
      emit,
      "CI installs with a frozen lockfile, so a mismatch between package.json and the lockfile stops the install. Check the last change, then reproduce it.",
      signal
    )
    await callTool(
      emit,
      "run_command",
      { command: "git diff --stat HEAD~1" },
      { output: { stdout: "package.json | 2 +-\n1 file changed, 1 insertion(+), 1 deletion(-)" } },
      signal
    )
    await callTool(
      emit,
      "run_command",
      { command: "pnpm install --frozen-lockfile" },
      { errorText: "ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with a frozen lockfile" },
      signal,
      1200
    )
    await sleep(400, signal)
    emit({
      type: "source-url",
      sourceId: nextChunkId("source"),
      url: "https://pnpm.io/cli/install",
      title: "pnpm install",
    })
    emit({
      type: "source-url",
      sourceId: nextChunkId("source"),
      url: "https://pnpm.io/continuous-integration",
      title: "Continuous integration",
    })
    await streamText(
      emit,
      "The last commit changed a version in package.json without updating pnpm-lock.yaml, so the frozen install fails. Run pnpm install locally and commit the updated lockfile.",
      signal
    )
    return
  }

  if (prompt.includes("pipeline") || prompt.includes("summar")) {
    await streamReasoning(
      emit,
      "Look up the open deals first, then summarize the changes since Monday.",
      signal
    )
    await callTool(
      emit,
      "search_deals",
      { stage: "open", updatedSince: "monday" },
      { output: { count: 12, value: "$184,000", movedForward: 5, stalled: 2 } },
      signal,
      1000
    )
    await streamText(
      emit,
      "This week 12 deals are open, worth $184,000 in total. Five moved forward a stage and two have had no activity for more than ten days. The stalled ones are worth a quick follow-up before Friday.",
      signal
    )
    return
  }

  await streamReasoning(emit, "Answer briefly, then offer to expand.", signal)
  await streamText(
    emit,
    "This demo streams scripted replies through the AI SDK's useChat, so nothing leaves your browser. Swap the demo transport for DefaultChatTransport and a route handler to talk to a real model. Every part you see is a separate component you can install.",
    signal
  )
}

export function createDemoTransport(): ChatTransport<AiChatMessage> {
  return {
    async sendMessages({ messages, abortSignal }) {
      return new ReadableStream<UIMessageChunk>({
        async start(controller) {
          const emit: Emit = (chunk) => controller.enqueue(chunk)
          try {
            emit({ type: "start" })
            emit({ type: "start-step" })
            await respond(messages, emit, abortSignal)
            emit({ type: "finish-step" })
            emit({ type: "finish" })
            controller.close()
          } catch (error) {
            if (abortSignal?.aborted) controller.close()
            else controller.error(error)
          }
        },
      })
    },
    async reconnectToStream() {
      return null
    },
  }
}

/* -------------------------------------------------------------------------------------------------
 * Rendering
 * -----------------------------------------------------------------------------------------------*/

const models: ModelGroup[] = [
  {
    label: "OpenAI",
    options: [
      { value: "openai/gpt-5", label: "GPT-5" },
      { value: "openai/gpt-5-mini", label: "GPT-5 mini" },
    ],
  },
  {
    label: "Anthropic",
    options: [
      { value: "anthropic/claude-sonnet", label: "Claude Sonnet" },
      { value: "anthropic/claude-haiku", label: "Claude Haiku" },
    ],
  },
]

const efforts = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]

const starterPrompts = [
  "Write a useDebounce hook",
  "Why is CI failing?",
  "Plan a product launch",
  "Summarize this week's pipeline",
]

const traceTools = new Set(["search_code", "read_file", "write_file", "run_command"])

type TracePart = Extract<
  ChatPart,
  { type: "tool-search_code" | "tool-read_file" | "tool-write_file" | "tool-run_command" }
>
type SourcePart = Extract<ChatPart, { type: "source-url" }>
type Block =
  | { kind: "part"; part: ChatPart; index: number }
  | { kind: "trace"; steps: TracePart[]; index: number }
  | { kind: "sources"; sources: SourcePart[]; index: number }

/** Groups consecutive agent steps and sources so they render as one trace. */
function toBlocks(parts: ChatPart[]): Block[] {
  const blocks: Block[] = []
  parts.forEach((part, index) => {
    const previous = blocks.at(-1)
    if (part.type.startsWith("tool-") && traceTools.has(part.type.slice(5))) {
      if (previous?.kind === "trace") previous.steps.push(part as TracePart)
      else blocks.push({ kind: "trace", steps: [part as TracePart], index })
    } else if (part.type === "source-url") {
      if (previous?.kind === "sources") previous.sources.push(part)
      else blocks.push({ kind: "sources", sources: [part], index })
    } else if (part.type !== "step-start") {
      blocks.push({ kind: "part", part, index })
    }
  })
  return blocks
}

function stepStatus(state: TracePart["state"]): TraceStatus {
  if (state === "output-available") return "done"
  if (state === "output-error" || state === "output-denied") return "error"
  return "running"
}

function TraceStepView({ part }: { part: TracePart }) {
  const status = stepStatus(part.state)
  const errorText = part.state === "output-error" ? part.errorText : undefined
  switch (part.type) {
    case "tool-run_command":
      return (
        <TraceStep data-bcn="ai-chat" icon={<TerminalIcon />} status={status} title={`Ran ${part.input?.command ?? ""}`}>
          {errorText ? <TraceOutput>{errorText}</TraceOutput> : null}
          {part.output?.stdout ? <TraceOutput>{part.output.stdout}</TraceOutput> : null}
        </TraceStep>
      )
    case "tool-read_file":
      return (
        <TraceStep data-bcn="ai-chat" icon={<FileTextIcon />} status={status} title={`Read ${part.input?.path ?? ""}`}>
          {part.output?.content ? <TraceOutput>{part.output.content}</TraceOutput> : null}
        </TraceStep>
      )
    case "tool-write_file":
      return (
        <TraceStep data-bcn="ai-chat" icon={<PencilIcon />} status={status} title={`Wrote ${part.input?.path ?? ""}`} />
      )
    case "tool-search_code":
      return (
        <TraceStep
          data-bcn="ai-chat"
          description={part.output ? `${part.output.matches} matches` : undefined}
          icon={<FileSearchIcon />}
          status={status}
          title={`Searched for ${part.input?.query ?? ""}`}
        />
      )
  }
}

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

function AssistantPart({
  part,
  onAnswer,
}: {
  part: ChatPart
  onAnswer: (toolCallId: string, answer: string) => void
}) {
  switch (part.type) {
    case "text":
      return <MessageContent data-bcn="ai-chat" className="whitespace-pre-wrap">{part.text}</MessageContent>
    case "reasoning":
      return (
        <Reasoning data-bcn="ai-chat" isStreaming={part.state === "streaming"}>
          <ReasoningTrigger />
          <ReasoningContent>{part.text}</ReasoningContent>
        </Reasoning>
      )
    case "data-code":
      return (
        <CodeBlock
          data-bcn="ai-chat"
          code={part.data.code}
          filename={part.data.filename}
          language={part.data.language}
        />
      )
    case "tool-search_deals":
      return (
        <Tool data-bcn="ai-chat">
          <ToolHeader name="search_deals" state={part.state} />
          <ToolContent>
            <ToolInput input={part.input} />
            <ToolOutput
              errorText={part.state === "output-error" ? part.errorText : undefined}
              output={part.output}
            />
          </ToolContent>
        </Tool>
      )
    case "tool-ask_question": {
      // Input is partial while it streams; render once the whole question is in.
      if (part.state === "input-streaming") return null
      const input = part.input as QuestionInput
      const answered = part.state === "output-available"
      return (
        <QuestionPrompt
          data-bcn="ai-chat"
          multiple={input.multiple}
          onSkip={() => onAnswer(part.toolCallId, "No preference")}
          onSubmit={({ values, other }) => {
            const labels = input.options
              .filter((option) => values.includes(option.value))
              .map((option) => option.label)
            onAnswer(part.toolCallId, other ?? labels.join(", "))
          }}
          submitted={answered || undefined}
        >
          <QuestionPromptHeader>
            <QuestionPromptTitle>{input.title}</QuestionPromptTitle>
            {input.description ? (
              <QuestionPromptDescription>{input.description}</QuestionPromptDescription>
            ) : null}
          </QuestionPromptHeader>
          <QuestionPromptOptions>
            {input.options.map((option, index) => (
              <QuestionPromptOption
                description={option.description}
                key={option.value}
                label={option.label}
                shortcut={index + 1}
                value={option.value}
              />
            ))}
            <QuestionPromptOther />
          </QuestionPromptOptions>
          <QuestionPromptFooter>
            <QuestionPromptSkip />
            <QuestionPromptSubmit />
          </QuestionPromptFooter>
        </QuestionPrompt>
      )
    }
    default:
      return null
  }
}

export interface AiChatBlockProps {
  className?: string
  /**
   * Where messages are sent. Defaults to a demo transport that streams scripted
   * replies. Pass `new DefaultChatTransport({ api: "/api/chat" })` for a real model.
   */
  transport?: ChatTransport<AiChatMessage>
}

export function AiChatBlock({ className, transport: transportProp }: AiChatBlockProps) {
  const [model, setModel] = React.useState("openai/gpt-5")
  const [effort, setEffort] = React.useState("medium")
  const [transport] = React.useState(() => transportProp ?? createDemoTransport())
  const { messages, sendMessage, status, stop, regenerate, setMessages, addToolOutput, error } =
    useChat<AiChatMessage>({
      transport,
      // Send again once every tool call, including questions, has an output.
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    })

  const busy = status === "submitted" || status === "streaming"
  const lastMessage = messages.at(-1)
  const body = { model, effort }

  const send = (text: string, files: File[] = []) => {
    if (!text.trim() && !files.length) return
    void sendMessage(
      {
        text,
        files: files.map((file) => ({
          type: "file" as const,
          mediaType: file.type || "application/octet-stream",
          filename: file.name,
          url: URL.createObjectURL(file),
        })),
      },
      { body }
    )
  }

  const answer = (toolCallId: string, text: string) => {
    void addToolOutput({
      tool: "ask_question",
      toolCallId,
      output: { answer: text },
      options: { body },
    })
  }

  return (
    <div
      className={cn(
        "flex h-[640px] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-background",
        className
      )}
      data-bcn="ai-chat"
      data-slot="ai-chat"
    >
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border ps-4 pe-2">
        <h2 className="truncate text-sm font-semibold">Assistant</h2>
        <Button
          disabled={!messages.length}
          onClick={() => {
            void stop()
            setMessages([])
          }}
          size="sm"
          variant="ghost"
        >
          <SquarePenIcon />
          New chat
        </Button>
      </header>

      <MessageScroller className="flex-1">
        {messages.length === 0 ? (
          <MessageScrollerEmpty className="h-full min-h-[420px]">
            <h2>How can I help today?</h2>
            <p>Ask anything, or start from a suggestion.</p>
          </MessageScrollerEmpty>
        ) : (
          <MessageScrollerContent>
            {messages.map((message) => {
              const text = message.parts
                .filter((part) => part.type === "text")
                .map((part) => part.text)
                .join("\n\n")
              const isLive = busy && message === lastMessage

              if (message.role === "user") {
                return (
                  <Message from="user" key={message.id}>
                    <MessageBody>
                      {message.parts
                        .filter((part) => part.type === "file" || part.type === "text")
                        .map((part, index) =>
                          part.type === "file" ? (
                            <MessageContent
                              className="text-xs"
                              key={index}
                              tail={index === 0 ? "top" : undefined}
                            >
                              📎 {part.filename}
                            </MessageContent>
                          ) : (
                            <MessageContent
                              className="whitespace-pre-wrap"
                              key={index}
                              tail={index === 0 ? "top" : undefined}
                            >
                              {part.text}
                            </MessageContent>
                          )
                        )}
                    </MessageBody>
                  </Message>
                )
              }

              return (
                <Message from="assistant" key={message.id}>
                  <MessageBody className="gap-3">
                    {toBlocks(message.parts).map((block) => {
                      if (block.kind === "trace") {
                        return (
                          <Trace key={block.index}>
                            {block.steps.map((step) => (
                              <TraceStepView key={step.toolCallId} part={step} />
                            ))}
                          </Trace>
                        )
                      }
                      if (block.kind === "sources") {
                        return (
                          <Trace key={block.index}>
                            <TraceStep
                              icon={<GlobeIcon />}
                              title={`Read ${block.sources.length} ${block.sources.length === 1 ? "page" : "pages"}`}
                            >
                              {block.sources.map((source) => (
                                <TraceSource
                                  href={source.url}
                                  icon={<GlobeIcon />}
                                  key={source.sourceId}
                                  site={hostname(source.url)}
                                >
                                  {source.title ?? source.url}
                                </TraceSource>
                              ))}
                            </TraceStep>
                          </Trace>
                        )
                      }
                      return <AssistantPart key={block.index} onAnswer={answer} part={block.part} />
                    })}
                    {text && !isLive ? (
                      <MessageActions aria-label="Message actions">
                        <MessageCopyAction value={text} />
                        <MessageAction label="Good response">
                          <ThumbsUpIcon />
                        </MessageAction>
                        <MessageAction label="Bad response">
                          <ThumbsDownIcon />
                        </MessageAction>
                        {message === lastMessage ? (
                          <MessageAction
                            label="Regenerate"
                            onClick={() => void regenerate({ body })}
                          >
                            <RefreshCwIcon />
                          </MessageAction>
                        ) : null}
                      </MessageActions>
                    ) : null}
                  </MessageBody>
                </Message>
              )
            })}
            {status === "submitted" && lastMessage?.role === "user" ? (
              <Message from="assistant">
                <MessageBody>
                  <MessageLoading />
                </MessageBody>
              </Message>
            ) : null}
            {error ? (
              <div
                className="flex items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                role="alert"
              >
                Something went wrong. {error.message}
                <Button onClick={() => void regenerate({ body })} size="sm" variant="outline">
                  Retry
                </Button>
              </div>
            ) : null}
          </MessageScrollerContent>
        )}
      </MessageScroller>

      <div className="flex shrink-0 flex-col gap-3 px-3 pb-3 sm:px-4 sm:pb-4">
        {messages.length === 0 ? (
          <Suggestions aria-label="Suggested prompts">
            {starterPrompts.map((prompt) => (
              <Suggestion key={prompt} onSelect={(text) => send(text)}>
                {prompt}
              </Suggestion>
            ))}
          </Suggestions>
        ) : null}
        <PromptInput
          onStop={() => void stop()}
          onSubmit={(message) => send(message.text, message.files)}
          status={status}
        >
          <PromptInputAttachments />
          <PromptInputTextarea placeholder="Ask the agent anything..." />
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputAttachButton />
            </PromptInputTools>
            <PromptInputTools>
              <ModelSelector onValueChange={setModel} options={models} value={model} />
              <ModelSelector
                className="max-sm:hidden"
                label="Effort"
                onValueChange={setEffort}
                options={efforts}
                value={effort}
              />
              <PromptInputSubmit />
            </PromptInputTools>
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  )
}
