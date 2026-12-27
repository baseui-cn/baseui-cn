/*! @license MIT | baseui-cn/import-wizard | https://baseui-cn.com */
"use client"

/**
 * Import Wizard: choose a CSV file or paste rows, match its columns to your
 * fields, fix what is wrong, then import.
 *
 *   <ImportWizard
 *     fields={[
 *       { key: "email", label: "Email", type: "email", required: true, unique: true },
 *       { key: "name", label: "Name", aliases: ["Full name"] },
 *     ]}
 *     onImport={async (rows, { onProgress }) => {
 *       for (let start = 0; start < rows.length; start += 500) {
 *         await saveContacts(rows.slice(start, start + 500).map((row) => row.values))
 *         onProgress(start + 500)
 *       }
 *     }}
 *   />
 *
 * The file is read in the browser and never uploaded; `onImport` gets only the
 * rows that passed. Check them again on the server, and make saving safe to
 * repeat: if `onImport` rejects, people can press Import again.
 */

import * as React from "react"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  checkRows,
  decodeText,
  detectDateOrder,
  editKey,
  getColumns,
  ImportFileError,
  matchColumns,
  parseTable,
  toCsv,
  type CheckedRow,
  type DateOrder,
  type ImportField,
  type ImportValue,
  type SourceColumn,
  type SourceRow,
} from "@/components/ui/import-wizard-data"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectFilterProvider,
  SelectItem,
  SelectSearch,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export type { ImportField, ImportOption, ImportValue } from "@/components/ui/import-wizard-data"

export interface ImportRow {
  /** Row number in the file, as a spreadsheet shows it. */
  number: number
  /** One entry per field. Empty cells and fields without a column are null. */
  values: Record<string, ImportValue>
}

export interface ImportContext {
  fileName: string
  /** Report how many rows are saved so far, to show a progress bar. */
  onProgress: (saved: number) => void
}

/** Return this from `onImport` when the server refused some of the rows. */
export interface ImportOutcome {
  failed?: { number: number; message: string }[]
}

export interface ImportWizardProps extends Omit<React.ComponentProps<"section">, "title"> {
  fields: ImportField[]
  /** Saves the rows that passed. If it rejects, the wizard stays on the review step with the error. */
  onImport: (
    rows: ImportRow[],
    context: ImportContext
  ) => void | ImportOutcome | Promise<void | ImportOutcome>
  title?: React.ReactNode
  /** What a row is, for the text around it: `["contact", "contacts"]`. */
  itemName?: [one: string, other: string]
  maxRows?: number
  /** In bytes. Defaults to 10 MB. */
  maxFileSize?: number
  /** Extra button on the last step, such as a link to the imported records. */
  doneAction?: React.ReactNode
}

type Step = "upload" | "match" | "review" | "done"

interface Source {
  fileName: string
  rows: SourceRow[]
}

interface Result {
  saved: number
  skipped: { number: number; message: string }[]
}

const STEPS: { id: Step; label: string }[] = [
  { id: "upload", label: "Upload" },
  { id: "match", label: "Match columns" },
  { id: "review", label: "Review" },
]

const DATE_ORDERS: { value: DateOrder; label: string }[] = [
  { value: "dmy", label: "Day first (31/12/2026)" },
  { value: "mdy", label: "Month first (12/31/2026)" },
]

const count = (value: number, [one, other]: [string, string]) =>
  `${value.toLocaleString()} ${value === 1 ? one : other}`

function download(fileName: string, rows: string[][]) {
  // The byte order mark makes Excel read accents correctly.
  const url = URL.createObjectURL(new Blob(["\uFEFF", toCsv(rows)], { type: "text/csv" }))
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ImportWizard({
  fields,
  onImport,
  title = "Import from a file",
  itemName = ["row", "rows"],
  maxRows = 10_000,
  maxFileSize = 10 * 1024 * 1024,
  doneAction,
  className,
  ...props
}: ImportWizardProps) {
  const titleId = React.useId()
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const [step, setStep] = React.useState<Step>("upload")
  const [source, setSource] = React.useState<Source | null>(null)
  const [hasHeader, setHasHeader] = React.useState(true)
  const [mapping, setMapping] = React.useState<Record<string, number | null>>({})
  const [chosenOrders, setChosenOrders] = React.useState<Record<string, DateOrder>>({})
  const [edits, setEdits] = React.useState<Record<string, string>>({})
  const [result, setResult] = React.useState<Result | null>(null)

  const rows = React.useMemo(
    () => (hasHeader ? source?.rows.slice(1) : source?.rows) ?? [],
    [source, hasHeader]
  )
  const columns = React.useMemo(
    () => (source ? getColumns(source.rows, hasHeader) : []),
    [source, hasHeader]
  )

  const foundOrders = React.useMemo(() => {
    const found: Record<string, DateOrder | "unclear" | null> = {}
    for (const field of fields) {
      const column = mapping[field.key]
      if (field.type !== "date" || column === null || column === undefined) continue
      found[field.key] = detectDateOrder(rows.map((row) => row.cells[column] ?? ""))
    }
    return found
  }, [fields, mapping, rows])

  const dateOrders = React.useMemo(() => {
    const orders: Record<string, DateOrder> = {}
    for (const [key, found] of Object.entries(foundOrders)) {
      const order = chosenOrders[key] ?? (found === "unclear" ? null : found)
      if (order) orders[key] = order
    }
    return orders
  }, [foundOrders, chosenOrders])

  const checked = React.useMemo(
    () =>
      step === "review" || step === "done"
        ? checkRows({ rows, fields, mapping, dateOrders, edits })
        : [],
    [step, rows, fields, mapping, dateOrders, edits]
  )

  const goTo = (next: Step) => {
    setStep(next)
    // The button that was pressed is gone, so move focus to the new step's heading.
    requestAnimationFrame(() => headingRef.current?.focus())
  }

  const load = (fileName: string, text: string) => {
    const parsed = parseTable(text)
    if (parsed.length < 2) {
      throw new ImportFileError(
        parsed.length
          ? "There is only one row here. Include the column names and at least one row of data."
          : "There is nothing in here to import."
      )
    }
    if (parsed.length - 1 > maxRows) {
      throw new ImportFileError(
        `This file has ${(parsed.length - 1).toLocaleString()} rows and the limit is ${maxRows.toLocaleString()}. Split it into smaller files.`
      )
    }
    setSource({ fileName, rows: parsed })
    setHasHeader(true)
    setMapping(matchColumns(fields, getColumns(parsed, true)))
    setChosenOrders({})
    setEdits({})
    setResult(null)
    goTo("match")
  }

  const setColumn = (field: string, column: number | null) => {
    setMapping((current) => ({ ...current, [field]: column }))
    // Corrections and the date order belonged to the previous column.
    setChosenOrders((current) =>
      Object.fromEntries(Object.entries(current).filter(([key]) => key !== field))
    )
    setEdits((current) =>
      Object.fromEntries(Object.entries(current).filter(([key]) => !key.endsWith(`:${field}`)))
    )
  }

  const reset = () => {
    setSource(null)
    setEdits({})
    setResult(null)
    goTo("upload")
  }

  const stepIndex = STEPS.findIndex((item) => item.id === step)

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "@container/import flex w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
        className
      )}
      data-bcn="import-wizard"
      data-slot="import-wizard"
      {...props}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border px-4 py-3 @xl/import:px-6">
        <h2 className="text-sm/5 font-semibold" id={titleId}>
          {title}
        </h2>
        {step === "done" ? null : (
          <ol className="flex items-center gap-4 text-xs/4 @xl/import:gap-5">
            {STEPS.map((item, index) => (
              <li
                aria-current={index === stepIndex ? "step" : undefined}
                className={cn(
                  "flex items-center gap-1.5",
                  index === stepIndex ? "font-medium text-foreground" : "text-muted-foreground"
                )}
                key={item.id}
              >
                <span
                  className={cn(
                    "flex size-4.5 items-center justify-center rounded-full border text-[0.6875rem]/none tabular-nums",
                    index === stepIndex
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input"
                  )}
                >
                  {index < stepIndex ? <CheckIcon aria-hidden className="size-3" /> : index + 1}
                </span>
                <span className={cn(index !== stepIndex && "sr-only @md/import:not-sr-only")}>
                  {item.label}
                  {index < stepIndex ? <span className="sr-only"> (done)</span> : null}
                </span>
              </li>
            ))}
          </ol>
        )}
      </header>

      {step === "upload" ? (
        <UploadStep
          fields={fields}
          headingRef={headingRef}
          itemName={itemName}
          maxFileSize={maxFileSize}
          onLoad={load}
        />
      ) : null}
      {step === "match" && source ? (
        <MatchStep
          columns={columns}
          dateOrders={dateOrders}
          fields={fields}
          foundOrders={foundOrders}
          hasHeader={hasHeader}
          headingRef={headingRef}
          mapping={mapping}
          onBack={reset}
          onColumnChange={setColumn}
          onContinue={() => goTo("review")}
          onDateOrderChange={(field, order) =>
            setChosenOrders((current) => ({ ...current, [field]: order }))
          }
          onHasHeaderChange={(value) => {
            setHasHeader(value)
            setMapping(matchColumns(fields, getColumns(source.rows, value)))
            setChosenOrders({})
            setEdits({})
          }}
          rowCount={count(rows.length, itemName)}
          source={source}
        />
      ) : null}
      {step === "review" && source ? (
        <ReviewStep
          checked={checked}
          edits={edits}
          fields={fields.filter((field) => mapping[field.key] !== null)}
          fileName={source.fileName}
          headingRef={headingRef}
          itemName={itemName}
          onBack={() => goTo("match")}
          onDone={(next) => {
            setResult(next)
            goTo("done")
          }}
          onEdit={(changes) => setEdits((current) => ({ ...current, ...changes }))}
          onImport={onImport}
        />
      ) : null}
      {step === "done" && source && result ? (
        <DoneStep
          action={doneAction}
          headingRef={headingRef}
          itemName={itemName}
          onDownload={() => {
            const reasons = new Map(result.skipped.map((row) => [row.number, row.message]))
            const width = Math.max(...source.rows.map((row) => row.cells.length))
            const pad = (cells: string[]) =>
              Array.from({ length: width }, (_, index) => cells[index] ?? "")
            const byNumber = new Map(checked.map((row) => [row.number, row]))
            download("rows-to-fix.csv", [
              ...(hasHeader ? [[...pad(source.rows[0].cells), "Problem"]] : []),
              ...rows
                .filter((row) => reasons.has(row.number))
                .map((row) => {
                  const cells = pad(row.cells)
                  // Keep the corrections that were made in the review step.
                  for (const field of fields) {
                    const column = mapping[field.key]
                    const text = byNumber.get(row.number)?.text[field.key]
                    if (column !== null && column !== undefined && text !== undefined) {
                      cells[column] = text
                    }
                  }
                  return [...cells, reasons.get(row.number) ?? ""]
                }),
            ])
          }}
          onRestart={reset}
          result={result}
        />
      ) : null}
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Shared layout
 * -----------------------------------------------------------------------------------------------*/

type HeadingRef = React.RefObject<HTMLHeadingElement | null>

function StepHeading({
  headingRef,
  children,
  description,
}: {
  headingRef: HeadingRef
  children: React.ReactNode
  description?: React.ReactNode
}) {
  return (
    <div data-bcn="import-wizard" className="flex min-w-0 flex-col gap-1">
      <h3
        className="w-fit rounded-sm text-base/6 font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        ref={headingRef}
        tabIndex={-1}
      >
        {children}
      </h3>
      {description ? (
        <p className="max-w-prose text-sm/5 text-pretty text-muted-foreground wrap-anywhere">
          {description}
        </p>
      ) : null}
    </div>
  )
}

function StepFooter({ children }: { children: React.ReactNode }) {
  return (
    <footer
      data-bcn="import-wizard"
      className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 border-t border-border px-4 py-3 @xl/import:px-6"
    >
      {children}
    </footer>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Upload
 * -----------------------------------------------------------------------------------------------*/

interface UploadStepProps {
  fields: ImportField[]
  headingRef: HeadingRef
  itemName: [string, string]
  maxFileSize: number
  /** Throws an ImportFileError when the text cannot be used. */
  onLoad: (fileName: string, text: string) => void
}

function UploadStep({ fields, headingRef, itemName, maxFileSize, onLoad }: UploadStepProps) {
  const id = React.useId()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const pasteRef = React.useRef<HTMLTextAreaElement>(null)
  const pasteButtonRef = React.useRef<HTMLButtonElement>(null)
  const [dragging, setDragging] = React.useState(false)
  const [reading, setReading] = React.useState(false)
  const [pasting, setPasting] = React.useState(false)
  const [pasted, setPasted] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  const attempt = async (work: () => void | Promise<void>) => {
    setError(null)
    try {
      await work()
    } catch (problem) {
      setError(
        problem instanceof ImportFileError
          ? problem.message
          : "The file could not be read. Check that it still exists and try again."
      )
    }
  }

  const read = async (files: FileList | null) => {
    if (reading || !files?.length) return
    const [file] = files
    setReading(true)
    await attempt(async () => {
      if (files.length > 1) throw new ImportFileError("Choose one file at a time.")
      if (file.size > maxFileSize) {
        throw new ImportFileError(
          `This file is larger than ${Math.round(maxFileSize / 1024 / 1024)} MB. Split it into smaller files.`
        )
      }
      onLoad(file.name, decodeText(await file.arrayBuffer()))
    })
    setReading(false)
  }

  const names = (required: boolean) =>
    fields
      .filter((field) => Boolean(field.required) === required)
      .map((field) => field.label)
      .join(", ")

  return (
    <>
      <div className="flex flex-col gap-5 px-4 py-5 @xl/import:px-6">
        <StepHeading
          description={`Use a CSV or TSV file with one ${itemName[0]} per row. Excel, Google Sheets and Numbers can all save one.`}
          headingRef={headingRef}
        >
          Choose your file
        </StepHeading>

        {pasting ? (
          <form
            className="flex flex-col gap-3"
            id={`${id}-form`}
            onSubmit={(event) => {
              event.preventDefault()
              void attempt(() => onLoad("Pasted rows", pasted))
            }}
          >
            <label className="text-sm/5 font-medium" htmlFor={`${id}-paste`}>
              Paste rows, including the column names
            </label>
            <Textarea
              aria-describedby={error ? `${id}-error` : undefined}
              aria-invalid={error ? true : undefined}
              className="max-h-72 min-h-40 font-mono [&_textarea]:whitespace-pre"
              id={`${id}-paste`}
              onChange={(event) => setPasted(event.target.value)}
              ref={pasteRef}
              spellCheck={false}
              value={pasted}
            />
          </form>
        ) : (
          <div
            className={cn(
              "flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-input px-4 py-8 text-center transition-colors duration-100 motion-reduce:transition-none",
              dragging && "border-primary bg-primary/5"
            )}
            onDragEnter={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setDragging(false)
              }
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              void read(event.dataTransfer.files)
            }}
          >
            <FileSpreadsheetIcon aria-hidden className="size-6 text-muted-foreground" />
            <p className="text-sm/5 text-muted-foreground pointer-coarse:hidden">
              {dragging ? "Drop it here" : "Drag a file here, or"}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                aria-describedby={error ? `${id}-error` : undefined}
                loading={reading}
                onClick={() => inputRef.current?.click()}
              >
                Choose file
              </Button>
              <Button
                onClick={() => {
                  setPasting(true)
                  setError(null)
                  requestAnimationFrame(() => pasteRef.current?.focus())
                }}
                ref={pasteButtonRef}
                variant="outline"
              >
                Paste rows
              </Button>
            </div>
            <input
              accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
              aria-label="File to import"
              hidden
              onChange={(event) => {
                void read(event.target.files)
                // Lets the same file be chosen again after it is fixed.
                event.target.value = ""
              }}
              ref={inputRef}
              type="file"
            />
          </div>
        )}

        {error ? (
          <p className="text-sm/5 text-destructive" id={`${id}-error`} role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 text-sm/5">
          <dl className="grid min-w-0 flex-1 basis-72 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
            {names(true) ? (
              <>
                <dt className="text-muted-foreground">Required</dt>
                <dd>{names(true)}</dd>
              </>
            ) : null}
            {names(false) ? (
              <>
                <dt className="text-muted-foreground">Optional</dt>
                <dd>{names(false)}</dd>
              </>
            ) : null}
          </dl>
          <Button
            className="-ms-2.5"
            onClick={() =>
              download("import-template.csv", [
                fields.map((field) => field.label),
                ...(fields.some((field) => field.example)
                  ? [fields.map((field) => field.example ?? "")]
                  : []),
              ])
            }
            size="sm"
            variant="ghost"
          >
            <DownloadIcon />
            Download a template
          </Button>
        </div>
      </div>

      {pasting ? (
        <StepFooter>
          <Button
            onClick={() => {
              setPasting(false)
              setError(null)
              requestAnimationFrame(() => pasteButtonRef.current?.focus())
            }}
            variant="ghost"
          >
            Use a file instead
          </Button>
          <Button disabled={!pasted.trim()} form={`${id}-form`} type="submit">
            Continue
          </Button>
        </StepFooter>
      ) : null}
    </>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Match columns
 * -----------------------------------------------------------------------------------------------*/

interface MatchStepProps {
  fields: ImportField[]
  source: Source
  columns: SourceColumn[]
  mapping: Record<string, number | null>
  hasHeader: boolean
  foundOrders: Record<string, DateOrder | "unclear" | null>
  dateOrders: Record<string, DateOrder>
  rowCount: string
  headingRef: HeadingRef
  onColumnChange: (field: string, column: number | null) => void
  onDateOrderChange: (field: string, order: DateOrder) => void
  onHasHeaderChange: (value: boolean) => void
  onBack: () => void
  onContinue: () => void
}

function MatchStep({
  fields,
  source,
  columns,
  mapping,
  hasHeader,
  foundOrders,
  dateOrders,
  rowCount,
  headingRef,
  onColumnChange,
  onDateOrderChange,
  onHasHeaderChange,
  onBack,
  onContinue,
}: MatchStepProps) {
  const id = React.useId()
  const triggers = React.useRef(new Map<string, HTMLElement>())
  const [submitted, setSubmitted] = React.useState(false)

  const problems = new Map<string, string>()
  for (const field of fields) {
    if (mapping[field.key] === null) {
      if (field.required) problems.set(field.key, "Choose the column that has this.")
    } else if (foundOrders[field.key] === "unclear" && !dateOrders[field.key]) {
      problems.set(`${field.key}:order`, "Choose how these dates are written.")
    }
  }
  const used = new Set(Object.values(mapping))
  const unused = columns.filter((column) => !used.has(column.index))
  const setTrigger = (key: string) => (node: HTMLElement | null) => {
    if (node) triggers.current.set(key, node)
    else triggers.current.delete(key)
  }

  return (
    <>
      <div className="flex flex-col gap-5 px-4 py-5 @xl/import:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <StepHeading
            description={`${source.fileName}, ${rowCount}. Check that each field takes its data from the right column.`}
            headingRef={headingRef}
          >
            Match columns
          </StepHeading>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm/5 pointer-coarse:min-h-11">
            <Switch checked={hasHeader} onCheckedChange={(value) => onHasHeaderChange(value)} />
            First row is column names
          </label>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {fields.map((field) => {
            const column = columns.find((item) => item.index === mapping[field.key])
            const problem = submitted ? problems.get(field.key) : undefined
            const orderProblem = submitted ? problems.get(`${field.key}:order`) : undefined
            const labelId = `${id}-${field.key}`
            return (
              <li
                className="grid gap-x-5 gap-y-2 py-3 @2xl/import:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.2fr)]"
                key={field.key}
              >
                <div className="min-w-0 @2xl/import:pt-2">
                  <p className="text-sm/5 font-medium" id={labelId}>
                    {field.label}
                    {field.required ? (
                      <span className="ms-2 text-xs/4 font-normal text-muted-foreground">
                        Required
                      </span>
                    ) : null}
                  </p>
                  {field.description ? (
                    <p className="text-xs/4 text-muted-foreground">{field.description}</p>
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-col gap-2">
                  <ColumnSelect
                    columns={columns}
                    describedBy={problem ? `${labelId}-problem` : undefined}
                    invalid={Boolean(problem)}
                    labelId={labelId}
                    onChange={(value) => onColumnChange(field.key, value)}
                    triggerRef={setTrigger(field.key)}
                    value={mapping[field.key]}
                  />
                  {problem ? (
                    <p className="text-xs/4 text-destructive" id={`${labelId}-problem`}>
                      {problem}
                    </p>
                  ) : null}
                  {foundOrders[field.key] ? (
                    <Select
                      items={DATE_ORDERS}
                      onValueChange={(value) => {
                        if (value) onDateOrderChange(field.key, value as DateOrder)
                      }}
                      value={dateOrders[field.key] ?? null}
                    >
                      <SelectTrigger
                        aria-describedby={orderProblem ? `${labelId}-order-problem` : undefined}
                        aria-invalid={orderProblem ? true : undefined}
                        aria-label={`How dates in ${field.label} are written`}
                        className="w-full"
                        ref={setTrigger(`${field.key}:order`)}
                      >
                        <SelectValue placeholder="Day or month first?" />
                      </SelectTrigger>
                      <SelectContent>
                        {DATE_ORDERS.map((order) => (
                          <SelectItem key={order.value} value={order.value}>
                            {order.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : null}
                  {orderProblem ? (
                    <p className="text-xs/4 text-destructive" id={`${labelId}-order-problem`}>
                      {orderProblem}
                    </p>
                  ) : null}
                </div>
                <p className="min-w-0 truncate text-sm/5 text-muted-foreground @2xl/import:pt-2">
                  {column ? column.samples.join(", ") || "This column is empty" : null}
                </p>
              </li>
            )
          })}
        </ul>

        {unused.length ? (
          <p className="text-sm/5 text-muted-foreground wrap-anywhere">
            Not importing: {unused.map((column) => column.name).join(", ")}
          </p>
        ) : null}
      </div>
      <StepFooter>
        <Button className="-ms-2.5 me-auto" onClick={onBack} variant="ghost">
          Choose another file
        </Button>
        <Button
          onClick={() => {
            const [first] = problems.keys()
            if (!first) return onContinue()
            setSubmitted(true)
            triggers.current.get(first)?.focus()
          }}
        >
          Continue
        </Button>
      </StepFooter>
    </>
  )
}

const NO_COLUMN = -1

interface ColumnSelectProps {
  columns: SourceColumn[]
  value: number | null
  onChange: (column: number | null) => void
  labelId: string
  describedBy?: string
  invalid: boolean
  triggerRef: React.Ref<HTMLButtonElement>
}

function ColumnSelect({
  columns,
  value,
  onChange,
  labelId,
  describedBy,
  invalid,
  triggerRef,
}: ColumnSelectProps) {
  const id = React.useId()
  // Exports from large tools can have a hundred columns, so long lists get a search box.
  const searchable = columns.length > 12
  const items = [
    { value: NO_COLUMN, label: "Not in this file" },
    ...columns.map((column) => ({ value: column.index, label: column.name })),
  ]
  const select = (
    <Select
      items={items}
      onValueChange={(next) => onChange(next === null || next === NO_COLUMN ? null : next)}
      value={value ?? NO_COLUMN}
    >
      <SelectTrigger
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-labelledby={`${labelId} ${id}`}
        className={cn("w-full", value === null && "font-normal text-muted-foreground")}
        ref={triggerRef}
      >
        <SelectValue id={id} />
      </SelectTrigger>
      <SelectContent
        empty={searchable ? "No column has that name." : undefined}
        search={
          searchable ? (
            <SelectSearch aria-label="Search columns" placeholder="Search columns" />
          ) : undefined
        }
      >
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
  return searchable ? <SelectFilterProvider>{select}</SelectFilterProvider> : select
}

/* -------------------------------------------------------------------------------------------------
 * Review
 * -----------------------------------------------------------------------------------------------*/

const PAGE_SIZE = 50

interface Suggestion {
  field: ImportField
  from: string
  to: string
  rows: number[]
}

interface ReviewStepProps {
  fields: ImportField[]
  checked: CheckedRow[]
  edits: Record<string, string>
  fileName: string
  itemName: [string, string]
  headingRef: HeadingRef
  onEdit: (changes: Record<string, string>) => void
  onImport: ImportWizardProps["onImport"]
  onBack: () => void
  onDone: (result: Result) => void
}

function ReviewStep({
  fields,
  checked,
  edits,
  fileName,
  itemName,
  headingRef,
  onEdit,
  onImport,
  onBack,
  onDone,
}: ReviewStepProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const problems = checked.filter((row) => !row.valid)
  const ready = checked.length - problems.length
  const [filter, setFilter] = React.useState<"all" | "problems">(
    problems.length ? "problems" : "all"
  )
  // A row stays listed after it is fixed, so nothing moves while someone is working.
  const [listed, setListed] = React.useState(() => new Set(problems.map((row) => row.number)))
  const [page, setPage] = React.useState(0)
  const [suggestion, setSuggestion] = React.useState<Suggestion | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [saved, setSaved] = React.useState<number | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const visible =
    filter === "all" ? checked : checked.filter((row) => !row.valid || listed.has(row.number))
  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount - 1)
  const start = currentPage * PAGE_SIZE

  const show = (nextPage: number) => {
    setPage(nextPage)
    scrollRef.current?.scrollTo({ top: 0 })
  }

  const edit = (row: CheckedRow, field: ImportField, text: string) => {
    const from = row.text[field.key]
    if (text === from) return
    onEdit({ [editKey(row.number, field.key)]: text })
    // Offer the same fix for other rows with the same wrong value.
    const same =
      text === "" || field.unique || !row.issues[field.key]
        ? []
        : checked.filter(
            (other) =>
              other.number !== row.number &&
              other.issues[field.key] !== undefined &&
              other.text[field.key] === from
          )
    setSuggestion(
      same.length ? { field, from, to: text, rows: same.map((other) => other.number) } : null
    )
  }

  const isEditable = (row: CheckedRow, field: ImportField) =>
    row.issues[field.key] !== undefined || edits[editKey(row.number, field.key)] !== undefined
  const renderEditor = (row: CheckedRow, field: ImportField) => (
    <CellEditor
      disabled={saving}
      field={field}
      issue={row.issues[field.key]}
      onCommit={(text) => edit(row, field, text)}
      row={row.number}
      text={row.text[field.key]}
    />
  )

  const submit = async () => {
    const rows = checked.filter((row) => row.valid)
    setSaving(true)
    setSaved(null)
    setError(null)
    try {
      const outcome = await onImport(
        rows.map(({ number, values }) => ({ number, values })),
        {
          fileName,
          onProgress: (value) => setSaved(Math.max(0, Math.min(value, rows.length))),
        }
      )
      const failed = outcome?.failed ?? []
      onDone({
        saved: rows.length - failed.length,
        skipped: [
          ...problems.map((row) => ({
            number: row.number,
            message: fields
              .filter((field) => row.issues[field.key])
              .map((field) => `${field.label}: ${row.issues[field.key]}`)
              .join("; "),
          })),
          ...failed,
        ].sort((a, b) => a.number - b.number),
      })
    } catch (problem) {
      setError(
        problem instanceof Error && problem.message
          ? problem.message
          : "The import did not finish. Try again."
      )
      setSaving(false)
    }
  }

  const label = (field: ImportField, text: string) =>
    text === "" ? "nothing" : `“${optionLabel(field, text)}”`

  return (
    <>
      <div className="flex flex-col gap-4 px-4 py-5 @xl/import:px-6">
        <StepHeading
          description={
            problems.length
              ? "Fix the marked cells here, or import without those rows and download them to fix later."
              : "Every row can be imported. Look through them first if you like."
          }
          headingRef={headingRef}
        >
          {problems.length
            ? `${count(problems.length, itemName)} ${problems.length === 1 ? "needs" : "need"} fixing`
            : `${count(ready, itemName)} ready to import`}
        </StepHeading>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <ToggleGroup
            aria-label="Rows to show"
            onValueChange={(value) => {
              const [next] = value as ("all" | "problems")[]
              if (!next) return
              setFilter(next)
              setListed(new Set(problems.map((row) => row.number)))
              show(0)
            }}
            size="sm"
            value={[filter]}
          >
            <ToggleGroupItem value="problems">
              Needs fixing
              <span className="text-muted-foreground tabular-nums">
                {problems.length.toLocaleString()}
              </span>
            </ToggleGroupItem>
            <ToggleGroupItem value="all">
              All
              <span className="text-muted-foreground tabular-nums">
                {checked.length.toLocaleString()}
              </span>
            </ToggleGroupItem>
          </ToggleGroup>
          {pageCount > 1 ? (
            <div className="flex items-center gap-1">
              <span className="me-1 text-xs/4 text-muted-foreground tabular-nums">
                {(start + 1).toLocaleString()} to{" "}
                {Math.min(start + PAGE_SIZE, visible.length).toLocaleString()} of{" "}
                {visible.length.toLocaleString()}
              </span>
              <Button
                aria-label="Previous rows"
                aria-disabled={currentPage === 0}
                onClick={() => {
                  if (currentPage > 0) show(currentPage - 1)
                }}
                className="aria-disabled:border-transparent aria-disabled:bg-transparent"
                size="icon-sm"
                variant="ghost"
              >
                <ChevronLeftIcon className="rtl:rotate-180" />
              </Button>
              <Button
                aria-label="Next rows"
                aria-disabled={currentPage === pageCount - 1}
                onClick={() => {
                  if (currentPage < pageCount - 1) show(currentPage + 1)
                }}
                className="aria-disabled:border-transparent aria-disabled:bg-transparent"
                size="icon-sm"
                variant="ghost"
              >
                <ChevronRightIcon className="rtl:rotate-180" />
              </Button>
            </div>
          ) : null}
        </div>

        {/* A fixed height, so the Import button never moves while a cell is being fixed. */}
        <div className="flex h-[min(26rem,60dvh)] min-h-64 flex-col overflow-hidden rounded-lg border border-border">
          <div
            aria-label="Rows"
            className="min-h-0 flex-1 overflow-auto overscroll-x-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            ref={scrollRef}
            role="region"
            tabIndex={0}
          >
            {visible.length && filter === "problems" ? (
              // Too narrow for a table: only the cells to fix, so none hides off to the side.
              <ul className="divide-y divide-border @2xl/import:hidden">
                {visible.slice(start, start + PAGE_SIZE).map((row) => {
                  const name = fields.find((field) => row.text[field.key] && !row.issues[field.key])
                  return (
                    <li className="flex flex-col gap-2 px-3 py-3" key={row.number}>
                      <p className="flex gap-2 text-sm/5">
                        <span className="shrink-0 text-muted-foreground tabular-nums">
                          Row {row.number}
                        </span>
                        {name ? (
                          <span className="min-w-0 truncate font-medium">
                            {formatValue(name, row.values[name.key])}
                          </span>
                        ) : null}
                      </p>
                      {fields
                        .filter((field) => isEditable(row, field))
                        .map((field) => (
                          <div className="flex flex-col gap-1" key={field.key}>
                            <span aria-hidden className="text-xs/4 text-muted-foreground">
                              {field.label}
                            </span>
                            {renderEditor(row, field)}
                          </div>
                        ))}
                    </li>
                  )
                })}
              </ul>
            ) : null}
            {visible.length ? (
              <Table
                className={cn(
                  "border-separate border-spacing-0",
                  filter === "problems" && "hidden @2xl/import:table"
                )}
                disableScrollContainer
              >
                <TableHeader className="sticky top-0 z-2 bg-card">
                  <TableRow>
                    <TableHead className="w-px border-b ps-3">Row</TableHead>
                    {fields.map((field) => (
                      <TableHead className="border-b" key={field.key}>
                        {field.label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.slice(start, start + PAGE_SIZE).map((row) => (
                    <TableRow key={row.number}>
                      <TableCell className="border-b ps-3 align-top leading-5 text-muted-foreground tabular-nums">
                        {row.number}
                      </TableCell>
                      {fields.map((field) => {
                        const editable = isEditable(row, field)
                        return (
                          <TableCell
                            className={cn("border-b align-top leading-5", editable && "p-1")}
                            key={field.key}
                          >
                            {editable ? (
                              renderEditor(row, field)
                            ) : (
                              <span
                                className="block max-w-64 truncate"
                                title={row.text[field.key] || undefined}
                              >
                                {formatValue(field, row.values[field.key])}
                              </span>
                            )}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
                <CircleCheckIcon aria-hidden className="mb-1 size-5 text-success" />
                <p className="text-sm/5 font-medium">Nothing left to fix</p>
              </div>
            )}
          </div>
          {suggestion && !saving ? (
            <div
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border bg-muted px-3 py-2 text-sm/5"
              role="status"
            >
              <p className="min-w-0 wrap-anywhere">
                {suggestion.rows.length.toLocaleString()} more{" "}
                {suggestion.rows.length === 1 ? "row has" : "rows have"}{" "}
                {label(suggestion.field, suggestion.from)} in {suggestion.field.label}.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => setSuggestion(null)} size="sm" variant="ghost">
                  Leave as is
                </Button>
                <Button
                  onClick={() => {
                    onEdit(
                      Object.fromEntries(
                        suggestion.rows.map((row) => [
                          editKey(row, suggestion.field.key),
                          suggestion.to,
                        ])
                      )
                    )
                    setSuggestion(null)
                  }}
                  size="sm"
                  variant="outline"
                >
                  <span className="max-w-60 truncate">
                    Change to {label(suggestion.field, suggestion.to)}
                  </span>
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        {error ? (
          <p className="text-sm/5 text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>
      <StepFooter>
        <Button className="-ms-2.5 me-auto" disabled={saving} onClick={onBack} variant="ghost">
          Back
        </Button>
        {saving && saved !== null ? (
          <Progress
            aria-label="Import progress"
            className="w-40"
            value={ready ? (saved / ready) * 100 : 0}
          />
        ) : problems.length && ready ? (
          <p className="text-sm/5 text-muted-foreground tabular-nums">
            {count(problems.length, itemName)} will be skipped
          </p>
        ) : null}
        <Button disabled={!ready} loading={saving} onClick={() => void submit()}>
          Import {count(ready, itemName)}
        </Button>
      </StepFooter>
    </>
  )
}

function optionLabel(field: ImportField, text: string) {
  return field.options?.find((option) => option.value === text)?.label ?? text
}

function formatValue(field: ImportField, value: ImportValue) {
  if (value === null) return <span className="sr-only">Empty</span>
  if (typeof value === "boolean") return value ? "Yes" : "No"
  if (typeof value === "number") {
    return value.toLocaleString(undefined, { maximumFractionDigits: 10 })
  }
  // Written out, so a day and month that were swapped are easy to spot.
  if (field.type === "date") {
    return new Date(`${value}T00:00:00Z`).toLocaleDateString(undefined, {
      dateStyle: "medium",
      timeZone: "UTC",
    })
  }
  return optionLabel(field, value)
}

interface CellEditorProps {
  field: ImportField
  row: number
  text: string
  issue?: string
  disabled: boolean
  onCommit: (text: string) => void
}

function CellEditor({ field, row, text, issue, disabled, onCommit }: CellEditorProps) {
  const id = React.useId()
  const [draft, setDraft] = React.useState(text)
  const [committed, setCommitted] = React.useState(text)
  if (committed !== text) {
    setCommitted(text)
    setDraft(text)
  }
  const shared = {
    "aria-describedby": issue ? id : undefined,
    "aria-invalid": issue ? true : undefined,
    "aria-label": `${field.label}, row ${row}`,
    disabled,
  }
  const options =
    field.type === "select"
      ? (field.options ?? [])
      : field.type === "boolean"
        ? [
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]
        : null

  return (
    <div data-bcn="import-wizard" className="flex min-w-40 flex-col gap-1">
      {options ? (
        <Select
          items={options}
          onValueChange={(value) => onCommit(value ?? "")}
          value={options.some((option) => option.value === text) ? text : null}
        >
          <SelectTrigger {...shared} className="w-full" size="sm">
            {/* Keeps the file's own wording in view until a choice replaces it. */}
            <SelectValue placeholder={text || "Choose"} />
          </SelectTrigger>
          <SelectContent>
            {field.required ? null : <SelectItem value={null}>Leave empty</SelectItem>}
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          {...shared}
          onBlur={() => onCommit(draft.trim())}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === "Enter") {
              event.preventDefault()
              onCommit(draft.trim())
            } else if (event.key === "Escape" && draft !== text) {
              // Undo the typing instead of closing a dialog around the wizard.
              event.stopPropagation()
              setDraft(text)
            }
          }}
          size="sm"
          value={draft}
        />
      )}
      {issue ? (
        <p className="px-1 text-xs/4 whitespace-normal text-destructive" id={id}>
          {issue}
        </p>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Done
 * -----------------------------------------------------------------------------------------------*/

interface DoneStepProps {
  result: Result
  itemName: [string, string]
  headingRef: HeadingRef
  action?: React.ReactNode
  onDownload: () => void
  onRestart: () => void
}

function DoneStep({ result, itemName, headingRef, action, onDownload, onRestart }: DoneStepProps) {
  const { saved, skipped } = result
  return (
    <>
      <div className="flex flex-col gap-5 px-4 py-6 @xl/import:px-6">
        <StepHeading headingRef={headingRef}>
          <span className="flex items-center gap-2">
            {saved ? <CircleCheckIcon aria-hidden className="size-5 text-success" /> : null}
            {saved ? `${count(saved, itemName)} imported` : "Nothing was imported"}
          </span>
        </StepHeading>
        {skipped.length ? (
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2.5">
              <p className="text-sm/5 font-medium">
                {count(skipped.length, itemName)} {skipped.length === 1 ? "was" : "were"} skipped
              </p>
              <Button onClick={onDownload} size="sm" variant="outline">
                <DownloadIcon />
                Download to fix
              </Button>
            </div>
            <ul
              aria-label="Skipped rows"
              className="max-h-56 divide-y divide-border overflow-y-auto border-t border-border text-sm/5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              tabIndex={0}
            >
              {skipped.slice(0, 100).map((row) => (
                <li className="flex gap-4 px-3 py-2" key={row.number}>
                  <span className="w-16 shrink-0 text-muted-foreground tabular-nums">
                    Row {row.number}
                  </span>
                  <span className="min-w-0 wrap-anywhere">{row.message}</span>
                </li>
              ))}
              {skipped.length > 100 ? (
                <li className="px-3 py-2 text-muted-foreground">
                  The download has all {skipped.length.toLocaleString()}.
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>
      <StepFooter>
        <Button onClick={onRestart} variant={action ? "ghost" : "outline"}>
          Import another file
        </Button>
        {action}
      </StepFooter>
    </>
  )
}
