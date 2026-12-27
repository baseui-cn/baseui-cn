"use client"

import * as React from "react"
import {
  FileSearchIcon,
  GlobeIcon,
  PencilIcon,
  TerminalIcon,
  RefreshCwIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react"
import { AiChatBlock } from "@/components/ui/ai-chat"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { Markdown } from "@/components/ui/markdown"
import {
  Message,
  MessageAction,
  MessageActions,
  MessageAvatar,
  MessageBody,
  MessageContent,
  MessageCopyAction,
  MessageHeader,
  MessageLoading,
  MessageName,
} from "@/components/ui/message"
import { MessageScroller, MessageScrollerContent } from "@/components/ui/message-scroller"
import { ModelSelector, type ModelGroup } from "@/components/ui/model-selector"
import {
  PromptInput,
  PromptInputAttachButton,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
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
  ToolApproval,
  ToolContent,
  ToolHeader,
  ToolInput,
  ToolOutput,
  type ToolState,
} from "@/components/ui/tool"
import { Trace, TraceOutput, TraceSource, TraceStep, type TraceStatus } from "@/components/ui/trace"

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

function AiChatPreview() {
  return <AiChatBlock />
}

function MessagePreview() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <Message from="user">
        <MessageBody>
          <MessageContent>Can you rename the status column to Stage across the app?</MessageContent>
        </MessageBody>
      </Message>
      <Message from="assistant">
        <MessageBody>
          <MessageContent>
            <p>
              Done. I renamed the <code>status</code> column to <code>stage</code> in the schema,
              the table header and the filters.
            </p>
            <p>Existing saved views keep working because the old key is mapped to the new one.</p>
          </MessageContent>
          <MessageActions aria-label="Message actions">
            <MessageCopyAction value="Done. I renamed the status column to stage in the schema, the table header and the filters." />
            <MessageAction label="Good response">
              <ThumbsUpIcon />
            </MessageAction>
            <MessageAction label="Bad response">
              <ThumbsDownIcon />
            </MessageAction>
            <MessageAction label="Regenerate">
              <RefreshCwIcon />
            </MessageAction>
          </MessageActions>
        </MessageBody>
      </Message>
    </div>
  )
}

function MessageAvatarPreview() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <Message from="user">
        <MessageAvatar name="Maya Patel" />
        <MessageBody>
          <MessageHeader>
            <MessageName>Maya Patel</MessageName>
            <span>9:41</span>
          </MessageHeader>
          <MessageContent>Which deals moved forward this week?</MessageContent>
          <MessageActions aria-label="Your message actions">
            <MessageAction label="Edit message">
              <PencilIcon />
            </MessageAction>
          </MessageActions>
        </MessageBody>
      </Message>
      <Message from="assistant">
        <MessageAvatar fallback="AI" name="Assistant" />
        <MessageBody>
          <MessageHeader>
            <MessageName>Assistant</MessageName>
            <span>9:41</span>
          </MessageHeader>
          <MessageContent variant="bubble">
            Five deals moved forward. Northwind and Globex reached proposal, and three others moved
            to qualified.
          </MessageContent>
        </MessageBody>
      </Message>
      <Message from="assistant">
        <MessageAvatar fallback="AI" name="Assistant" />
        <MessageBody>
          <MessageLoading />
        </MessageBody>
      </Message>
    </div>
  )
}

function MessageTailPreview() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Message from="user">
        <MessageBody className="gap-1">
          <MessageContent tail="top">We are working on enhanced encryption for chats</MessageContent>
        </MessageBody>
      </Message>
      <Message from="assistant">
        <MessageAvatar name="Alec Pinzon" />
        <MessageBody className="gap-1">
          <MessageContent tail="top" variant="bubble">
            Great, thank you!
          </MessageContent>
          <MessageContent variant="bubble">When can we try it?</MessageContent>
        </MessageBody>
      </Message>
      <Message from="user">
        <MessageBody className="gap-1">
          <MessageContent tail="top">It ships to the beta group on Monday.</MessageContent>
          <MessageContent>I will send you an invite.</MessageContent>
        </MessageBody>
      </Message>
    </div>
  )
}

function MessageTailBottomPreview() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Message from="assistant">
        <MessageBody className="gap-1">
          <MessageContent variant="bubble">Hey!</MessageContent>
          <MessageContent variant="bubble">You there?</MessageContent>
          <MessageContent tail="bottom" variant="bubble">
            Hello, how is it going?
          </MessageContent>
        </MessageBody>
      </Message>
      <Message from="user">
        <MessageBody className="gap-1">
          <MessageContent className="data-[variant=bubble]:bg-primary data-[variant=bubble]:text-primary-foreground">Great, thanks!</MessageContent>
          <MessageContent className="data-[variant=bubble]:bg-primary data-[variant=bubble]:text-primary-foreground" tail="bottom">
            How about you?
          </MessageContent>
        </MessageBody>
      </Message>
    </div>
  )
}

const longConversation = [
  "What changed in the latest release?",
  "The Drawer is now stable, Select and Combobox work inside it, and the CLI can add AI components.",
  "Does the Drawer still use Vaul?",
  "No. It is built on the Base UI Drawer, so popups inside it share the same focus and layering rules.",
  "How do I add the chat input?",
  "Run the add command for prompt-input. It installs the component and the Button, Spinner and Tooltip it uses.",
  "Can I use it with the AI SDK?",
  "Yes. Pass status from useChat to PromptInput and call sendMessage from onSubmit.",
]

function MessageScrollerPreview() {
  const [messages, setMessages] = React.useState(longConversation)
  const [streaming, setStreaming] = React.useState(false)

  const addReply = () => {
    if (streaming) return
    setStreaming(true)
    const words =
      "Sure. Each new chunk grows the message, and the scroller keeps the newest line in view until you scroll up. Scroll up while this streams to see the jump to latest button.".split(
        " "
      )
    setMessages((current) => [...current, "Show me streaming.", ""])
    let index = 0
    const timer = setInterval(() => {
      index++
      setMessages((current) => [...current.slice(0, -1), words.slice(0, index).join(" ")])
      if (index >= words.length) {
        clearInterval(timer)
        setStreaming(false)
      }
    }, 80)
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div className="h-80 overflow-hidden rounded-xl border border-border">
        <MessageScroller>
          <MessageScrollerContent className="gap-4 py-4">
            {messages.map((text, index) => (
              <Message from={index % 2 === 0 ? "user" : "assistant"} key={index}>
                <MessageBody>
                  {text ? <MessageContent>{text}</MessageContent> : <MessageLoading />}
                </MessageBody>
              </Message>
            ))}
          </MessageScrollerContent>
        </MessageScroller>
      </div>
      <Button
        className="self-start"
        disabled={streaming}
        onClick={addReply}
        size="sm"
        variant="outline"
      >
        Stream a reply
      </Button>
    </div>
  )
}

function usePretendResponse() {
  const [status, setStatus] = React.useState<PromptInputStatus>("ready")
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const start = () => {
    setStatus("submitted")
    timers.current.push(setTimeout(() => setStatus("streaming"), 800))
    timers.current.push(setTimeout(() => setStatus("ready"), 4000))
  }
  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setStatus("ready")
  }
  return { status, start, stop }
}

function PromptInputPreview() {
  const [model, setModel] = React.useState("gpt-5")
  const [effort, setEffort] = React.useState("medium")
  const { status, start, stop } = usePretendResponse()
  return (
    <PromptInput className="max-w-2xl" onStop={stop} onSubmit={start} status={status}>
      <PromptInputAttachments />
      <PromptInputTextarea placeholder="Ask the agent to change your code..." />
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
  )
}

function PromptInputToolsPreview() {
  const [search, setSearch] = React.useState(false)
  const [sent, setSent] = React.useState<string>()
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <PromptInput
        accept="image/*,.pdf,.csv"
        maxFileSize={5 * 1024 * 1024}
        maxFiles={4}
        onSubmit={({ text, files }) =>
          setSent(
            `Sent "${text || "(no text)"}" with ${files.length} file${files.length === 1 ? "" : "s"}.`
          )
        }
      >
        <PromptInputAttachments />
        <PromptInputTextarea placeholder="Drop or paste files, or type a message" />
        <PromptInputFooter>
          <PromptInputTools>
            <PromptInputAttachButton />
            <PromptInputButton
              aria-pressed={search}
              className="aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
              onClick={() => setSearch((value) => !value)}
            >
              <GlobeIcon />
              Search
            </PromptInputButton>
          </PromptInputTools>
          <PromptInputSubmit />
        </PromptInputFooter>
      </PromptInput>
      <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {sent}
      </p>
    </div>
  )
}

function ModelSelectorPreview() {
  const [model, setModel] = React.useState("claude-sonnet")
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ModelSelector
        contentProps={{ side: "bottom" }}
        onValueChange={setModel}
        options={models}
        value={model}
      />
      <ModelSelector
        contentProps={{ side: "bottom" }}
        defaultValue="medium"
        label="Effort"
        options={efforts}
      />
      <ModelSelector
        contentProps={{ side: "bottom" }}
        defaultValue="agent"
        label="Mode"
        options={[
          { value: "ask", label: "Ask", description: "Answers questions, no edits" },
          { value: "agent", label: "Agent", description: "Plans and edits files" },
        ]}
        variant="ghost"
      />
    </div>
  )
}

const reasoningText =
  "The user wants the stalled deals. A deal counts as stalled when it has had no activity for ten days. I'll filter by last activity, then sort by value so the biggest ones come first."

function ReasoningPreview() {
  const [text, setText] = React.useState(reasoningText)
  const [streaming, setStreaming] = React.useState(false)

  const replay = () => {
    const words = reasoningText.split(" ")
    setText("")
    setStreaming(true)
    let index = 0
    const timer = setInterval(() => {
      index++
      setText(words.slice(0, index).join(" "))
      if (index >= words.length) {
        clearInterval(timer)
        setStreaming(false)
      }
    }, 70)
  }

  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-4">
      <Reasoning defaultOpen duration={4} isStreaming={streaming}>
        <ReasoningTrigger />
        <ReasoningContent>{text}</ReasoningContent>
      </Reasoning>
      <Button disabled={streaming} onClick={replay} size="sm" variant="outline">
        Replay streaming
      </Button>
    </div>
  )
}

function QuestionPromptPreview() {
  const [answer, setAnswer] = React.useState<string>()
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <QuestionPrompt
        onSkip={() => setAnswer("Skipped")}
        onSubmit={({ values, other }) =>
          setAnswer(other ?? (values[0] === "postgres" ? "PostgreSQL" : "MongoDB"))
        }
      >
        <QuestionPromptHeader>
          <QuestionPromptTitle>Which database should the new service use?</QuestionPromptTitle>
          <QuestionPromptDescription>
            I found both in the repo. Pick one and I&apos;ll wire up the client.
          </QuestionPromptDescription>
        </QuestionPromptHeader>
        <QuestionPromptOptions>
          <QuestionPromptOption
            description="Already used by billing and auth"
            label="PostgreSQL"
            shortcut={1}
            value="postgres"
          />
          <QuestionPromptOption
            description="Used by the analytics jobs"
            label="MongoDB"
            shortcut={2}
            value="mongodb"
          />
          <QuestionPromptOther />
        </QuestionPromptOptions>
        <QuestionPromptFooter>
          <QuestionPromptSkip />
          <QuestionPromptSubmit />
        </QuestionPromptFooter>
      </QuestionPrompt>
      <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {answer ? `Answer: ${answer}` : null}
      </p>
    </div>
  )
}

function QuestionPromptMultiplePreview() {
  return (
    <QuestionPrompt className="max-w-lg" multiple>
      <QuestionPromptHeader>
        <QuestionPromptTitle>Which sections should the report include?</QuestionPromptTitle>
        <QuestionPromptDescription>Choose all that apply.</QuestionPromptDescription>
      </QuestionPromptHeader>
      <QuestionPromptOptions>
        <QuestionPromptOption label="Pipeline summary" shortcut={1} value="summary" />
        <QuestionPromptOption label="Deals at risk" shortcut={2} value="risk" />
        <QuestionPromptOption label="Forecast" shortcut={3} value="forecast" />
        <QuestionPromptOption label="Team activity" shortcut={4} value="activity" />
      </QuestionPromptOptions>
      <QuestionPromptFooter>
        <QuestionPromptSubmit>Build report</QuestionPromptSubmit>
      </QuestionPromptFooter>
    </QuestionPrompt>
  )
}

function SuggestionPreview() {
  const [value, setValue] = React.useState("")
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <Suggestions aria-label="Suggested prompts">
        {[
          "Summarize this thread",
          "Draft a reply",
          "List action items",
          "Translate to Spanish",
        ].map((prompt) => (
          <Suggestion key={prompt} onSelect={setValue}>
            {prompt}
          </Suggestion>
        ))}
      </Suggestions>
      <PromptInput onSubmit={() => undefined} onValueChange={setValue} value={value}>
        <PromptInputTextarea placeholder="Pick a suggestion or type" />
        <PromptInputFooter className="justify-end">
          <PromptInputSubmit />
        </PromptInputFooter>
      </PromptInput>
    </div>
  )
}

function ToolPreview() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <Tool defaultOpen>
        <ToolHeader name="search_deals" state="output-available" />
        <ToolContent>
          <ToolInput input={{ stage: "open", updatedSince: "2026-12-08" }} />
          <ToolOutput output={{ count: 12, value: 184000, stalled: ["Northwind", "Initech"] }} />
        </ToolContent>
      </Tool>
      <Tool>
        <ToolHeader name="send_email" state="input-available" />
        <ToolContent>
          <ToolInput input={{ to: "team@example.com", subject: "Weekly pipeline" }} />
        </ToolContent>
      </Tool>
      <Tool>
        <ToolHeader name="update_crm" state="output-error" />
        <ToolContent>
          <ToolInput input={{ dealId: "D-1042", stage: "won" }} />
          <ToolOutput errorText="Permission denied: this deal belongs to another workspace." />
        </ToolContent>
      </Tool>
    </div>
  )
}

function ToolApprovalPreview() {
  const [state, setState] = React.useState<ToolState>("approval-requested")
  const [approved, setApproved] = React.useState<boolean>()
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const respond = (answer: boolean) => {
    setApproved(answer)
    setState("approval-responded")
    timer.current = setTimeout(() => setState(answer ? "output-available" : "output-denied"), 1200)
  }
  const reset = () => {
    clearTimeout(timer.current)
    setApproved(undefined)
    setState("approval-requested")
  }

  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-3">
      <Tool>
        <ToolHeader approved={approved} name="delete_branch" state={state} />
        <ToolApproval onApprove={() => respond(true)} onDeny={() => respond(false)} state={state}>
          Delete the branch <code className="font-mono text-[0.8125rem]">fix/old-login</code>?
        </ToolApproval>
        <ToolContent>
          <ToolInput input={{ branch: "fix/old-login", remote: true }} />
          <ToolOutput output={state === "output-available" ? { deleted: true } : undefined} />
        </ToolContent>
      </Tool>
      <Button
        disabled={state === "approval-requested"}
        onClick={reset}
        size="sm"
        variant="outline"
      >
        Reset
      </Button>
    </div>
  )
}

const markdownReply = `# Why the build is slow

The build spends **most of its time** type checking, not bundling. I compared the last three runs:

| Step | Before | After |
| --- | ---: | ---: |
| Type check | 48s | 11s |
| Bundle | 9s | 9s |

Turn on incremental checks in \`tsconfig.json\`:

\`\`\`json
{
  "compilerOptions": { "incremental": true }
}
\`\`\`

- [x] Measure each step
- [x] Cache the type check
- [ ] Split the test job

See the [TypeScript docs](https://www.typescriptlang.org/tsconfig/#incremental) for where the cache is stored.`

function MarkdownPreview() {
  const [length, setLength] = React.useState(markdownReply.length)
  const timer = React.useRef<ReturnType<typeof setInterval>>(undefined)
  React.useEffect(() => () => clearInterval(timer.current), [])
  const streaming = length < markdownReply.length

  const replay = () => {
    clearInterval(timer.current)
    let next = 0
    setLength(0)
    timer.current = setInterval(() => {
      next = Math.min(next + 4, markdownReply.length)
      setLength(next)
      if (next === markdownReply.length) clearInterval(timer.current)
    }, 30)
  }

  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-4">
      <Markdown isStreaming={streaming}>{markdownReply.slice(0, length)}</Markdown>
      <Button disabled={streaming} onClick={replay} size="sm" variant="outline">
        Replay streaming
      </Button>
    </div>
  )
}

const markdownElements = `# Release notes

Text can be **bold**, *italic*, ~~removed~~ or \`code\`, and URLs such as https://base-ui.com become links.

## Upgrade steps

1. Update the package.
2. Run the codemod:
   - It edits imports.
   - It leaves your styles alone.
3. Check the diff.

> Commit your work first, so the changes are easy to review.

---

![Architecture diagram](https://example.com/diagram.png)

HTML such as <b>this</b> is shown as text.`

function MarkdownElementsPreview() {
  return <Markdown className="max-w-2xl">{markdownElements}</Markdown>
}

interface DemoStep {
  title: string
  icon?: React.ReactNode
  status: TraceStatus
  details?: React.ReactNode
}

function useReplay(length: number, interval = 700) {
  const [shown, setShown] = React.useState(length)
  const timer = React.useRef<ReturnType<typeof setInterval>>(undefined)
  React.useEffect(() => () => clearInterval(timer.current), [])
  const replay = () => {
    clearInterval(timer.current)
    setShown(0)
    let count = 0
    timer.current = setInterval(() => {
      count++
      setShown(count)
      if (count >= length) clearInterval(timer.current)
    }, interval)
  }
  return { shown, replay }
}

function ReplayTrace({ steps }: { steps: DemoStep[] }) {
  const { shown, replay } = useReplay(steps.length)
  const done = shown >= steps.length
  return (
    <>
      <Trace>
        {steps.slice(0, Math.min(shown + 1, steps.length)).map((step, index) => (
          <TraceStep
            icon={step.icon}
            key={step.title}
            status={index === shown ? "running" : step.status}
            title={step.title}
          >
            {index === shown ? null : step.details}
          </TraceStep>
        ))}
      </Trace>
      <Button className="self-start" disabled={!done} onClick={replay} size="sm" variant="outline">
        Replay
      </Button>
    </>
  )
}

const ciSteps: DemoStep[] = [
  {
    title: "Thought for 4s",
    status: "done",
    details: (
      <p>
        CI installs with a frozen lockfile, so a mismatch between package.json and the lockfile
        stops the install. Check what the last commit changed, then reproduce it.
      </p>
    ),
  },
  {
    title: "Ran git diff --stat HEAD~1",
    icon: <TerminalIcon />,
    status: "done",
    details: (
      <TraceOutput>
        {"package.json | 2 +-\n1 file changed, 1 insertion(+), 1 deletion(-)"}
      </TraceOutput>
    ),
  },
  {
    title: "Ran pnpm install --frozen-lockfile",
    status: "error",
    details: (
      <TraceOutput>ERR_PNPM_OUTDATED_LOCKFILE Cannot install with a frozen lockfile</TraceOutput>
    ),
  },
  {
    title: "Read 2 pages",
    icon: <GlobeIcon />,
    status: "done",
    details: (
      <>
        <TraceSource href="https://pnpm.io/cli/install" icon={<GlobeIcon />} site="pnpm.io">
          pnpm install
        </TraceSource>
        <TraceSource
          href="https://pnpm.io/continuous-integration"
          icon={<GlobeIcon />}
          site="pnpm.io"
        >
          Continuous integration
        </TraceSource>
      </>
    ),
  },
]

function TracePreview() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Message from="user">
        <MessageBody>
          <MessageContent>Why does pnpm install fail in CI?</MessageContent>
        </MessageBody>
      </Message>
      <Message from="assistant">
        <MessageBody className="gap-3">
          <ReplayTrace steps={ciSteps} />
        </MessageBody>
      </Message>
    </div>
  )
}

function TraceStatusPreview() {
  return (
    <Trace className="max-w-md">
      <TraceStep description="2s" title="Planned the change" />
      <TraceStep icon={<FileSearchIcon />} description="14 files" title="Searched the codebase" />
      <TraceStep status="running" title="Running the test suite" />
      <TraceStep status="error" title="Could not reach the staging database" />
      <TraceStep status="pending" title="Open a pull request" />
    </Trace>
  )
}

const generatedComponent = `type StatusBadgeProps = {
  status: "open" | "won" | "lost"
}

const labels = { open: "Open", won: "Won", lost: "Lost" }

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge variant={status === "lost" ? "secondary" : "default"}>
      {labels[status]}
    </Badge>
  )
}
`

function CodeGenerationPreview() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Message from="user">
        <MessageBody>
          <MessageContent>Add a status badge to the deals table.</MessageContent>
        </MessageBody>
      </Message>
      <Message from="assistant">
        <MessageBody className="gap-3">
          <Trace>
            <TraceStep icon={<FileSearchIcon />} title="Read components/deals-table.tsx" />
            <TraceStep title="Created components/status-badge.tsx" />
            <TraceStep title="Edited components/deals-table.tsx" description="+3 −1">
              <CodeBlock
                code={`-  <TableCell>{deal.status}</TableCell>
+  <TableCell>
+    <StatusBadge status={deal.status} />
+  </TableCell>`}
                filename="components/deals-table.tsx"
                language="diff"
              />
            </TraceStep>
            <TraceStep icon={<TerminalIcon />} title="Ran pnpm typecheck">
              <TraceOutput>Done in 3.2s, no errors</TraceOutput>
            </TraceStep>
          </Trace>
          <MessageContent>
            I added a <code>StatusBadge</code> component and used it in the status column:
          </MessageContent>
          <CodeBlock
            code={generatedComponent}
            filename="components/status-badge.tsx"
            language="tsx"
            showLineNumbers
          />
          <MessageActions aria-label="Message actions">
            <MessageCopyAction value={generatedComponent} />
            <MessageAction label="Regenerate">
              <RefreshCwIcon />
            </MessageAction>
          </MessageActions>
        </MessageBody>
      </Message>
    </div>
  )
}

function CodeBlockPreview() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <CodeBlock code={generatedComponent} filename="components/status-badge.tsx" language="tsx" />
      <CodeBlock code="pnpm dlx baseui-cn@latest add ai-chat" language="bash" />
    </div>
  )
}

function CodeBlockDiffPreview() {
  return (
    <CodeBlock
      className="max-w-2xl"
      code={`  const query = useDebouncedValue(input, 250)
-  const results = useSearch(input)
+  const results = useSearch(query)`}
      filename="app/search.tsx"
      language="diff"
      showLineNumbers
    />
  )
}

function QuestionPromptAnsweredPreview() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <QuestionPrompt defaultValue={["postgres"]} submitted>
        <QuestionPromptHeader>
          <QuestionPromptTitle>Which database should the new service use?</QuestionPromptTitle>
        </QuestionPromptHeader>
        <QuestionPromptOptions>
          <QuestionPromptOption label="PostgreSQL" value="postgres" />
          <QuestionPromptOption label="MongoDB" value="mongodb" />
        </QuestionPromptOptions>
        <QuestionPromptFooter />
      </QuestionPrompt>
      <QuestionPrompt defaultValue={["summary", "risk"]} multiple submitted>
        <QuestionPromptHeader>
          <QuestionPromptTitle>Which sections should the report include?</QuestionPromptTitle>
        </QuestionPromptHeader>
        <QuestionPromptOptions>
          <QuestionPromptOption label="Pipeline summary" value="summary" />
          <QuestionPromptOption label="Deals at risk" value="risk" />
          <QuestionPromptOption label="Forecast" value="forecast" />
        </QuestionPromptOptions>
        <QuestionPromptFooter />
      </QuestionPrompt>
    </div>
  )
}

export const aiPreviewMap: Record<string, React.ComponentType> = {
  "ai-chat": AiChatPreview,
  "ai-chat-demo": AiChatPreview,
  message: MessagePreview,
  "message-demo": MessagePreview,
  "message-avatar": MessageAvatarPreview,
  "message-tail": MessageTailPreview,
  "message-tail-bottom": MessageTailBottomPreview,
  "message-scroller": MessageScrollerPreview,
  "message-scroller-demo": MessageScrollerPreview,
  "prompt-input": PromptInputPreview,
  "prompt-input-demo": PromptInputPreview,
  "prompt-input-tools": PromptInputToolsPreview,
  "model-selector": ModelSelectorPreview,
  "model-selector-demo": ModelSelectorPreview,
  reasoning: ReasoningPreview,
  "reasoning-demo": ReasoningPreview,
  "question-prompt": QuestionPromptPreview,
  "question-prompt-demo": QuestionPromptPreview,
  "question-prompt-multiple": QuestionPromptMultiplePreview,
  suggestion: SuggestionPreview,
  "suggestion-demo": SuggestionPreview,
  trace: TracePreview,
  "trace-demo": TracePreview,
  "trace-status": TraceStatusPreview,
  "trace-code-generation": CodeGenerationPreview,
  "message-code-generation": CodeGenerationPreview,
  "code-block": CodeBlockPreview,
  "code-block-demo": CodeBlockPreview,
  "code-block-diff": CodeBlockDiffPreview,
  "question-prompt-answered": QuestionPromptAnsweredPreview,
  tool: ToolPreview,
  "tool-demo": ToolPreview,
  "tool-approval": ToolApprovalPreview,
  markdown: MarkdownPreview,
  "markdown-demo": MarkdownPreview,
  "markdown-elements": MarkdownElementsPreview,
}
