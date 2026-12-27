"use client"

import * as React from "react"
import { BellIcon, BuildingIcon, KeyRoundIcon, UserIcon, UsersIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  ApiKeySettings,
  DangerZone,
  MembersSettings,
  NotificationSettings,
  type SettingsApiKey,
  SettingsField,
  SettingsForm,
  SettingsLayout,
  type SettingsMember,
  SettingsSection,
} from "@/components/ui/settings-pages"
import { Textarea } from "@/components/ui/textarea"

const groups = [
  {
    label: "You",
    items: [
      { id: "profile", label: "Profile", icon: <UserIcon /> },
      { id: "notifications", label: "Notifications", icon: <BellIcon /> },
    ],
  },
  {
    label: "Workspace",
    items: [
      { id: "general", label: "General", icon: <BuildingIcon /> },
      { id: "members", label: "Members", icon: <UsersIcon /> },
      { id: "keys", label: "API keys", icon: <KeyRoundIcon /> },
    ],
  },
]

const roles = [
  { id: "owner", label: "Owner", description: "Everything, including billing and deleting." },
  { id: "admin", label: "Admin", description: "Manages people and settings, but not billing." },
  { id: "member", label: "Member", description: "Works with records, but not with settings." },
]

const wait = () => new Promise((resolve) => setTimeout(resolve, 700))

export default function SettingsPagesPreview() {
  const [page, setPage] = React.useState("members")
  const [profile, setProfile] = React.useState({
    name: "Maya Okafor",
    email: "maya@northwind.example",
    bio: "",
  })
  const [workspace, setWorkspace] = React.useState({ name: "Northwind", slug: "northwind" })
  const [members, setMembers] = React.useState<SettingsMember[]>([
    { id: "1", name: "Maya Okafor", email: "maya@northwind.example", role: "owner", you: true },
    { id: "2", name: "Jonas Weber", email: "jonas@northwind.example", role: "admin" },
    { id: "3", name: "Priya Nair", email: "priya@northwind.example", role: "member" },
    { id: "4", email: "sam@northwind.example", role: "member", pending: true },
  ])
  const [keys, setKeys] = React.useState<SettingsApiKey[]>([
    {
      id: "1",
      name: "Website form",
      prefix: "nw_live_8c1f",
      scope: "Read and write",
      created: "Oct 4, 2026",
      lastUsed: "today",
    },
    {
      id: "2",
      name: "Reporting export",
      prefix: "nw_live_02de",
      scope: "Read only",
      created: "Aug 19, 2026",
    },
  ])
  const [notifications, setNotifications] = React.useState<Record<string, string[]>>({
    mentions: ["app", "email"],
    assigned: ["app"],
    digest: ["email"],
    security: ["app", "email"],
  })

  return (
    <SettingsLayout className="max-w-4xl" current={page} groups={groups} onNavigate={setPage}>
      {page === "profile" ? (
        <SettingsSection description="How others in your workspace see you." title="Profile">
          <SettingsForm
            onSave={async (next) => {
              await wait()
              if (next.email === "taken@example.com")
                throw new Error("Another account uses this email address.")
              setProfile(next)
            }}
            validate={(next) => ({
              name: next.name.trim() ? undefined : "Enter your name.",
              email: /^\S+@\S+\.\S+$/.test(next.email)
                ? undefined
                : "Enter an email address like name@example.com.",
            })}
            values={profile}
          >
            {({ values, errors, set }) => (
              <>
                <SettingsField error={errors.name} label="Name">
                  {(control) => (
                    <Input
                      {...control}
                      autoComplete="name"
                      onChange={(event) => set("name", event.target.value)}
                      value={values.name}
                    />
                  )}
                </SettingsField>
                <SettingsField
                  description="You sign in with this address."
                  error={errors.email}
                  label="Email"
                >
                  {(control) => (
                    <Input
                      {...control}
                      autoComplete="email"
                      onChange={(event) => set("email", event.target.value)}
                      type="email"
                      value={values.email}
                    />
                  )}
                </SettingsField>
                <SettingsField label="About you (optional)">
                  {(control) => (
                    <Textarea
                      {...control}
                      onChange={(event) => set("bio", event.target.value)}
                      rows={3}
                      value={values.bio}
                    />
                  )}
                </SettingsField>
              </>
            )}
          </SettingsForm>
        </SettingsSection>
      ) : page === "general" ? (
        <>
          <SettingsSection title="General">
            <SettingsForm
              onSave={async (next) => {
                await wait()
                setWorkspace(next)
              }}
              validate={(next) => ({
                name: next.name.trim() ? undefined : "Enter a name.",
                slug: /^[a-z0-9-]+$/.test(next.slug)
                  ? undefined
                  : "Use only lowercase letters, numbers and dashes.",
              })}
              values={workspace}
            >
              {({ values, errors, set }) => (
                <>
                  <SettingsField error={errors.name} label="Workspace name">
                    {(control) => (
                      <Input
                        {...control}
                        onChange={(event) => set("name", event.target.value)}
                        value={values.name}
                      />
                    )}
                  </SettingsField>
                  <SettingsField
                    description={`app.example.com/${values.slug}`}
                    error={errors.slug}
                    label="Address"
                  >
                    {(control) => (
                      <Input
                        {...control}
                        onChange={(event) => set("slug", event.target.value)}
                        value={values.slug}
                      />
                    )}
                  </SettingsField>
                </>
              )}
            </SettingsForm>
          </SettingsSection>
          <DangerZone
            actions={[
              {
                id: "delete",
                title: "Delete this workspace",
                description: "All records, files and members are removed for good.",
                label: "Delete workspace",
                confirmText: workspace.name,
                onConfirm: async () => {
                  await wait()
                  throw new Error("Cancel your plan before you delete the workspace.")
                },
              },
            ]}
          />
        </>
      ) : page === "members" ? (
        <MembersSettings
          description={`${members.length} of 10 seats used.`}
          members={members}
          onInvite={async ({ emails, role }) => {
            await wait()
            setMembers((list) => [
              ...list,
              ...emails.map((email) => ({ id: email, email, role, pending: true })),
            ])
          }}
          onRemove={async (member) => {
            await wait()
            setMembers((list) => list.filter((item) => item.id !== member.id))
          }}
          onResendInvite={wait}
          onRoleChange={async (member, role) => {
            await wait()
            if (role === "owner") throw new Error("Only one owner is allowed on your plan.")
            setMembers((list) =>
              list.map((item) => (item.id === member.id ? { ...item, role } : item))
            )
          }}
          roles={roles}
        />
      ) : page === "keys" ? (
        <ApiKeySettings
          keys={keys}
          onCreate={async ({ name, scope }) => {
            await wait()
            const secret = `nw_example_${crypto.randomUUID().replaceAll("-", "")}`
            setKeys((list) => [
              {
                id: secret,
                name,
                prefix: secret.slice(0, 15),
                scope: scope === "read" ? "Read only" : "Read and write",
                created: "today",
              },
              ...list,
            ])
            return secret
          }}
          onRevoke={async (key) => {
            await wait()
            setKeys((list) => list.filter((item) => item.id !== key.id))
          }}
          scopes={[
            { id: "read", label: "Read only" },
            { id: "write", label: "Read and write" },
          ]}
        />
      ) : (
        <NotificationSettings
          channels={[
            { id: "app", label: "In app" },
            { id: "email", label: "Email" },
          ]}
          onChange={async (next) => {
            await wait()
            if (next.digest.length === 0) throw new Error("Your choice was not saved. Try again.")
            setNotifications(next)
          }}
          topics={[
            { id: "mentions", label: "Mentions", description: "Someone writes @you." },
            { id: "assigned", label: "Assigned to you", description: "You become the owner." },
            { id: "digest", label: "Weekly summary", description: "Every Monday morning." },
            {
              id: "security",
              label: "Security",
              description: "New sign-ins and access changes.",
              required: true,
            },
          ]}
          value={notifications}
        />
      )}
    </SettingsLayout>
  )
}
