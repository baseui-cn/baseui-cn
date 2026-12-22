#!/usr/bin/env node
/**
 * Adds the baseui-cn watermark to every component source file.
 *
 *   node scripts/watermark.mjs          apply the marks (safe to re-run)
 *   node scripts/watermark.mjs --check  fail if any file is missing a mark
 *
 * Files are discovered automatically: every source file of every entry in
 * scripts/registry-meta.mjs, plus every file in apps/www/components/ui.
 *
 * Two visible marks are added:
 *   1. A license header on line 1, which minifiers keep:
 *        /*! @license MIT | baseui-cn/button | https://baseui-cn.com *\/
 *   2. A data-bcn="<id>" attribute next to each data-slot attribute (JSX or
 *      props objects), and on the outer element of components that have no
 *      data-slot.
 *
 * Files that were Prettier-formatted stay formatted. Files with no element to
 * mark (for example icon sets) get the header only.
 */
import { readdir, readFile, writeFile } from "fs/promises"
import { basename, extname, join, relative } from "path"
import * as prettier from "prettier"
import ts from "typescript"
import { REGISTRY_DIR, REPO_ROOT, UI_DIR, componentMeta } from "./registry-meta.mjs"

const CHECK = process.argv.includes("--check")
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx"])
const HEADER_PATTERN = /^\/\*! @license [^\n]*?baseui-cn\/[^\n]*?\*\/\r?\n/

export function watermarkId(filePath) {
  return basename(filePath, extname(filePath))
}

export function watermarkHeader(id) {
  return `/*! @license MIT | baseui-cn/${id} | https://baseui-cn.com */`
}

function resolveSourceFilePath(sourcePath) {
  const normalizedPath = sourcePath.replaceAll("\\", "/")
  if (/^(apps|packages|scripts)\//.test(normalizedPath)) {
    return join(REPO_ROOT, ...normalizedPath.split("/"))
  }
  return join(UI_DIR, sourcePath)
}

async function discoverFiles() {
  const files = new Set()
  for (const meta of Object.values(componentMeta)) {
    for (const file of meta.files) files.add(resolveSourceFilePath(file.sourcePath))
  }
  for (const name of await readdir(UI_DIR)) {
    if (SOURCE_EXTENSIONS.has(extname(name))) files.add(join(UI_DIR, name))
  }
  return [...files].filter((file) => SOURCE_EXTENSIONS.has(extname(file))).sort()
}

function isComponentName(name) {
  return /^[A-Z]/.test(name)
}

function unwrap(node) {
  while (node && (ts.isParenthesizedExpression(node) || ts.isAsExpression(node))) {
    node = node.expression
  }
  return node
}

function componentFunctions(sourceFile) {
  const functions = []
  const fromInitializer = (init) => {
    init = unwrap(init)
    if (!init) return
    if (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) functions.push(init)
    else if (ts.isCallExpression(init)) {
      // React.forwardRef(...), React.memo(...), forwardRef(...)
      for (const arg of init.arguments) fromInitializer(arg)
    }
  }
  for (const statement of sourceFile.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name && statement.body) {
      if (isComponentName(statement.name.text)) functions.push(statement)
    } else if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name) && isComponentName(declaration.name.text)) {
          fromInitializer(declaration.initializer)
        }
      }
    }
  }
  return functions
}

function returnedJsx(fn) {
  const roots = []
  const add = (expression) => {
    const node = unwrap(expression)
    if (!node) return
    if (ts.isJsxElement(node)) roots.push(node.openingElement)
    else if (ts.isJsxSelfClosingElement(node)) roots.push(node)
  }
  if (!ts.isBlock(fn.body)) {
    add(fn.body)
    return roots
  }
  const visit = (node) => {
    if (ts.isFunctionLike(node)) return
    if (ts.isReturnStatement(node)) add(node.expression)
    ts.forEachChild(node, visit)
  }
  ts.forEachChild(fn.body, visit)
  return roots
}

function attributeName(attribute) {
  return ts.isJsxAttribute(attribute) ? attribute.name.getText() : null
}

function propertyName(property) {
  if (!ts.isPropertyAssignment(property)) return null
  const name = property.name
  return ts.isStringLiteral(name) || ts.isIdentifier(name) ? name.text : null
}

// Insert `text` before `node`, on its own line when `node` starts a line.
function insertBefore(source, node, text, sourceFile) {
  const start = node.getStart(sourceFile)
  const lineStart = source.lastIndexOf("\n", start - 1) + 1
  const indent = source.slice(lineStart, start)
  const separator = /^\s*$/.test(indent) ? `\n${indent}` : " "
  return { start, end: start, text: `${text}${separator}` }
}

function attributeEdits(source, sourceFile, id) {
  const edits = []
  const value = JSON.stringify(id)
  const marked = new Set()

  const markJsx = (element) => {
    if (marked.has(element)) return
    marked.add(element)
    const attributes = element.attributes.properties
    const existing = attributes.find((attribute) => attributeName(attribute) === "data-bcn")
    if (existing) {
      const initializer = existing.initializer
      if (!initializer || !ts.isStringLiteral(initializer) || initializer.text !== id) {
        edits.push({
          start: existing.getStart(sourceFile),
          end: existing.getEnd(),
          text: `data-bcn=${value}`,
        })
      }
      return
    }
    const slot = attributes.find((attribute) => attributeName(attribute) === "data-slot")
    const anchor = slot ?? attributes[0]
    if (anchor) edits.push(insertBefore(source, anchor, `data-bcn=${value}`, sourceFile))
    else {
      const end = element.tagName.getEnd()
      edits.push({ start: end, end, text: ` data-bcn=${value}` })
    }
  }

  const markObject = (object, slot) => {
    marked.add(object)
    const existing = object.properties.find((property) => propertyName(property) === "data-bcn")
    if (existing) {
      const initializer = existing.initializer
      if (!ts.isStringLiteral(initializer) || initializer.text !== id) {
        edits.push({
          start: existing.getStart(sourceFile),
          end: existing.getEnd(),
          text: `"data-bcn": ${value}`,
        })
      }
      return
    }
    edits.push(insertBefore(source, slot, `"data-bcn": ${value},`, sourceFile))
  }

  // 1. Every element or props object that already carries a data-slot.
  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      if (
        node.attributes.properties.some((attribute) => attributeName(attribute) === "data-slot")
      ) {
        markJsx(node)
      }
    } else if (ts.isObjectLiteralExpression(node)) {
      const slot = node.properties.find((property) => propertyName(property) === "data-slot")
      if (slot) markObject(node, slot)
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)

  // 2. The outer element of components with no data-slot. data-* props pass type
  //    checks on any element, and parts that render no DOM simply ignore them.
  //    Context providers and fragments are skipped.
  const slotMarked = [...marked]
  for (const fn of componentFunctions(sourceFile)) {
    if (slotMarked.some((node) => node.pos >= fn.pos && node.end <= fn.end)) continue
    for (const root of returnedJsx(fn)) {
      const tag = root.tagName.getText(sourceFile)
      if (!/^(React\.)?Fragment$|\.Provider$/.test(tag)) markJsx(root)
    }
  }

  return edits
}

function applyEdits(source, edits) {
  const sorted = [...edits].sort((a, b) => b.start - a.start)
  let output = source
  for (const edit of sorted) {
    output = output.slice(0, edit.start) + edit.text + output.slice(edit.end)
  }
  return output
}

export function watermarkSource(source, filePath) {
  const id = watermarkId(filePath)
  const header = watermarkHeader(id)
  let body = source.replace(HEADER_PATTERN, "")

  if (extname(filePath) === ".tsx") {
    const sourceFile = ts.createSourceFile(
      filePath,
      body,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    )
    body = applyEdits(body, attributeEdits(body, sourceFile, id))
  }

  return `${header}\n${body}`
}

function hasJsx(source, filePath) {
  if (extname(filePath) !== ".tsx") return false
  const sourceFile = ts.createSourceFile(
    filePath,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  let found = false
  const visit = (node) => {
    if (found) return
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) found = true
    else ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  return found
}

async function checkRegistryOutput() {
  const problems = []
  for (const name of await readdir(REGISTRY_DIR)) {
    if (!name.endsWith(".json") || name === "index.json") continue
    const entry = JSON.parse(await readFile(join(REGISTRY_DIR, name), "utf-8"))
    for (const file of entry.files ?? []) {
      if (!HEADER_PATTERN.test(file.content)) {
        problems.push(
          `${relative(REPO_ROOT, join(REGISTRY_DIR, name))}: ${file.path} has no header`
        )
      }
    }
  }
  return problems
}

// Keep Prettier-formatted files formatted; leave other files' style alone.
async function watermarkFile(source, filePath) {
  const output = watermarkSource(source, filePath)
  const options = { ...(await prettier.resolveConfig(filePath)), filepath: filePath }
  if (!(await prettier.check(source, options))) return output
  return prettier.format(output, options)
}

async function main() {
  const files = await discoverFiles()
  const problems = []
  let changed = 0

  for (const file of files) {
    const source = await readFile(file, "utf-8")
    const output = await watermarkFile(source, file)
    const label = relative(REPO_ROOT, file)

    if (!CHECK && hasJsx(output, file) && !output.includes("data-bcn")) {
      console.log(`- ${label}: header only, no element to mark`)
    }
    if (output === source) continue
    changed += 1
    if (CHECK) problems.push(`${label}: missing or outdated watermark`)
    else await writeFile(file, output)
  }

  if (CHECK) problems.push(...(await checkRegistryOutput()))

  if (problems.length > 0) {
    for (const problem of problems) console.error(`x ${problem}`)
    if (CHECK) console.error("\nRun `pnpm run watermark` and `pnpm run build:all` to fix.")
    process.exit(1)
  }

  console.log(
    CHECK
      ? `Watermark present in ${files.length} files.`
      : `Watermarked ${changed} of ${files.length} files.`
  )
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
