"use client"

import * as React from "react"
import { ArchiveIcon, MailIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ListDetail, ListDetailItem } from "@/components/ui/list-detail"
import { Textarea } from "@/components/ui/textarea"

interface Message {
  from: string
  at: string
  text: string
}

interface Conversation {
  id: string
  customer: string
  company: string
  subject: string
  time: string
  day: "Today" | "Yesterday" | "Last week"
  unread?: boolean
  urgent?: boolean
  messages: Message[]
}

const initial: Conversation[] = [
  {
    id: "export",
    customer: "Priya Raman",
    company: "Northwind",
    subject: "Export stops at 5,000 rows",
    time: "09:42",
    day: "Today",
    urgent: true,
    messages: [
      {
        from: "Priya Raman",
        at: "Today, 09:12",
        text: "Our monthly export finished early again. The file has exactly 5,000 rows, but the report shows 18,240 orders.\n\nWe send this to our accountant tomorrow morning. Is there a way to get the full file today?",
      },
      {
        from: "Sam from Support",
        at: "Today, 09:30",
        text: "Thanks for the detail, that helps. I can see the job on our side and it did stop at the row limit for scheduled exports. I'm checking whether we can lift it for your account.",
      },
      {
        from: "Priya Raman",
        at: "Today, 09:42",
        text: "That would be great. If it is easier, two files split by date would also work for us.",
      },
    ],
  },
  {
    id: "seats",
    customer: "Tom Akande",
    company: "Fabrikam",
    subject: "Adding 12 seats before renewal",
    time: "08:55",
    day: "Today",
    unread: true,
    messages: [
      {
        from: "Tom Akande",
        at: "Today, 08:55",
        text: "We have 12 people joining on the 4th and our plan renews on the 15th. Will we pay for the extra seats twice?",
      },
    ],
  },
  {
    id: "sso",
    customer: "Lena Vogt",
    company: "Adatum",
    subject: "Single sign-on keeps asking for a password",
    time: "08:10",
    day: "Today",
    messages: [
      {
        from: "Lena Vogt",
        at: "Today, 08:10",
        text: "Two people on my team are sent to the password page after they sign in with our identity provider. Everyone else is fine. Both joined last week.",
      },
    ],
  },
  {
    id: "invoice",
    customer: "Marcus Bell",
    company: "Tailspin",
    subject: "Invoice needs our new address",
    time: "17:20",
    day: "Yesterday",
    unread: true,
    messages: [
      {
        from: "Marcus Bell",
        at: "Yesterday, 17:20",
        text: "We moved offices in November. Can you reissue the December invoice with the new address? I have updated it in billing settings.",
      },
    ],
  },
  {
    id: "webhook",
    customer: "Yuki Tanaka",
    company: "Litware",
    subject: "Webhooks arrive twice",
    time: "14:03",
    day: "Yesterday",
    messages: [
      {
        from: "Yuki Tanaka",
        at: "Yesterday, 14:03",
        text: "Since Monday each order.created webhook reaches us two times, a few seconds apart, with the same ID. We can ignore the second one, but I wanted you to know.",
      },
    ],
  },
  ...[
    "Import finished with warnings",
    "Changing the workspace owner",
    "Is there a dark theme?",
    "Refund for unused month",
    "Two workspaces, one bill",
    "Print view cuts off a column",
  ].map(
    (subject, index): Conversation => ({
      id: `older-${index}`,
      customer: [
        "Nora Quinn",
        "Ivan Sokolov",
        "Amara Diallo",
        "Felix Braun",
        "Rosa Medina",
        "Owen Hart",
      ][index],
      company: ["Contoso", "Wingtip", "Proseware", "Fourth Coffee", "Lucerne", "Trey Research"][
        index
      ],
      subject,
      time: ["Fri", "Fri", "Thu", "Wed", "Tue", "Mon"][index],
      day: "Last week",
      messages: [
        {
          from: "Customer",
          at: "Last week",
          text: "Hello, I have a question about this. Could someone take a look when there is time? Thank you.",
        },
      ],
    })
  ),
]

export default function ListDetailPreview() {
  const [conversations, setConversations] = React.useState(initial)
  const [drafts, setDrafts] = React.useState<Record<string, string>>({})

  const update = (ids: string[], changes: Partial<Conversation>) =>
    setConversations((current) =>
      current.map((item) => (ids.includes(item.id) ? { ...item, ...changes } : item))
    )
  const archive = (ids: string[]) =>
    setConversations((current) => current.filter((item) => !ids.includes(item.id)))

  return (
    // The docs column is narrower than an app page. This leaves room for the wide layout.
    <div className="w-full md:[zoom:0.85]">
      <ListDetail
        bulkActions={(checked, clear) => (
          <>
            <Button
              aria-label="Mark as unread"
              onClick={() => {
                update(
                  checked.map((item) => item.id),
                  { unread: true }
                )
                clear()
              }}
              size="icon-sm"
              variant="ghost"
            >
              <MailIcon />
            </Button>
            <Button
              onClick={() => {
                archive(checked.map((item) => item.id))
                clear()
              }}
              size="sm"
              variant="ghost"
            >
              <ArchiveIcon />
              Archive
            </Button>
          </>
        )}
        defaultSelectedId="export"
        empty="All caught up"
        filters={[
          { id: "all", label: "All", match: () => true },
          { id: "unread", label: "Unread", match: (item) => Boolean(item.unread), showCount: true },
          { id: "urgent", label: "Urgent", match: (item) => Boolean(item.urgent) },
        ]}
        getLabel={(item) => `${item.subject}, ${item.customer}`}
        groupBy={(item) => item.day}
        items={conversations}
        listLabel="Conversations"
        onSelectedChange={(id) => {
          if (id) update([id], { unread: false })
        }}
        placeholder="Choose a conversation to read it"
        renderActions={(item) => (
          <>
            <Button onClick={() => archive([item.id])} variant="ghost">
              <ArchiveIcon />
              Archive
            </Button>
            <Button
              aria-label="Mark as unread"
              onClick={() => update([item.id], { unread: true })}
              size="icon"
              variant="ghost"
            >
              <MailIcon />
            </Button>
          </>
        )}
        renderDetail={(item) => (
          <article className="flex max-w-2xl flex-col gap-6 px-4 py-5 @3xl/split:px-6">
            <header className="flex flex-col gap-1">
              <h2 className="text-lg/6 font-semibold text-balance wrap-anywhere">{item.subject}</h2>
              <p className="text-sm/5 text-muted-foreground">
                {item.customer}, {item.company}
              </p>
            </header>
            {item.messages.map((message, index) => (
              <div className="flex flex-col gap-1.5" key={index}>
                <div className="flex flex-wrap items-baseline gap-x-2 text-sm/5">
                  <h3 className="font-medium">{message.from}</h3>
                  <span className="text-xs/4 text-muted-foreground">{message.at}</span>
                </div>
                <p className="text-sm/6 whitespace-pre-line text-pretty">{message.text}</p>
              </div>
            ))}
          </article>
        )}
        renderFooter={(item) => (
          <form
            className="flex flex-col gap-2 p-3 @3xl/split:p-4"
            onSubmit={(event) => {
              event.preventDefault()
              const text = drafts[item.id]?.trim()
              if (!text) return
              update([item.id], {
                messages: [...item.messages, { from: "You", at: "Just now", text }],
              })
              setDrafts((current) => ({ ...current, [item.id]: "" }))
            }}
          >
            <Textarea
              aria-label={`Reply to ${item.customer}`}
              className="min-h-16"
              onChange={(event) =>
                setDrafts((current) => ({ ...current, [item.id]: event.target.value }))
              }
              placeholder={`Reply to ${item.customer}`}
              size="sm"
              value={drafts[item.id] ?? ""}
            />
            <Button className="self-end" disabled={!drafts[item.id]?.trim()} type="submit">
              Send reply
            </Button>
          </form>
        )}
        renderItem={(item) => (
          <ListDetailItem
            badges={item.urgent ? <Badge variant="warning-outline">Urgent</Badge> : null}
            description={item.subject}
            meta={item.time}
            preview={item.messages.at(-1)?.text}
            title={item.customer}
            unread={item.unread}
          />
        )}
        searchText={(item) =>
          [item.customer, item.company, item.subject, ...item.messages.map((m) => m.text)].join(" ")
        }
      />
    </div>
  )
}
