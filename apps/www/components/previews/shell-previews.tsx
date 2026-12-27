"use client"

import { DownloadIcon, PlayIcon, ReplyIcon } from "lucide-react"

import { AppShellBlock } from "@/components/ui/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChatShellBlock } from "@/components/ui/chat-shell"
import { CodeBlock } from "@/components/ui/code-block"
import { EditorShellBlock } from "@/components/ui/editor-shell"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { InboxShellBlock } from "@/components/ui/inbox-shell"
import { Input } from "@/components/ui/input"
import { Message, MessageBody, MessageContent } from "@/components/ui/message"
import { PortalShellBlock } from "@/components/ui/portal-shell"
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ui/prompt-input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SettingsShellBlock } from "@/components/ui/settings-shell"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const frame = "h-[36rem] w-full rounded-xl border border-border"

function AppShellInsetPreview() {
  return <AppShellBlock variant="inset" className={frame} />
}

function AppShellFloatingPreview() {
  return <AppShellBlock variant="floating" className={frame} />
}

function ChatShellPreview() {
  return (
    <ChatShellBlock className={frame}>
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4">
        <Message from="user">
          <MessageBody>
            <MessageContent>What still blocks the March release?</MessageContent>
          </MessageBody>
        </Message>
        <Message from="assistant">
          <MessageBody>
            <MessageContent>
              <p>Two things: the billing migration has no rollback, and the docs need a review.</p>
              <p>I would do the rollback first, because the launch date depends on it.</p>
            </MessageContent>
          </MessageBody>
        </Message>
      </div>
      <div className="sticky bottom-0 mx-auto w-full max-w-2xl bg-background px-4 pb-4">
        <PromptInput onSubmit={() => {}}>
          <PromptInputTextarea placeholder="Ask anything" />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </ChatShellBlock>
  )
}

function InboxShellPreview() {
  return (
    <InboxShellBlock
      className={frame}
      defaultSelectedId="1"
      actions={
        <Button variant="outline" size="sm">
          <ReplyIcon aria-hidden="true" />
          Reply
        </Button>
      }
    />
  )
}

const query = `select
  date_trunc('week', created_at) as week,
  sum(total) as revenue
from orders
group by 1
order by 1 desc;`

const revenue = [
  { week: "Dec 21", total: "$48,210" },
  { week: "Dec 14", total: "$45,980" },
  { week: "Dec 7", total: "$41,125" },
]

function EditorShellPreview() {
  return (
    <EditorShellBlock
      className={frame}
      treeLabel="Schema"
      inspectorLabel="Column"
      title="Weekly revenue"
      defaultExpandedIds={["public", "orders"]}
      defaultSelectedId="orders.total"
      actions={
        <Button size="sm">
          <PlayIcon aria-hidden="true" />
          Run
        </Button>
      }
      inspector={
        <div className="flex flex-col gap-4">
          <Field>
            <FieldLabel>Label</FieldLabel>
            <Input size="sm" defaultValue="Order total" />
          </Field>
          <Field>
            <FieldLabel>Format</FieldLabel>
            <Select
              defaultValue="currency"
              items={[
                { value: "currency", label: "Currency" },
                { value: "number", label: "Number" },
                { value: "percent", label: "Percent" },
              ]}
            >
              <SelectTrigger size="sm" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="currency">Currency</SelectItem>
                <SelectItem value="number">Number</SelectItem>
                <SelectItem value="percent">Percent</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
      }
    >
      <div className="flex flex-col gap-4 p-4">
        <CodeBlock code={query} language="sql" />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Week</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {revenue.map((row) => (
              <TableRow key={row.week}>
                <TableCell>{row.week}</TableCell>
                <TableCell className="text-right tabular-nums">{row.total}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </EditorShellBlock>
  )
}

const notificationSettings = [
  { title: "Mentions", description: "When someone mentions you in a comment.", on: true },
  { title: "Weekly digest", description: "A summary of your workspace, every Monday.", on: true },
  { title: "Product news", description: "New features, about once a month.", on: false },
]

function SettingsShellPreview() {
  return (
    <SettingsShellBlock className={frame} defaultActiveHref="/settings/notifications">
      <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
        {notificationSettings.map((setting) => (
          <Field key={setting.title} className="flex-row items-center justify-between gap-4 p-4">
            <div className="flex min-w-0 flex-col gap-0.5">
              <FieldLabel>{setting.title}</FieldLabel>
              <FieldDescription>{setting.description}</FieldDescription>
            </div>
            <Switch defaultChecked={setting.on} />
          </Field>
        ))}
      </div>
    </SettingsShellBlock>
  )
}

const documents = [
  { name: "Master services agreement", owner: "Sam Ortiz", status: "Signed" },
  { name: "Q4 performance report", owner: "Ada Park", status: "In review" },
  { name: "Data processing addendum", owner: "Lena Fischer", status: "Draft" },
]

function PortalDocuments() {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl/7 font-semibold">Documents</h1>
        <Button variant="outline" size="sm">
          <DownloadIcon aria-hidden="true" />
          Download all
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="max-sm:hidden">Owner</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((document) => (
            <TableRow key={document.name}>
              <TableCell className="font-medium">{document.name}</TableCell>
              <TableCell className="max-sm:hidden">{document.owner}</TableCell>
              <TableCell>
                <Badge variant="outline">{document.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  )
}

function PortalShellPreview() {
  return (
    <PortalShellBlock className={frame} defaultActiveHref="/documents">
      <PortalDocuments />
    </PortalShellBlock>
  )
}

function PortalShellRolePreview() {
  return (
    <PortalShellBlock className={frame} defaultActiveHref="/documents" role="Finance">
      <PortalDocuments />
    </PortalShellBlock>
  )
}

export const shellPreviewMap: Record<string, React.ComponentType> = {
  "app-shell-inset-demo": AppShellInsetPreview,
  "app-shell-floating-demo": AppShellFloatingPreview,
  "chat-shell": ChatShellPreview,
  "chat-shell-demo": ChatShellPreview,
  "inbox-shell": InboxShellPreview,
  "inbox-shell-demo": InboxShellPreview,
  "editor-shell": EditorShellPreview,
  "editor-shell-demo": EditorShellPreview,
  "settings-shell": SettingsShellPreview,
  "settings-shell-demo": SettingsShellPreview,
  "portal-shell": PortalShellPreview,
  "portal-shell-demo": PortalShellPreview,
  "portal-shell-role-demo": PortalShellRolePreview,
}
