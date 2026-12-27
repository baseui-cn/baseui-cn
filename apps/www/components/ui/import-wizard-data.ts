/*! @license MIT | baseui-cn/import-wizard-data | https://baseui-cn.com */
/** Reading, matching and checking for the Import Wizard. No React, so it also runs on a server. */

export type ImportValue = string | number | boolean | null

export type ImportFieldType = "text" | "number" | "email" | "date" | "boolean" | "select"

export interface ImportOption {
  value: string
  label: string
  /** Other spellings to accept, such as "US" for "United States". */
  aliases?: string[]
}

export interface ImportField {
  key: string
  label: string
  /** Defaults to "text". Dates arrive as "YYYY-MM-DD" strings, so no time zone can shift them. */
  type?: ImportFieldType
  description?: string
  required?: boolean
  /** Flag a value that an earlier row already has. Ignores upper and lower case. */
  unique?: boolean
  /** Choices for a "select" field. */
  options?: ImportOption[]
  /** Other column names that mean this field, such as "Mail" for "Email". */
  aliases?: string[]
  /** Used in the downloadable template. */
  example?: string
  /** Return a message when the value is wrong. Runs after the built-in checks, never on empty cells. */
  validate?: (value: ImportValue, row: Record<string, ImportValue>) => string | undefined
}

export type DateOrder = "dmy" | "mdy"

/** One row of the file. `number` matches the row number a spreadsheet shows. */
export interface SourceRow {
  number: number
  cells: string[]
}

export interface CheckedRow {
  number: number
  /** Text of each matched field, including edits. */
  text: Record<string, string>
  values: Record<string, ImportValue>
  issues: Record<string, string>
  valid: boolean
}

export class ImportFileError extends Error {}

/* -------------------------------------------------------------------------------------------------
 * Reading
 * -----------------------------------------------------------------------------------------------*/

/** Decodes UTF-8, UTF-16 and the Windows encoding older Excel versions save CSV files in. */
export function decodeText(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    throw new ImportFileError(
      "This is an Excel or Numbers workbook. Save it as CSV, then choose that file."
    )
  }
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes)
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes)
  if (bytes.subarray(0, 4096).includes(0)) {
    throw new ImportFileError("This file is not text. Choose a CSV or TSV file.")
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder("windows-1252").decode(bytes)
  }
}

const DELIMITERS = [",", ";", "\t", "|"]

function parseWith(text: string, delimiter: string, limit = Infinity) {
  const records: string[][] = []
  let record: string[] = []
  let cell = ""
  let quoted = false
  let quoteRecord = 0
  let index = 0

  const endRecord = () => {
    record.push(cell)
    records.push(record)
    record = []
    cell = ""
  }

  while (index < text.length && records.length < limit) {
    const char = text[index]
    if (quoted) {
      if (char !== '"') cell += char
      else if (text[index + 1] === '"') {
        cell += '"'
        index += 1
      } else quoted = false
    } else if (char === '"' && cell.trim() === "") {
      // A quote only opens a quoted cell at its start, so 6" pipe stays as written.
      cell = ""
      quoted = true
      quoteRecord = records.length + 1
    } else if (char === delimiter) {
      record.push(cell)
      cell = ""
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1
      endRecord()
    } else cell += char
    index += 1
  }
  if (records.length < limit && (cell !== "" || record.length)) endRecord()
  return { records, unclosedQuote: quoted && index >= text.length ? quoteRecord : null }
}

function detectDelimiter(text: string) {
  let best = { delimiter: ",", score: 0 }
  for (const delimiter of DELIMITERS) {
    const records = parseWith(text, delimiter, 20).records.filter((cells) => cells.some(Boolean))
    const width = records[0]?.length ?? 0
    if (width < 2) continue
    const steady = records.filter((cells) => cells.length === width).length / records.length
    const score = steady * steady * width
    if (score > best.score) best = { delimiter, score }
  }
  return best.delimiter
}

/** Reads CSV, TSV or text copied from a spreadsheet. Skips empty rows but keeps their numbers. */
export function parseTable(input: string): SourceRow[] {
  let text = input.replace(/^\uFEFF/, "")
  let delimiter: string | undefined
  let offset = 0
  // Excel writes "sep=;" as the first line of some exports.
  const hint = /^sep=(.)\r?\n/i.exec(text)
  if (hint) {
    delimiter = hint[1]
    offset = 1
    text = text.slice(hint[0].length)
  }
  const { records, unclosedQuote } = parseWith(text, delimiter ?? detectDelimiter(text))
  if (unclosedQuote !== null) {
    throw new ImportFileError(
      `A quotation mark on row ${unclosedQuote + offset} is never closed. Fix that row and try again.`
    )
  }
  return records
    .map((cells, index) => ({
      number: index + 1 + offset,
      cells: cells.map((cell) => cell.trim()),
    }))
    .filter((row) => row.cells.some((cell) => cell !== ""))
}

export function toCsv(rows: string[][]): string {
  return rows
    .map((cells) =>
      cells
        .map((cell) => (/[",\n\r]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell))
        .join(",")
    )
    .join("\r\n")
}

/* -------------------------------------------------------------------------------------------------
 * Matching columns
 * -----------------------------------------------------------------------------------------------*/

export interface SourceColumn {
  index: number
  name: string
  samples: string[]
}

export function getColumns(rows: SourceRow[], hasHeader: boolean): SourceColumn[] {
  const body = hasHeader ? rows.slice(1) : rows
  const width = rows.reduce((widest, row) => Math.max(widest, row.cells.length), 0)
  const columns: SourceColumn[] = []
  for (let index = 0; index < width; index += 1) {
    const samples: string[] = []
    for (const row of body) {
      const cell = row.cells[index]
      if (cell && !samples.includes(cell)) samples.push(cell)
      if (samples.length === 3) break
    }
    const header = hasHeader ? rows[0]?.cells[index] : ""
    if (header || samples.length)
      columns.push({ index, name: header || `Column ${index + 1}`, samples })
  }
  return columns
}

const normalize = (text: string) =>
  text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "")

/** Field key to column index. Only exact names match; a wrong guess costs more than an empty one. */
export function matchColumns(fields: ImportField[], columns: SourceColumn[]) {
  const mapping: Record<string, number | null> = {}
  const used = new Set<number>()
  for (const field of fields) {
    mapping[field.key] = null
    for (const name of [field.label, field.key, ...(field.aliases ?? [])]) {
      const target = normalize(name)
      const column = columns.find(
        (item) => !used.has(item.index) && normalize(item.name) === target
      )
      if (!column) continue
      mapping[field.key] = column.index
      used.add(column.index)
      break
    }
  }
  return mapping
}

/* -------------------------------------------------------------------------------------------------
 * Converting and checking
 * -----------------------------------------------------------------------------------------------*/

const NUMERIC_DATE = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?:[T ,].*)?$/

/**
 * Whether dates such as 03/04/2026 start with the day or the month. "unclear" means the
 * column gives no clue; null means it has no dates written this way.
 */
export function detectDateOrder(values: string[]): DateOrder | "unclear" | null {
  let seen = false
  let first = 0
  let second = 0
  for (const value of values) {
    const match = NUMERIC_DATE.exec(value)
    if (!match) continue
    seen = true
    first = Math.max(first, Number(match[1]))
    second = Math.max(second, Number(match[2]))
  }
  if (!seen) return null
  if (first > 12 && second <= 12) return "dmy"
  if (second > 12 && first <= 12) return "mdy"
  return "unclear"
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

export function parseDate(text: string, order: DateOrder): string | null {
  const build = (year: number, month: number, day: number) => {
    const fullYear = year < 70 ? year + 2000 : year < 100 ? year + 1900 : year
    const date = new Date(Date.UTC(fullYear, month - 1, day))
    if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
    return date.toISOString().slice(0, 10)
  }
  const iso = /^(\d{4})[./-](\d{1,2})[./-](\d{1,2})(?:[T ].*)?$/.exec(text)
  if (iso) return build(Number(iso[1]), Number(iso[2]), Number(iso[3]))
  const numeric = NUMERIC_DATE.exec(text)
  if (numeric) {
    const [first, second, year] = [Number(numeric[1]), Number(numeric[2]), Number(numeric[3])]
    return order === "dmy" ? build(year, second, first) : build(year, first, second)
  }
  // "5 Mar 2026", "5-Mar-26" and "March 5, 2026".
  const dayFirst = /^(\d{1,2})[ -]([a-z]{3,9})\.?,?[ -](\d{4}|\d{2})$/i.exec(text)
  const monthFirst = /^([a-z]{3,9})\.? (\d{1,2}),? (\d{4})$/i.exec(text)
  const [day, name, year] = dayFirst
    ? [dayFirst[1], dayFirst[2], dayFirst[3]]
    : monthFirst
      ? [monthFirst[2], monthFirst[1], monthFirst[3]]
      : []
  const month = name ? MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1 : 0
  return month ? build(Number(year), month, Number(day)) : null
}

/** Accepts 1,234.50 and 1.234,50, currency symbols, and (500) for minus 500. */
export function parseNumber(text: string): number | null {
  let value = text.replace(/[\s\u00A0'’]|\p{Sc}/gu, "")
  const negative = /^\(.+\)$/.test(value)
  if (negative) value = value.slice(1, -1)
  const comma = value.lastIndexOf(",")
  const dot = value.lastIndexOf(".")
  if (comma >= 0 && dot >= 0) {
    const [group, decimal] = comma > dot ? [".", ","] : [",", "."]
    value = value.replaceAll(group, "").replace(decimal, ".")
  } else if (comma >= 0) {
    value = /^[+-]?\d{1,3}(,\d{3})+$/.test(value)
      ? value.replaceAll(",", "")
      : value.replace(",", ".")
  } else if (/^[+-]?\d{1,3}(\.\d{3}){2,}$/.test(value)) {
    value = value.replaceAll(".", "")
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(value)) return null
  return negative ? -Number(value) : Number(value)
}

const YES = new Set(["yes", "y", "true", "t", "1", "on"])
const NO = new Set(["no", "n", "false", "f", "0", "off"])

function convert(
  field: ImportField,
  text: string,
  order: DateOrder
): { value: ImportValue; issue?: string } {
  if (text === "") {
    return { value: null, issue: field.required ? `${field.label} is missing` : undefined }
  }
  switch (field.type) {
    case "number": {
      const value = parseNumber(text)
      return value === null ? { value, issue: "Not a number" } : { value }
    }
    case "date": {
      const value = parseDate(text, order)
      return value === null ? { value, issue: "Not a date" } : { value }
    }
    case "boolean": {
      const answer = text.toLowerCase()
      if (YES.has(answer)) return { value: true }
      return NO.has(answer) ? { value: false } : { value: null, issue: "Use yes or no" }
    }
    case "email":
      return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>.]{2,}$/.test(text)
        ? { value: text }
        : { value: null, issue: "Not an email address" }
    case "select": {
      const wanted = normalize(text)
      const option = field.options?.find((item) =>
        [item.value, item.label, ...(item.aliases ?? [])].some(
          (name) => name === text || (wanted !== "" && normalize(name) === wanted)
        )
      )
      return option ? { value: option.value } : { value: null, issue: "Not one of the choices" }
    }
    default:
      return { value: text }
  }
}

export interface CheckOptions {
  rows: SourceRow[]
  fields: ImportField[]
  mapping: Record<string, number | null>
  dateOrders?: Record<string, DateOrder>
  /** Corrected text, keyed by `editKey(row, field)`. */
  edits?: Record<string, string>
}

export const editKey = (row: number, field: string) => `${row}:${field}`

/** Converts and checks every row. Fields without a column come out as null. */
export function checkRows({
  rows,
  fields,
  mapping,
  dateOrders = {},
  edits = {},
}: CheckOptions): CheckedRow[] {
  const seen = new Map(
    fields.filter((field) => field.unique).map((field) => [field.key, new Map<string, number>()])
  )
  return rows.map(({ number, cells }) => {
    const text: Record<string, string> = {}
    const values: Record<string, ImportValue> = {}
    const issues: Record<string, string> = {}
    for (const field of fields) {
      const column = mapping[field.key] ?? null
      if (column === null) {
        values[field.key] = null
        continue
      }
      const cell = (edits[editKey(number, field.key)] ?? cells[column] ?? "").trim()
      const { value, issue } = convert(field, cell, dateOrders[field.key] ?? "mdy")
      text[field.key] = cell
      values[field.key] = value
      if (issue) issues[field.key] = issue
    }
    for (const field of fields) {
      const value = values[field.key]
      if (value === null || issues[field.key]) continue
      const earlier = seen.get(field.key)
      const identity = String(value).toLowerCase()
      const duplicate = earlier?.get(identity)
      if (duplicate !== undefined) issues[field.key] = `Same as row ${duplicate}`
      else earlier?.set(identity, number)
      const problem = duplicate === undefined ? field.validate?.(value, values) : undefined
      if (problem) issues[field.key] = problem
    }
    return { number, text, values, issues, valid: Object.keys(issues).length === 0 }
  })
}
