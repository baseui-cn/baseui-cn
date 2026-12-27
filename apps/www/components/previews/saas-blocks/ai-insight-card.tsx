"use client"

import * as React from "react"
import { type AiInsight, AiInsightCard } from "@/components/ui/ai-insight-card"

const sources = [
  {
    id: "email",
    title: "Re: Renewal terms",
    detail: "Email from Dana Reyes, Dec 22",
    excerpt:
      "The three-year option looks good. Can you confirm the price holds if we add 20 seats?",
    href: "#email",
  },
  {
    id: "call",
    title: "Call with Dana Reyes",
    detail: "Call, Dec 18",
    excerpt: "Budget is approved for next year. Legal needs the data processing terms first.",
    href: "#call",
  },
]

const dealInsight: AiInsight = {
  summary:
    "Lumen Health is close to renewing for three years, and the budget is approved. [2]\n\n- Dana wants the price confirmed for 20 more seats. [1]\n- Legal is waiting for the data processing terms. [2]\n- An invented source is left out. [9]",
  sources,
  updated: "5 minutes ago",
  action: {
    id: "reply",
    suggestion: "Reply to Dana with the price for 60 seats and attach the data processing terms.",
    label: "Send email",
    doneLabel: "Email sent",
    draft:
      "Hi Dana,\n\nYes, the price per seat stays the same with 20 more seats. I’ve attached the data processing terms for your legal team.\n\nMaya",
  },
}

const reportInsight: AiInsight = {
  summary: "Won revenue is up 22% on last month, mostly from two large renewals. [1]",
  sources: [{ id: "r", title: "Won deals, December", detail: "Report", href: "#report" }],
  updated: "yesterday",
  stale: "3 deals changed",
  action: {
    id: "task",
    suggestion: "Check the four deals that have had no activity for two weeks.",
    label: "Create task",
    doneLabel: "Task created",
  },
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function AiInsightCardPreview() {
  const [insight, setInsight] = React.useState<AiInsight>()
  const [streaming, setStreaming] = React.useState(false)

  const stream = async () => {
    await wait(700)
    setStreaming(true)
    const words = dealInsight.summary.split(/(?<=\s)/)
    for (let count = 1; count <= words.length; count += 3) {
      setInsight({ sources, summary: words.slice(0, count).join("") })
      await wait(40)
    }
    setInsight(dealInsight)
    setStreaming(false)
  }

  return (
    <div className="grid w-full max-w-4xl items-start gap-4 md:grid-cols-2">
      <AiInsightCard
        insight={dealInsight}
        onAction={() => wait(700)}
        onDismissAction={() => {}}
        onFeedback={() => wait(300)}
        onGenerate={() => wait(900)}
      />
      <div className="grid gap-4">
        <AiInsightCard
          insight={reportInsight}
          onAction={async () => {
            await wait(500)
            throw new Error("The task was not created. Try again.")
          }}
          onDismissAction={() => {}}
          onFeedback={() => wait(300)}
          onGenerate={async () => {
            await wait(700)
            throw new Error("The summary could not be written. Try again in a minute.")
          }}
          title="This month"
        />
        <AiInsightCard
          insight={insight}
          onAction={() => wait(700)}
          onGenerate={stream}
          status={streaming ? "streaming" : "ready"}
          title="Deal summary"
        />
      </div>
    </div>
  )
}
