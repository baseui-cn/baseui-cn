/*! @license MIT | baseui-cn/prompt-input | https://baseui-cn.com */
"use client"

import * as React from "react"
import { ArrowUpIcon, FileTextIcon, PlusIcon, SquareIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/** Matches the `status` returned by the AI SDK's `useChat`. */
export type PromptInputStatus = "ready" | "submitted" | "streaming" | "error"

export interface PromptInputAttachment {
  id: string
  file: File
  /** Object URL for previews. Revoked when the attachment is removed. Servers cannot read it. */
  url: string
}

export interface PromptInputMessage {
  text: string
  files: File[]
}

/**
 * Reads an attached file as a `data:` URL, which can be sent to a server. The `url`
 * of a `PromptInputAttachment` is a `blob:` URL that only works in this browser tab.
 */
export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export type PromptInputErrorCode = "max-files" | "max-file-size" | "accept"

interface PromptInputContextValue {
  value: string
  setValue: (value: string) => void
  status: PromptInputStatus
  disabled: boolean
  attachments: PromptInputAttachment[]
  addFiles: (files: FileList | File[]) => void
  removeAttachment: (id: string) => void
  openFileDialog: () => void
  submit: () => void
  stop: (() => void) | undefined
  canSubmit: boolean
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
}

const PromptInputContext = React.createContext<PromptInputContextValue | null>(null)

export function usePromptInput(): PromptInputContextValue {
  const context = React.useContext(PromptInputContext)
  if (!context) throw new Error("usePromptInput must be used inside <PromptInput>.")
  return context
}

export interface PromptInputProps extends Omit<
  React.ComponentProps<"form">,
  "onSubmit" | "defaultValue" | "onError"
> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called with the text and attached files. The input clears afterwards. */
  onSubmit?: (message: PromptInputMessage, event: React.FormEvent<HTMLFormElement>) => void
  /** Called when the submit button is pressed while a response is streaming. */
  onStop?: () => void
  status?: PromptInputStatus
  disabled?: boolean
  /** File types for attachments, as in `<input accept>`. */
  accept?: string
  multiple?: boolean
  maxFiles?: number
  /** Maximum size of each file in bytes. */
  maxFileSize?: number
  onError?: (error: { code: PromptInputErrorCode; message: string; file?: File }) => void
}

let attachmentCounter = 0

export function PromptInput({
  className,
  children,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onStop,
  status = "ready",
  disabled = false,
  accept,
  multiple = true,
  maxFiles,
  maxFileSize,
  onError,
  ...props
}: PromptInputProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
  const value = valueProp ?? uncontrolledValue
  const [attachments, setAttachments] = React.useState<PromptInputAttachment[]>([])
  // Event handlers and the unmount cleanup read the latest list through this ref.
  const attachmentsRef = React.useRef(attachments)
  React.useEffect(() => {
    attachmentsRef.current = attachments
  }, [attachments])
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const formRef = React.useRef<HTMLFormElement>(null)

  React.useEffect(
    () => () => attachmentsRef.current.forEach((attachment) => URL.revokeObjectURL(attachment.url)),
    []
  )

  const setValue = React.useCallback(
    (next: string) => {
      if (valueProp === undefined) setUncontrolledValue(next)
      onValueChange?.(next)
    },
    [valueProp, onValueChange]
  )

  const matchesAccept = React.useCallback(
    (file: File) => {
      if (!accept) return true
      return accept.split(",").some((rule) => {
        const pattern = rule.trim().toLowerCase()
        if (!pattern) return false
        if (pattern.startsWith(".")) return file.name.toLowerCase().endsWith(pattern)
        if (pattern.endsWith("/*")) return file.type.startsWith(pattern.slice(0, -1))
        return file.type === pattern
      })
    },
    [accept]
  )

  const addFiles = React.useCallback(
    (incoming: FileList | File[]) => {
      const files = Array.from(incoming)
      const next: PromptInputAttachment[] = []
      let count = multiple ? attachmentsRef.current.length : 0
      for (const file of files) {
        if (!matchesAccept(file)) {
          onError?.({ code: "accept", message: `${file.name} is not a supported file type.`, file })
          continue
        }
        if (maxFileSize !== undefined && file.size > maxFileSize) {
          onError?.({ code: "max-file-size", message: `${file.name} is too large.`, file })
          continue
        }
        if (maxFiles !== undefined && count >= maxFiles) {
          onError?.({ code: "max-files", message: `You can attach up to ${maxFiles} files.`, file })
          break
        }
        next.push({ id: `attachment-${++attachmentCounter}`, file, url: URL.createObjectURL(file) })
        count++
        if (!multiple) break
      }
      if (!next.length) return
      setAttachments((current) => {
        if (multiple) return [...current, ...next]
        current.forEach((attachment) => URL.revokeObjectURL(attachment.url))
        return next.slice(0, 1)
      })
    },
    [matchesAccept, maxFileSize, maxFiles, multiple, onError]
  )

  const removeAttachment = React.useCallback((id: string) => {
    setAttachments((current) => {
      const removed = current.find((attachment) => attachment.id === id)
      if (removed) URL.revokeObjectURL(removed.url)
      return current.filter((attachment) => attachment.id !== id)
    })
    textareaRef.current?.focus()
  }, [])

  const busy = status === "submitted" || status === "streaming"
  const canSubmit = !disabled && !busy && (value.trim().length > 0 || attachments.length > 0)

  const submit = React.useCallback(() => formRef.current?.requestSubmit(), [])

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return
    onSubmit?.({ text: value, files: attachments.map((attachment) => attachment.file) }, event)
    setValue("")
    setAttachments([])
  }

  const contextValue: PromptInputContextValue = {
    value,
    setValue,
    status,
    disabled,
    attachments,
    addFiles,
    removeAttachment,
    openFileDialog: () => fileInputRef.current?.click(),
    submit,
    stop: onStop,
    canSubmit,
    textareaRef,
  }

  return (
    <PromptInputContext.Provider value={contextValue}>
      <form
        className={cn(
          "relative flex w-full flex-col gap-2 rounded-2xl border border-input bg-background p-2 text-foreground shadow-xs transition-[border-color,box-shadow] duration-100 motion-reduce:transition-none has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-3 has-[textarea:focus-visible]:ring-ring/20 data-[dragging]:border-primary data-[dragging]:bg-primary/5 data-[disabled]:bg-muted data-[disabled]:text-muted-foreground",
          className
        )}
        data-disabled={disabled ? "" : undefined}
        data-bcn="prompt-input"
        data-slot="prompt-input"
        data-status={status}
        noValidate
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
          event.currentTarget.removeAttribute("data-dragging")
        }}
        onDragOver={(event) => {
          if (disabled || !event.dataTransfer.types.includes("Files")) return
          event.preventDefault()
          event.currentTarget.setAttribute("data-dragging", "")
        }}
        onDrop={(event) => {
          event.currentTarget.removeAttribute("data-dragging")
          if (disabled || !event.dataTransfer.files.length) return
          event.preventDefault()
          addFiles(event.dataTransfer.files)
        }}
        onMouseDown={(event) => {
          const target = event.target as HTMLElement
          if (
            target.closest("button, a, input, textarea, [role=button], [role=menu], [role=listbox]")
          )
            return
          if (event.currentTarget.contains(target)) {
            event.preventDefault()
            textareaRef.current?.focus()
          }
        }}
        onSubmit={handleSubmit}
        ref={formRef}
        {...props}
      >
        <input
          accept={accept}
          aria-hidden
          className="hidden"
          disabled={disabled}
          multiple={multiple}
          onChange={(event) => {
            if (event.currentTarget.files) addFiles(event.currentTarget.files)
            event.currentTarget.value = ""
          }}
          ref={fileInputRef}
          tabIndex={-1}
          type="file"
        />
        {children}
      </form>
    </PromptInputContext.Provider>
  )
}

export interface PromptInputTextareaProps extends React.ComponentProps<"textarea"> {
  /** Submit on Enter. Shift+Enter always inserts a new line. Defaults to true. */
  submitOnEnter?: boolean
}

export function PromptInputTextarea({
  className,
  onChange,
  onKeyDown,
  onPaste,
  submitOnEnter = true,
  placeholder = "Send a message...",
  rows = 1,
  "aria-label": ariaLabel,
  ...props
}: PromptInputTextareaProps) {
  const { value, setValue, disabled, submit, addFiles, textareaRef } = usePromptInput()
  return (
    <textarea
      aria-label={ariaLabel ?? (typeof placeholder === "string" ? placeholder : "Message")}
      className={cn(
        "field-sizing-content block max-h-48 min-h-12 w-full resize-none overflow-y-auto border-0 bg-transparent px-2 pt-1.5 text-base/6 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm/6",
        className
      )}
      data-bcn="prompt-input"
      data-slot="prompt-input-textarea"
      disabled={disabled}
      name="message"
      onChange={(event) => {
        onChange?.(event)
        setValue(event.currentTarget.value)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || !submitOnEnter) return
        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
          event.preventDefault()
          submit()
        }
      }}
      onPaste={(event) => {
        onPaste?.(event)
        const files = Array.from(event.clipboardData.files)
        if (files.length && !event.defaultPrevented) {
          event.preventDefault()
          addFiles(files)
        }
      }}
      placeholder={placeholder}
      ref={textareaRef}
      rows={rows}
      value={value}
      {...props}
    />
  )
}

export function PromptInputHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-wrap items-center gap-1.5 px-0.5", className)}
      data-bcn="prompt-input"
      data-slot="prompt-input-header"
      {...props}
    />
  )
}

export function PromptInputFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex items-center justify-between gap-2", className)}
      data-bcn="prompt-input"
      data-slot="prompt-input-footer"
      {...props}
    />
  )
}

export function PromptInputTools({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex min-w-0 items-center gap-1.5", className)}
      data-bcn="prompt-input"
      data-slot="prompt-input-tools"
      {...props}
    />
  )
}

/** A compact button for the prompt toolbar, such as a model or mode picker trigger. */
export function PromptInputButton({
  className,
  size = "sm",
  variant = "outline",
  disabled: disabledProp,
  ...props
}: ButtonProps) {
  const { disabled } = usePromptInput()
  return (
    <Button
      className={cn(
        "rounded-lg data-[size=icon-sm]:rounded-full [&_[data-slot=prompt-input-button-label]]:text-muted-foreground",
        className
      )}
      data-size={size}
      data-bcn="prompt-input"
      data-slot="prompt-input-button"
      disabled={disabled || disabledProp}
      size={size}
      variant={variant}
      {...props}
    />
  )
}

/** Muted prefix inside a toolbar button, for example "Effort" in "Effort: Medium". */
export function PromptInputButtonLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn("text-muted-foreground", className)}
      data-bcn="prompt-input"
      data-slot="prompt-input-button-label"
      {...props}
    />
  )
}

export function PromptInputAttachButton({
  children,
  "aria-label": ariaLabel = "Add files",
  ...props
}: ButtonProps) {
  const { openFileDialog } = usePromptInput()
  return (
    <Tooltip data-bcn="prompt-input">
      <TooltipTrigger
        render={
          <PromptInputButton
            aria-label={ariaLabel}
            onClick={openFileDialog}
            size="icon-sm"
            {...props}
          />
        }
      >
        {children ?? <PlusIcon />}
      </TooltipTrigger>
      <TooltipContent>{ariaLabel}</TooltipContent>
    </Tooltip>
  )
}

export interface PromptInputSubmitProps extends ButtonProps {
  /** Accessible names for each state. */
  labels?: Partial<Record<"send" | "stop" | "sending", string>>
}

export function PromptInputSubmit({
  className,
  children,
  labels,
  onClick,
  ...props
}: PromptInputSubmitProps) {
  const { status, canSubmit, stop, disabled } = usePromptInput()
  const streaming = status === "streaming" || (status === "submitted" && stop)
  const sending = status === "submitted" && !stop
  const label = streaming
    ? (labels?.stop ?? "Stop generating")
    : sending
      ? (labels?.sending ?? "Sending")
      : (labels?.send ?? "Send message")

  let icon: React.ReactNode = <ArrowUpIcon />
  if (streaming) icon = <SquareIcon className="size-3 fill-current" />
  else if (sending) icon = <Spinner />

  return (
    <Button
      aria-label={label}
      className={cn("rounded-full", className)}
      data-bcn="prompt-input"
      data-slot="prompt-input-submit"
      data-status={status}
      disabled={disabled || (!streaming && !canSubmit)}
      onClick={(event) => {
        onClick?.(event)
        if (streaming && !event.defaultPrevented) {
          event.preventDefault()
          stop?.()
        }
      }}
      size="icon-sm"
      type={streaming ? "button" : "submit"}
      {...props}
    >
      {children ?? icon}
    </Button>
  )
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export interface PromptInputAttachmentsProps extends Omit<React.ComponentProps<"ul">, "children"> {
  children?: (attachment: PromptInputAttachment) => React.ReactNode
}

/** Lists the attached files. Renders nothing while there are none. */
export function PromptInputAttachments({
  className,
  children,
  ...props
}: PromptInputAttachmentsProps) {
  const { attachments } = usePromptInput()
  if (!attachments.length) return null
  return (
    <ul
      aria-label="Attachments"
      className={cn("flex flex-wrap gap-1.5", className)}
      data-bcn="prompt-input"
      data-slot="prompt-input-attachments"
      {...props}
    >
      {attachments.map((attachment) => (
        <li key={attachment.id}>
          {children ? children(attachment) : <PromptInputAttachmentChip attachment={attachment} />}
        </li>
      ))}
    </ul>
  )
}

export function PromptInputAttachmentChip({
  attachment,
  className,
  ...props
}: React.ComponentProps<"div"> & { attachment: PromptInputAttachment }) {
  const { removeAttachment, disabled } = usePromptInput()
  const isImage = attachment.file.type.startsWith("image/")
  return (
    <div
      className={cn(
        "flex h-11 max-w-56 items-center gap-2 rounded-lg border border-border bg-muted/50 ps-1.5 pe-1 text-start",
        className
      )}
      data-bcn="prompt-input"
      data-slot="prompt-input-attachment"
      {...props}
    >
      {isImage ? (
        <img alt="" className="size-8 shrink-0 rounded-md object-cover" src={attachment.url} />
      ) : (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-background text-muted-foreground">
          <FileTextIcon className="size-4" />
        </span>
      )}
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-xs/4 font-medium">{attachment.file.name}</span>
        <span className="text-xs/4 text-muted-foreground">{formatBytes(attachment.file.size)}</span>
      </span>
      <Button
        aria-label={`Remove ${attachment.file.name}`}
        className="ms-auto"
        disabled={disabled}
        onClick={() => removeAttachment(attachment.id)}
        size="icon-xs"
        variant="ghost"
      >
        <XIcon />
      </Button>
    </div>
  )
}
