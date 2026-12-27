"use client"

import * as React from "react"
import {
  PipelineBoard,
  type PipelineDeal,
  type PipelineStage,
} from "@/components/ui/pipeline-board"

const stages: PipelineStage[] = [
  { id: "qualified", name: "Qualified", probability: 0.2 },
  { id: "demo", name: "Demo", probability: 0.4 },
  { id: "proposal", name: "Proposal", probability: 0.6 },
  { id: "negotiation", name: "Negotiation", probability: 0.8 },
  { id: "won", name: "Won", kind: "won" },
  { id: "lost", name: "Lost", kind: "lost" },
]

const maya = { name: "Maya Okafor" }
const jonas = { name: "Jonas Weber" }
const priya = { name: "Priya Nair" }

const deals: PipelineDeal[] = [
  {
    id: "d1",
    name: "Warehouse rollout",
    company: "Northwind Traders",
    stageId: "qualified",
    value: 48000,
    owner: maya,
    closeDate: "2027-02-12",
  },
  {
    id: "d2",
    name: "Starter plan for the support team",
    company: "Lumen Health",
    stageId: "qualified",
    value: 7200,
    owner: jonas,
    closeDate: "2027-01-29",
  },
  {
    id: "d3",
    name: "Annual renewal",
    company: "Brightside Co-op",
    stageId: "demo",
    value: 26500,
    owner: priya,
    closeDate: "2027-01-20",
    staleDays: 16,
  },
  {
    id: "d4",
    name: "Field sales pilot",
    company: "Harbor Freight Lines",
    stageId: "demo",
    value: 18000,
    owner: maya,
    closeDate: "2027-02-03",
  },
  {
    id: "d5",
    name: "Group contract, 4 regions",
    company: "Atlas Robotics",
    stageId: "proposal",
    value: 124000,
    owner: jonas,
    closeDate: "2026-12-18",
  },
  {
    id: "d6",
    name: "API access add-on",
    company: "Fern & Field",
    stageId: "proposal",
    value: 9600,
    owner: priya,
    closeDate: "2027-01-15",
  },
  {
    id: "d7",
    name: "Migration from spreadsheets",
    company: "Oakline Studio",
    stageId: "negotiation",
    value: 32000,
    owner: maya,
    closeDate: "2027-01-08",
  },
  {
    id: "d8",
    name: "Team plan",
    company: "Pixel Foundry",
    stageId: "won",
    value: 14400,
    owner: jonas,
  },
  {
    id: "d9",
    name: "Security review package",
    company: "Civic Bank",
    stageId: "won",
    value: 58000,
    owner: priya,
  },
]

export default function PipelineBoardPreview() {
  const [message, setMessage] = React.useState("")
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <PipelineBoard
        deals={deals}
        onAddDeal={(stage) => setMessage(`Open your new deal form for ${stage.name}.`)}
        onMove={async (move) => {
          await new Promise((resolve) => setTimeout(resolve, 600))
          // Shows what a rejected save looks like.
          if (move.dealId === "d9") throw new Error("Finance has locked this deal.")
        }}
        onOpenDeal={(deal) => setMessage(`Open ${deal.name}.`)}
        stages={stages}
        title="Sales pipeline"
        today="2026-12-27"
      />
      <p className="min-h-5 text-sm/5 text-muted-foreground">{message}</p>
    </div>
  )
}
