import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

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
import { Trace, TraceOutput, TraceStep } from "@/components/ui/trace"

// jsdom has no PointerEvent, which Base UI Radio uses to forward clicks.
if (typeof window !== "undefined" && !("PointerEvent" in window)) {
  class PointerEventPolyfill extends MouseEvent {}
  Object.assign(window, { PointerEvent: PointerEventPolyfill })
}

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
