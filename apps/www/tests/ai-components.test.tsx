import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ChatTransport, UIMessageChunk } from "ai"
import { describe, expect, it, vi } from "vitest"

import { AiChatBlock, type AiChatMessage } from "@/components/ui/ai-chat"
import { Markdown } from "@/components/ui/markdown"
import { ModelSelector } from "@/components/ui/model-selector"
import { PromptInput, PromptInputSubmit, PromptInputTextarea } from "@/components/ui/prompt-input"
import {
  QuestionPrompt,
  QuestionPromptFooter,
  QuestionPromptOption,
  QuestionPromptOptions,
  QuestionPromptOther,
  QuestionPromptSkip,
  QuestionPromptSubmit,
  QuestionPromptTitle,
} from "@/components/ui/question-prompt"
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/reasoning"
import { Tool, ToolApproval, ToolHeader, type ToolState } from "@/components/ui/tool"
import { Trace, TraceOutput, TraceStep } from "@/components/ui/trace"

// jsdom has no PointerEvent, which Base UI Radio uses to forward clicks.
if (typeof window !== "undefined" && !("PointerEvent" in window)) {
  class PointerEventPolyfill extends MouseEvent {}
  Object.assign(window, { PointerEvent: PointerEventPolyfill })
}

// jsdom has no object URLs, which PromptInput uses for attachment previews.
URL.createObjectURL ??= () => "blob:preview"
URL.revokeObjectURL ??= () => {}

function Prompt(props: React.ComponentProps<typeof PromptInput>) {
  return (
    <PromptInput {...props}>
      <PromptInputTextarea aria-label="Message" />
      <PromptInputSubmit />
    </PromptInput>
  )
}

describe("PromptInput", () => {
  it("sends on Enter, keeps Shift+Enter as a new line and clears afterwards", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Prompt onSubmit={onSubmit} />)
    const textarea = screen.getByRole("textbox", { name: "Message" })
    const send = screen.getByRole("button", { name: "Send message" })
    expect(send).toBeDisabled()

    await user.type(textarea, "Hello{Shift>}{Enter}{/Shift}there")
    expect(onSubmit).not.toHaveBeenCalled()
    expect(textarea).toHaveValue("Hello\nthere")
    expect(send).toBeEnabled()

    await user.keyboard("{Enter}")
    expect(onSubmit).toHaveBeenCalledWith({ text: "Hello\nthere", files: [] }, expect.anything())
    expect(textarea).toHaveValue("")
  })

  it("turns the submit button into a stop button while streaming", async () => {
    const user = userEvent.setup()
    const onStop = vi.fn()
    const onSubmit = vi.fn()
    render(<Prompt onStop={onStop} onSubmit={onSubmit} status="streaming" />)
    await user.click(screen.getByRole("button", { name: "Stop generating" }))
    expect(onStop).toHaveBeenCalledTimes(1)
    expect(onSubmit).not.toHaveBeenCalled()
  })
})

describe("QuestionPrompt", () => {
  function Question(props: React.ComponentProps<typeof QuestionPrompt>) {
    return (
      <QuestionPrompt {...props}>
        <QuestionPromptTitle>Which database?</QuestionPromptTitle>
        <QuestionPromptOptions>
          <QuestionPromptOption label="PostgreSQL" value="postgres" />
          <QuestionPromptOption label="MongoDB" value="mongodb" />
          <QuestionPromptOther />
        </QuestionPromptOptions>
        <QuestionPromptFooter>
          <QuestionPromptSkip />
          <QuestionPromptSubmit />
        </QuestionPromptFooter>
      </QuestionPrompt>
    )
  }

  it("submits the chosen option and then locks", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Question onSubmit={onSubmit} />)
    const submit = screen.getByRole("button", { name: "Submit" })
    expect(submit).toBeDisabled()
    await user.click(screen.getByRole("radio", { name: "MongoDB" }))
    await user.click(submit)
    expect(onSubmit).toHaveBeenCalledWith({ values: ["mongodb"], other: undefined })
    const summary = screen.getByRole("button", { name: /Which database\? · MongoDB/ })
    expect(summary).toHaveAttribute("aria-expanded", "false")
    await user.click(summary)
    expect(summary).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("radio", { name: "PostgreSQL" })).toHaveAttribute(
      "aria-disabled",
      "true"
    )
    expect(screen.getByRole("radio", { name: "MongoDB" })).toBeChecked()
  })

  it("selects Other when the reader types an answer", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Question onSubmit={onSubmit} />)
    await user.type(screen.getByRole("textbox", { name: "Other answer" }), "SQLite{Enter}")
    expect(onSubmit).toHaveBeenCalledWith({ values: [], other: "SQLite" })
  })

  it("picks an option with a number key", async () => {
    const user = userEvent.setup()
    render(<Question />)
    await user.click(screen.getByRole("radio", { name: "PostgreSQL" }))
    await user.keyboard("2")
    expect(screen.getByRole("radio", { name: "MongoDB" })).toBeChecked()
  })
})

describe("Reasoning", () => {
  it("shows Thinking while streaming and the duration afterwards", () => {
    const { rerender } = render(
      <Reasoning isStreaming>
        <ReasoningTrigger />
        <ReasoningContent>Checking the schema</ReasoningContent>
      </Reasoning>
    )
    expect(screen.getByRole("button")).toHaveTextContent("Thinking...")
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true")
    rerender(
      <Reasoning duration={3} isStreaming={false}>
        <ReasoningTrigger />
        <ReasoningContent>Checking the schema</ReasoningContent>
      </Reasoning>
    )
    expect(screen.getByRole("button")).toHaveTextContent("Thought for 3 seconds")
  })
})

describe("ModelSelector", () => {
  it("picks a grouped option from the menu", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <ModelSelector
        defaultValue="gpt-5"
        onValueChange={onValueChange}
        options={[
          { label: "OpenAI", options: [{ value: "gpt-5", label: "GPT-5" }] },
          { label: "Anthropic", options: [{ value: "claude-sonnet", label: "Claude Sonnet" }] },
        ]}
      />
    )
    await user.click(screen.getByRole("button", { name: "Model: GPT-5" }))
    await user.click(await screen.findByRole("menuitemradio", { name: "Claude Sonnet" }))
    expect(onValueChange).toHaveBeenCalledWith("claude-sonnet")
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Model: Claude Sonnet" })).toBeInTheDocument()
    )
  })
})

describe("Trace", () => {
  it("never fades text, which would drop it below 4.5:1 contrast", () => {
    const { container } = render(
      <Trace>
        <TraceStep icon={<svg />} status="running" title="Running" />
        <TraceStep status="pending" title="Waiting" />
      </Trace>
    )
    for (const title of container.querySelectorAll("[data-slot=trace-title]"))
      expect(title.className).not.toMatch(/opacity|animate/)
    expect(container.querySelector("[data-slot=trace-icon]")).toHaveClass("animate-pulse")
  })

  it("expands a step with details and announces each status", async () => {
    const user = userEvent.setup()
    render(
      <Trace>
        <TraceStep title="Ran pnpm --version">
          <TraceOutput>10.18.0</TraceOutput>
        </TraceStep>
        <TraceStep status="error" title="Ran pnpm install" />
      </Trace>
    )
    const step = screen.getByRole("button", { name: /Ran pnpm --version/ })
    expect(step).toHaveAttribute("aria-expanded", "false")
    await user.click(step)
    expect(step).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("10.18.0")).toBeVisible()
    expect(screen.getByText("Ran pnpm install").closest("li")).toHaveTextContent("Failed")
  })
})

describe("Tool approval", () => {
  function Approval({
    state,
    approved,
    ...props
  }: {
    state: ToolState
    approved?: boolean
    onApprove?: () => unknown
    onDeny?: () => unknown
  }) {
    return (
      <Tool>
        <ToolHeader approved={approved} name="send_email" state={state} />
        <ToolApproval onApprove={() => {}} onDeny={() => {}} state={state} {...props} />
      </Tool>
    )
  }

  it("shows the buttons only while approval is requested", () => {
    const { rerender } = render(<Approval state="input-available" />)
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull()
    rerender(<Approval state="approval-requested" />)
    expect(screen.getByRole("group", { name: "Allow this tool to run?" })).toBeInTheDocument()
    rerender(<Approval approved state="approval-responded" />)
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull()
  })

  it("reports the answer once and moves focus to the header", async () => {
    const user = userEvent.setup()
    let finish = () => {}
    const onApprove = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    const onDeny = vi.fn()
    render(<Approval onApprove={onApprove} onDeny={onDeny} state="approval-requested" />)
    await user.click(screen.getByRole("button", { name: "Approve" }))
    expect(screen.getByRole("button", { name: /send_email/ })).toHaveFocus()
    expect(screen.getByRole("button", { name: "Deny" })).toBeDisabled()
    await user.click(screen.getByRole("button", { name: "Deny" }))
    expect(onApprove).toHaveBeenCalledTimes(1)
    expect(onDeny).not.toHaveBeenCalled()
    finish()
    await waitFor(() => expect(screen.getByRole("button", { name: "Deny" })).toBeEnabled())
  })

  it.each([
    [true, "Approved"],
    [false, "Denied"],
    [undefined, "Answered"],
  ])("labels an answered call with approved=%s as %s", (approved, label) => {
    render(<Approval approved={approved} state="approval-responded" />)
    expect(screen.getByRole("button")).toHaveTextContent(label)
  })
})

describe("Markdown", () => {
  it("renders headings, lists, tasks, tables, code and entities", () => {
    const { container } = render(
      <Markdown>
        {
          '# Title\n\nA &amp; **b**\n\n3. three\n4. four\n\n- [x] done\n- [ ] todo\n\n| a | b |\n| --- | ---: |\n| 1 | 2 |\n\n```ts\nconst a = "&amp;"\n```'
        }
      </Markdown>
    )
    expect(screen.getByRole("heading", { level: 3, name: "Title" })).toBeInTheDocument()
    expect(screen.getByText("b", { selector: "strong" }).parentElement).toHaveTextContent("A & b")
    expect(container.querySelector("ol")).toHaveAttribute("start", "3")
    expect(screen.getByRole("checkbox", { name: "Done" })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: "Not done" })).not.toBeChecked()
    expect(screen.getByRole("columnheader", { name: "b" })).toHaveClass("text-end")
    expect(container.querySelector("[data-slot=code-block]")).toHaveTextContent('const a = "&amp;"')
  })

  it("shows HTML as text and drops unsafe links", () => {
    const { container } = render(
      <Markdown>
        {
          "<img src=x onerror=alert(1)>\n\n[a](javascript:alert(1)) [b](JaVa&#10;script:alert(1)) [c](data:text/html,x) [d](/docs) [e](https://example.com)"
        }
      </Markdown>
    )
    expect(container.querySelector("img")).toBeNull()
    expect(container).toHaveTextContent("<img src=x onerror=alert(1)>")
    const links = [...container.querySelectorAll("a")]
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["/docs", "https://example.com"])
    expect(links[1]).toHaveAttribute("rel", "noopener noreferrer")
  })

  it("loads images only through renderImage", () => {
    const source = "![Chart](https://example.com/c.png)"
    const { container, rerender } = render(<Markdown>{source}</Markdown>)
    expect(container.querySelector("img")).toBeNull()
    expect(screen.getByRole("link", { name: /Chart/ })).toHaveAttribute(
      "href",
      "https://example.com/c.png"
    )
    rerender(
      <Markdown renderImage={({ src, alt }) => <img alt={alt} src={src} />}>{source}</Markdown>
    )
    expect(screen.getByRole("img", { name: "Chart" })).toBeInTheDocument()
  })

  it.each([
    ["Some **bold te", "Some bold te"],
    ["Run `pnpm te", "Run pnpm te"],
    ["See [the docs](https://exam", "See the docs"],
    ["Intro\n\n| Step | Tim", "Intro"],
    ["Intro\n\n| Step | Time |\n| --", "Intro"],
    ["Look ![chart](https://exa", "Look chart"],
  ])("hides half-written syntax while streaming: %j", (source, text) => {
    const { container } = render(<Markdown isStreaming>{source}</Markdown>)
    expect(container.textContent).toBe(text)
  })

  it("keeps finished blocks and updates links defined later", () => {
    const renderCode = vi.fn((code: string) => code)
    const first = "```js\none\n```\n\n"
    const { rerender } = render(
      <Markdown isStreaming renderCode={renderCode}>
        {first + "See [docs][1]"}
      </Markdown>
    )
    const calls = renderCode.mock.calls.length
    rerender(
      <Markdown isStreaming renderCode={renderCode}>
        {first + "See [docs][1] for more"}
      </Markdown>
    )
    expect(renderCode).toHaveBeenCalledTimes(calls)
    rerender(
      <Markdown renderCode={renderCode}>
        {first + "See [docs][1] for more\n\n[1]: https://example.com"}
      </Markdown>
    )
    expect(screen.getByRole("link", { name: /docs/ })).toHaveAttribute(
      "href",
      "https://example.com"
    )
  })
})

describe("AiChatBlock", () => {
  function transportOf(...turns: UIMessageChunk[][]) {
    const requests: AiChatMessage[][] = []
    const transport: ChatTransport<AiChatMessage> = {
      async sendMessages({ messages }) {
        requests.push(structuredClone(messages))
        const chunks = turns[requests.length - 1] ?? []
        return new ReadableStream<UIMessageChunk>({
          start(controller) {
            for (const chunk of [
              { type: "start" },
              { type: "start-step" },
              ...chunks,
              { type: "finish-step" },
              { type: "finish" },
            ] as UIMessageChunk[])
              controller.enqueue(chunk)
            controller.close()
          },
        })
      },
      reconnectToStream: async () => null,
    }
    return { transport, requests }
  }

  it("sends attachments as data URLs", async () => {
    const user = userEvent.setup()
    const { transport, requests } = transportOf()
    const { container } = render(<AiChatBlock transport={transport} />)
    const file = new File(["hello"], "note.txt", { type: "text/plain" })
    await user.upload(container.querySelector<HTMLInputElement>("input[type=file]")!, file)
    await user.type(screen.getByRole("textbox"), "Read this{Enter}")
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(requests[0][0].parts).toContainEqual({
      type: "file",
      filename: "note.txt",
      mediaType: "text/plain",
      url: `data:text/plain;base64,${btoa("hello")}`,
    })
  })

  it.each([
    ["Approve", true],
    ["Deny", false],
  ])("%s on a trace tool sends the answer and continues", async (name, approved) => {
    const user = userEvent.setup()
    const { transport, requests } = transportOf(
      [
        {
          type: "tool-input-available",
          toolCallId: "1",
          toolName: "run_command",
          input: { command: "rm -r dist" },
        },
        { type: "tool-approval-request", toolCallId: "1", approvalId: "a1" },
      ],
      approved
        ? [{ type: "tool-output-available", toolCallId: "1", output: { stdout: "" } }]
        : [{ type: "tool-output-denied", toolCallId: "1" }]
    )
    render(<AiChatBlock transport={transport} />)
    await user.type(screen.getByRole("textbox"), "Clean up{Enter}")
    await user.click(await screen.findByRole("button", { name }))
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(requests[1][1].parts.at(-1)).toMatchObject({
      state: "approval-responded",
      approval: { id: "a1", approved },
    })
    await waitFor(() =>
      expect(screen.getByText("Ran rm -r dist").closest("li")).toHaveTextContent(
        approved ? "Done" : "Failed"
      )
    )
    expect(requests).toHaveLength(2)
  })
})
