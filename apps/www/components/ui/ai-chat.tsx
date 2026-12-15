"use client"

import * as React from "react"
import { RefreshCwIcon, SquarePenIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Message,
  MessageActions,
  MessageAction,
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
  type PromptInputMessage,
  type PromptInputStatus,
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
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolInput,
  ToolOutput,
  type ToolState,
} from "@/components/ui/tool"

const models: ModelGroup[] = [
  {
    label: "OpenAI",
    options: [
      { value: "gpt-5", label: "GPT-5" },
      { value: "gpt-5-mini", label: "GPT-5 mini" },
    ],
  },
  {
    label: "Anthropic",
    options: [
      { value: "claude-sonnet", label: "Claude Sonnet" },
      { value: "claude-haiku", label: "Claude Haiku" },
    ],
  },
]

const efforts = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]

const starterPrompts = [
  "Plan a product launch",
  "Summarize this week's pipeline",
  "Draft a follow-up email",
  "Explain Base UI in one paragraph",
]

type ChatPart =
  | { type: "text"; text: string }
  | { type: "reasoning"; text: string; streaming: boolean }
  | { type: "tool"; name: string; state: ToolState; input: unknown; output?: unknown }
  | {
      type: "question"
      title: string
      description: string
      options: { value: string; label: string; description?: string }[]
      answered?: boolean
    }

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  parts: ChatPart[]
}

let messageId = 0
const nextId = () => `message-${++messageId}`

function scriptFor(prompt: string) {
  const lower = prompt.toLowerCase()
  if (lower.includes("launch") || lower.includes("plan")) {
    return {
      reasoning:
        "The request is open ended. A launch plan depends on the audience, so ask before writing a long answer.",
      question: {
        type: "question" as const,
        title: "Who is the launch for?",
        description: "I'll tailor the plan to the audience you pick.",
        options: [
          { value: "existing", label: "Existing customers", description: "Upsell and adoption" },
          { value: "new", label: "New customers", description: "Awareness and sign-ups" },
          { value: "internal", label: "Internal team", description: "Enablement and rollout" },
        ],
      },
    }
  }
  if (lower.includes("pipeline") || lower.includes("summar")) {
    return {
      reasoning: "Look up the open deals first, then summarize the changes since Monday.",
      tool: {
        type: "tool" as const,
        name: "search_deals",
        state: "output-available" as ToolState,
        input: { stage: "open", updatedSince: "monday" },
        output: { count: 12, value: "$184,000", movedForward: 5, stalled: 2 },
      },
      text: "This week 12 deals are open, worth $184,000 in total. Five moved forward a stage and two have had no activity for more than ten days. The stalled ones are worth a quick follow-up before Friday.",
    }
  }
  return {
    reasoning: "Answer briefly, then offer to expand.",
    text: `Here is a short answer to "${prompt.trim()}". This demo streams canned text, so connect your own model with the AI SDK or any API that returns text. Every part you see, from the reasoning panel to the actions below, is a separate component you can install.`,
  }
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })

export function AiChatBlock({ className }: { className?: string }) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [status, setStatus] = React.useState<PromptInputStatus>("ready")
  const [model, setModel] = React.useState("gpt-5")
  const [effort, setEffort] = React.useState("medium")
  const abortRef = React.useRef<AbortController | null>(null)

  React.useEffect(() => () => abortRef.current?.abort(), [])

  const updateLast = (update: (message: ChatMessage) => ChatMessage) =>
    setMessages((current) => {
      const last = current.at(-1)
      if (!last || last.role !== "assistant") return current
      return [...current.slice(0, -1), update(last)]
    })

  const streamText = async (text: string, signal: AbortSignal) => {
    updateLast((message) => ({ ...message, parts: [...message.parts, { type: "text", text: "" }] }))
    const words = text.split(" ")
    for (let index = 0; index < words.length; index++) {
      await wait(35, signal)
      const chunk = words.slice(0, index + 1).join(" ")
      updateLast((message) => ({
        ...message,
        parts: message.parts.map((part, partIndex) =>
          partIndex === message.parts.length - 1 && part.type === "text"
            ? { ...part, text: chunk }
            : part
        ),
      }))
    }
  }

  const respond = async (prompt: string) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const { signal } = controller
    const script = scriptFor(prompt)
    setStatus("submitted")
    try {
      await wait(500, signal)
      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: "assistant",
          parts: [{ type: "reasoning", text: "", streaming: true }],
        },
      ])
      setStatus("streaming")
      const reasoningWords = script.reasoning.split(" ")
      for (let index = 0; index < reasoningWords.length; index++) {
        await wait(45, signal)
        updateLast((message) => ({
          ...message,
          parts: [
            {
              type: "reasoning",
              text: reasoningWords.slice(0, index + 1).join(" "),
              streaming: true,
            },
          ],
        }))
      }
      await wait(400, signal)
      updateLast((message) => ({
        ...message,
        parts: message.parts.map((part) =>
          part.type === "reasoning" ? { ...part, streaming: false } : part
        ),
      }))
      if ("tool" in script && script.tool) {
        updateLast((message) => ({
          ...message,
          parts: [
            ...message.parts,
            { ...script.tool, state: "input-available", output: undefined },
          ],
        }))
        await wait(900, signal)
        updateLast((message) => ({
          ...message,
          parts: message.parts.map((part) => (part.type === "tool" ? script.tool : part)),
        }))
      }
      if ("question" in script && script.question) {
        updateLast((message) => ({ ...message, parts: [...message.parts, script.question] }))
      }
      if ("text" in script && script.text) await streamText(script.text, signal)
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") throw error
      updateLast((message) => ({
        ...message,
        parts: message.parts.map((part) =>
          part.type === "reasoning" ? { ...part, streaming: false } : part
        ),
      }))
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null
        setStatus("ready")
      }
    }
  }

  const send = (text: string, files: File[] = []) => {
    const content = [text.trim(), ...files.map((file) => `📎 ${file.name}`)]
      .filter(Boolean)
      .join("\n")
    if (!content) return
    setMessages((current) => [
      ...current,
      { id: nextId(), role: "user", parts: [{ type: "text", text: content }] },
    ])
    void respond(text)
  }

  const answerQuestion = (messageIdToUpdate: string, answer: string) => {
    setMessages((current) =>
      current.map((message) =>
        message.id === messageIdToUpdate
          ? {
              ...message,
              parts: message.parts.map((part) =>
                part.type === "question" ? { ...part, answered: true } : part
              ),
            }
          : message
      )
    )
    setMessages((current) => [
      ...current,
      { id: nextId(), role: "user", parts: [{ type: "text", text: answer }] },
    ])
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setStatus("submitted")
    void (async () => {
      try {
        await wait(500, controller.signal)
        setMessages((current) => [...current, { id: nextId(), role: "assistant", parts: [] }])
        setStatus("streaming")
        await streamText(
          `Great, here is a launch plan for ${answer.toLowerCase()}. Week one: announce the change and share a short walkthrough. Week two: run a live session and collect questions. Week three: follow up with the people who have not tried it yet, and share what changed based on their feedback.`,
          controller.signal
        )
      } catch (error) {
        if ((error as DOMException).name !== "AbortError") throw error
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null
          setStatus("ready")
        }
      }
    })()
  }

  const busy = status === "submitted" || status === "streaming"
  const lastMessage = messages.at(-1)

  return (
    <div
      className={cn(
        "flex h-[640px] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-background",
        className
      )}
      data-slot="ai-chat"
    >
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border ps-4 pe-2">
        <h2 className="truncate text-sm font-semibold">Assistant</h2>
        <Button
          disabled={!messages.length}
          onClick={() => {
            abortRef.current?.abort()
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
                .join("\n")
              const isStreamingMessage = busy && message === lastMessage
              return (
                <Message from={message.role} key={message.id}>
                  <MessageBody>
                    {message.parts.map((part, index) => {
                      switch (part.type) {
                        case "reasoning":
                          return (
                            <Reasoning isStreaming={part.streaming} key={index}>
                              <ReasoningTrigger />
                              <ReasoningContent>{part.text}</ReasoningContent>
                            </Reasoning>
                          )
                        case "tool":
                          return (
                            <Tool key={index}>
                              <ToolHeader name={part.name} state={part.state} />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <ToolOutput output={part.output} />
                              </ToolContent>
                            </Tool>
                          )
                        case "question":
                          return (
                            <QuestionPrompt
                              key={index}
                              onSkip={() => answerQuestion(message.id, "No preference")}
                              onSubmit={({ values, other }) => {
                                const labels = part.options
                                  .filter((option) => values.includes(option.value))
                                  .map((option) => option.label)
                                answerQuestion(message.id, other ?? labels.join(", "))
                              }}
                              submitted={part.answered}
                            >
                              <QuestionPromptHeader>
                                <QuestionPromptTitle>{part.title}</QuestionPromptTitle>
                                <QuestionPromptDescription>
                                  {part.description}
                                </QuestionPromptDescription>
                              </QuestionPromptHeader>
                              <QuestionPromptOptions>
                                {part.options.map((option, optionIndex) => (
                                  <QuestionPromptOption
                                    description={option.description}
                                    key={option.value}
                                    label={option.label}
                                    shortcut={optionIndex + 1}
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
                        default:
                          return (
                            <MessageContent className="whitespace-pre-wrap" key={index}>
                              {part.text}
                            </MessageContent>
                          )
                      }
                    })}
                    {message.role === "assistant" && text && !isStreamingMessage ? (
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
                            onClick={() => {
                              const lastUser = [...messages]
                                .reverse()
                                .find((item) => item.role === "user")
                              const prompt = lastUser?.parts[0]
                              setMessages((current) => current.slice(0, -1))
                              if (prompt?.type === "text") void respond(prompt.text)
                            }}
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
            {status === "submitted" ? (
              <Message from="assistant">
                <MessageBody>
                  <MessageLoading />
                </MessageBody>
              </Message>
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
          onStop={() => abortRef.current?.abort()}
          onSubmit={(message: PromptInputMessage) => send(message.text, message.files)}
          status={status}
        >
          <PromptInputAttachments />
          <PromptInputTextarea placeholder="Ask the agent anything..." />
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputAttachButton />
            </PromptInputTools>
            <PromptInputTools>
              <ModelSelector
                aria-label={`Model: ${models.flatMap((group) => group.options).find((option) => option.value === model)?.label}`}
                onValueChange={setModel}
                options={models}
                value={model}
              />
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
