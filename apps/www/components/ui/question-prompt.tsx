/*! @license MIT | baseui-cn/question-prompt | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const OTHER_VALUE = "__other__"

export interface QuestionPromptAnswer {
  /** Selected option values, without the free-text answer. */
  values: string[]
  /** Free-text answer, when the reader chose "Other". */
  other?: string
}

interface QuestionPromptContextValue {
  multiple: boolean
  value: string[]
  setValue: (value: string[]) => void
  other: string
  setOther: (value: string) => void
  disabled: boolean
  submitted: boolean
  canSubmit: boolean
  submit: () => void
  skip: (() => void) | undefined
  titleId: string
  descriptionId: string
}

const QuestionPromptContext = React.createContext<QuestionPromptContextValue | null>(null)

export function useQuestionPrompt(): QuestionPromptContextValue {
  const context = React.useContext(QuestionPromptContext)
  if (!context) throw new Error("useQuestionPrompt must be used inside <QuestionPrompt>.")
  return context
}

export interface QuestionPromptProps extends Omit<
  React.ComponentProps<"div">,
  "onSubmit" | "defaultValue"
> {
  /** Allow more than one option. Uses checkboxes instead of radios. */
  multiple?: boolean
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  onSubmit?: (answer: QuestionPromptAnswer) => void
  /** Shows a Skip button in the footer when provided. */
  onSkip?: () => void
  disabled?: boolean
  /** Lock the prompt after an answer, for example when replaying a conversation. */
  submitted?: boolean
  /**
   * After an answer, collapse into a one-line summary that expands to show the
   * question again. Defaults to true.
   */
  collapseOnSubmit?: boolean
  /** Summary text for a skipped question. */
  skippedLabel?: string
}

export function QuestionPrompt({
  className,
  multiple = false,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  onSubmit,
  onSkip,
  disabled = false,
  submitted: submittedProp,
  collapseOnSubmit = true,
  skippedLabel = "Skipped",
  onKeyDown,
  children,
  ...props
}: QuestionPromptProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const value = valueProp ?? uncontrolled
  const [other, setOther] = React.useState("")
  const [submittedState, setSubmitted] = React.useState(false)
  const submitted = submittedProp ?? submittedState
  const titleId = React.useId()
  const descriptionId = React.useId()
  const summaryId = React.useId()
  const [skipped, setSkipped] = React.useState(false)
  const [expanded, setExpanded] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [summary, setSummary] = React.useState({ title: "", answer: "" })

  const setValue = React.useCallback(
    (next: string[]) => {
      if (valueProp === undefined) setUncontrolled(next)
      onValueChange?.(next)
    },
    [valueProp, onValueChange]
  )

  const otherSelected = value.includes(OTHER_VALUE)
  const answered = value.some((item) => item !== OTHER_VALUE) || otherSelected
  const canSubmit = !disabled && !submitted && answered && (!otherSelected || other.trim() !== "")

  const submit = () => {
    if (!canSubmit) return
    setSubmitted(true)
    onSubmit?.({
      values: value.filter((item) => item !== OTHER_VALUE),
      other: otherSelected ? other.trim() : undefined,
    })
  }

  const collapsed = submitted && collapseOnSubmit

  // Read the title and the chosen labels from the rendered prompt for the summary row.
  React.useLayoutEffect(() => {
    if (!collapsed) return
    const root = rootRef.current
    if (!root) return
    const text = (id: string | null) =>
      (id ? root.ownerDocument.getElementById(id)?.textContent : "")?.trim() ?? ""
    const chosen = Array.from(
      root.querySelectorAll<HTMLElement>("[data-slot=question-prompt-option-control][data-checked]")
    )
      .map((control) =>
        control.hasAttribute("data-other")
          ? other.trim()
          : text(control.getAttribute("aria-labelledby"))
      )
      .filter(Boolean)
    setSummary({
      title: text(titleId),
      answer: skipped || chosen.length === 0 ? skippedLabel : chosen.join(", "),
    })
  }, [collapsed, value, other, skipped, skippedLabel, titleId])

  const skip = onSkip
    ? () => {
        setSubmitted(true)
        setSkipped(true)
        onSkip()
      }
    : undefined

  return (
    <QuestionPromptContext.Provider
      value={{
        multiple,
        value,
        setValue,
        other,
        setOther,
        disabled: disabled || submitted,
        submitted,
        canSubmit,
        submit,
        skip,
        titleId,
        descriptionId,
      }}
    >
      <div
        aria-describedby={collapsed ? undefined : descriptionId}
        aria-labelledby={collapsed ? summaryId : titleId}
        className={cn(
          "flex w-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground data-[collapsible]:gap-0 data-[collapsible]:p-0",
          className
        )}
        data-collapsible={collapsed ? "" : undefined}
        data-bcn="question-prompt"
        data-slot="question-prompt"
        data-submitted={submitted ? "" : undefined}
        ref={rootRef}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          const target = event.target as HTMLElement
          if (event.defaultPrevented || target.closest("input:not([type=hidden]), textarea")) return
          if (event.altKey || event.ctrlKey || event.metaKey || !/^[1-9]$/.test(event.key)) return
          const controls = event.currentTarget.querySelectorAll<HTMLElement>(
            "[data-slot=question-prompt-option-control]"
          )
          const control = controls[Number(event.key) - 1]
          if (!control) return
          event.preventDefault()
          control.click()
          control.focus()
        }}
        role="group"
        {...props}
      >
        {collapsed ? (
          <CollapsiblePrimitive.Root onOpenChange={setExpanded} open={expanded}>
            <CollapsiblePrimitive.Trigger
              className="group/question-summary flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-2xl px-4 py-2.5 text-start text-sm/5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [@media(hover:hover)]:hover:bg-muted/50"
              data-bcn="question-prompt"
              data-slot="question-prompt-summary"
              id={summaryId}
            >
              <CheckIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">
                <span className="font-medium">{summary.title}</span>
                {summary.answer ? (
                  <span className="text-muted-foreground"> · {summary.answer}</span>
                ) : null}
              </span>
              <ChevronDownIcon
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-160 group-data-[panel-open]/question-summary:rotate-180 motion-reduce:transition-none"
              />
            </CollapsiblePrimitive.Trigger>
            <CollapsiblePrimitive.Panel
              className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-160 ease-[cubic-bezier(0.2,0,0,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
              data-bcn="question-prompt"
              data-slot="question-prompt-details"
              keepMounted
            >
              <div className="flex flex-col gap-4 px-4 pt-1 pb-4 [&>[data-slot=question-prompt-footer]]:hidden [&>[data-slot=question-prompt-header]>[data-slot=question-prompt-title]]:sr-only">
                {children}
              </div>
            </CollapsiblePrimitive.Panel>
          </CollapsiblePrimitive.Root>
        ) : (
          children
        )}
      </div>
    </QuestionPromptContext.Provider>
  )
}

export function QuestionPromptHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-1", className)}
      data-bcn="question-prompt"
      data-slot="question-prompt-header"
      {...props}
    />
  )
}

export function QuestionPromptTitle({ className, ...props }: React.ComponentProps<"p">) {
  const { titleId } = useQuestionPrompt()
  return (
    <p
      className={cn("text-sm/5 font-semibold text-foreground", className)}
      data-bcn="question-prompt"
      data-slot="question-prompt-title"
      id={titleId}
      {...props}
    />
  )
}

export function QuestionPromptDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { descriptionId } = useQuestionPrompt()
  return (
    <p
      className={cn("text-sm/5 text-muted-foreground", className)}
      data-bcn="question-prompt"
      data-slot="question-prompt-description"
      id={descriptionId}
      {...props}
    />
  )
}

export function QuestionPromptOptions({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue" | "onChange">) {
  const { multiple, value, setValue, disabled, titleId } = useQuestionPrompt()
  const classes = cn("flex w-full flex-col gap-2", className)
  if (multiple) {
    return (
      <CheckboxGroupPrimitive
        aria-labelledby={titleId}
        className={classes}
        data-bcn="question-prompt"
        data-slot="question-prompt-options"
        disabled={disabled}
        onValueChange={(next) => setValue(next)}
        value={value}
        {...props}
      >
        {children}
      </CheckboxGroupPrimitive>
    )
  }
  return (
    <RadioGroupPrimitive
      aria-labelledby={titleId}
      className={classes}
      data-bcn="question-prompt"
      data-slot="question-prompt-options"
      disabled={disabled}
      onValueChange={(next) => setValue(next == null ? [] : [String(next)])}
      value={value[0] ?? null}
      {...props}
    >
      {children}
    </RadioGroupPrimitive>
  )
}

const optionClassName =
  "group/question-option relative flex w-full cursor-pointer items-start gap-3 rounded-xl border border-border bg-background px-3 py-2.5 text-start transition-[background-color,border-color] duration-100 motion-reduce:transition-none [@media(hover:hover)]:hover:bg-muted/60 has-[[data-slot=question-prompt-option-control][data-checked]]:border-primary has-[[data-slot=question-prompt-option-control][data-checked]]:bg-primary/5 has-[[data-slot=question-prompt-option-control]:focus-visible]:outline-2 has-[[data-slot=question-prompt-option-control]:focus-visible]:outline-offset-2 has-[[data-slot=question-prompt-option-control]:focus-visible]:outline-ring has-[[data-disabled]]:cursor-default has-[[data-disabled]]:[@media(hover:hover)]:hover:bg-background"

function OptionControl({
  value,
  labelId,
  descriptionId,
}: {
  value: string
  labelId: string
  descriptionId?: string
}) {
  const { multiple } = useQuestionPrompt()
  const shared = {
    "aria-describedby": descriptionId,
    "aria-labelledby": labelId,
    "data-bcn": "question-prompt",
    "data-slot": "question-prompt-option-control",
    "data-other": value === OTHER_VALUE ? "" : undefined,
    value,
  }
  if (multiple) {
    return (
      <CheckboxPrimitive.Root
        {...shared}
        className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input bg-background text-primary-foreground outline-none data-[checked]:border-primary data-[checked]:bg-primary data-[disabled]:opacity-60"
      >
        <CheckboxPrimitive.Indicator className="flex data-[unchecked]:hidden">
          <CheckIcon className="size-3" strokeWidth={3} />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
    )
  }
  return (
    <RadioPrimitive.Root
      {...shared}
      className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-background outline-none data-[checked]:border-primary data-[disabled]:opacity-60"
    >
      <RadioPrimitive.Indicator className="block size-2 rounded-full bg-primary data-[unchecked]:hidden" />
    </RadioPrimitive.Root>
  )
}

export interface QuestionPromptOptionProps extends Omit<React.ComponentProps<"label">, "children"> {
  value: string
  label: React.ReactNode
  description?: React.ReactNode
  /** Number shown as a keyboard hint. Press 1-9 to pick an option. */
  shortcut?: number
}

export function QuestionPromptOption({
  className,
  value,
  label,
  description,
  shortcut,
  ...props
}: QuestionPromptOptionProps) {
  const labelId = React.useId()
  const descriptionId = React.useId()
  return (
    <label
      className={cn(optionClassName, className)}
      data-bcn="question-prompt"
      data-slot="question-prompt-option"
      {...props}
    >
      <OptionControl
        descriptionId={description ? descriptionId : undefined}
        labelId={labelId}
        value={value}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm/5 font-medium" id={labelId}>
          {label}
        </span>
        {description ? (
          <span className="text-xs/4.5 text-muted-foreground" id={descriptionId}>
            {description}
          </span>
        ) : null}
      </span>
      {shortcut ? (
        <kbd
          aria-hidden
          className="hidden h-5 min-w-5 items-center justify-center rounded-md border border-border px-1 font-sans text-[0.6875rem] text-muted-foreground pointer-fine:inline-flex"
        >
          {shortcut}
        </kbd>
      ) : null}
    </label>
  )
}

export interface QuestionPromptOtherProps extends Omit<React.ComponentProps<"div">, "children"> {
  label?: React.ReactNode
  placeholder?: string
}

/** A free-text option. Typing selects it. */
export function QuestionPromptOther({
  className,
  label = "Other",
  placeholder = "Type your own answer",
  ...props
}: QuestionPromptOtherProps) {
  const { multiple, value, setValue, other, setOther, disabled, submit } = useQuestionPrompt()
  const labelId = React.useId()
  const selected = value.includes(OTHER_VALUE)

  const select = () => {
    if (selected) return
    setValue(multiple ? [...value, OTHER_VALUE] : [OTHER_VALUE])
  }

  return (
    <div
      className={cn(optionClassName, "cursor-default", className)}
      data-bcn="question-prompt"
      data-slot="question-prompt-option"
      {...props}
    >
      <OptionControl labelId={labelId} value={OTHER_VALUE} />
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="text-sm/5 font-medium" id={labelId}>
          {label}
        </span>
        <Input
          aria-label={typeof label === "string" ? `${label} answer` : "Other answer"}
          disabled={disabled}
          onChange={(event) => {
            setOther(event.currentTarget.value)
            if (event.currentTarget.value) select()
          }}
          onFocus={select}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              submit()
            }
          }}
          placeholder={placeholder}
          size="sm"
          value={other}
        />
      </span>
    </div>
  )
}

export function QuestionPromptFooter({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { submitted } = useQuestionPrompt()
  return (
    <div
      className={cn("flex items-center justify-end gap-2", className)}
      data-bcn="question-prompt"
      data-slot="question-prompt-footer"
      {...props}
    >
      {submitted ? (
        <span
          className="me-auto inline-flex items-center gap-1.5 text-sm/5 text-muted-foreground"
          role="status"
        >
          <CheckIcon aria-hidden className="size-4" />
          Answer sent
        </span>
      ) : (
        children
      )}
    </div>
  )
}

export function QuestionPromptSubmit({ children = "Submit", onClick, ...props }: ButtonProps) {
  const { canSubmit, submit } = useQuestionPrompt()
  return (
    <Button
      data-bcn="question-prompt"
      data-slot="question-prompt-submit"
      disabled={!canSubmit}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) submit()
      }}
      size="sm"
      {...props}
    >
      {children}
    </Button>
  )
}

export function QuestionPromptSkip({ children = "Skip", onClick, ...props }: ButtonProps) {
  const { skip, disabled } = useQuestionPrompt()
  if (!skip) return null
  return (
    <Button
      data-bcn="question-prompt"
      data-slot="question-prompt-skip"
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) skip()
      }}
      size="sm"
      variant="ghost"
      {...props}
    >
      {children}
    </Button>
  )
}
