/*! @license MIT | baseui-cn/settings-pages | https://baseui-cn.com */
"use client"

/**
 * Settings Pages: the settings area of a SaaS app. A navigation that becomes a
 * menu on phones, forms with a save bar, and ready pages for members and roles,
 * API keys, notifications and the danger zone.
 *
 *   <SettingsLayout groups={groups} current="members" onNavigate={setPage}>
 *     <MembersSettings members={members} roles={roles} onInvite={invite} />
 *   </SettingsLayout>
 *
 * Callbacks may return a promise. The control stays busy while it is pending, and
 * the error's message is shown if it rejects.
 */

import * as React from "react"
import {
  CheckIcon,
  CopyIcon,
  EllipsisIcon,
  KeyRoundIcon,
  PlusIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

/* -------------------------------------------------------------------------------------------------
 * Layout
 * -----------------------------------------------------------------------------------------------*/

export interface SettingsNavItem {
  id: string
  label: string
  icon?: React.ReactNode
  /** Makes the item a link. Without it, only `onNavigate` runs. */
  href?: string
}

export interface SettingsLayoutProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: string
  groups: { label: string; items: SettingsNavItem[] }[]
  current: string
  /** Runs for a plain click or a choice in the phone menu. Use it with your router. */
  onNavigate: (id: string) => void
}

export function SettingsLayout({
  title = "Settings",
  groups,
  current,
  onNavigate,
  children,
  className,
  ...props
}: SettingsLayoutProps) {
  const items = groups.flatMap((group) => group.items)
  return (
    <div
      className={cn("@container w-full min-w-0", className)}
      data-bcn="settings-pages"
      data-slot="settings-pages"
      {...props}
    >
      <div className="flex flex-col gap-6 @3xl:flex-row @3xl:gap-10">
        <div className="shrink-0 @3xl:w-48">
          <h1 className="text-xl/7 font-semibold @3xl:px-2.5">{title}</h1>
          <div className="mt-3 @3xl:hidden">
            <Select
              items={items.map((item) => ({ value: item.id, label: item.label }))}
              onValueChange={(next) => next && onNavigate(next)}
              value={current}
            >
              <SelectTrigger aria-label={`${title} page`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <nav aria-label={title} className="mt-4 hidden flex-col gap-5 @3xl:flex">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="px-2.5 pb-1 text-xs/4.5 text-muted-foreground">{group.label}</p>
                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <NavLink active={item.id === current} item={item} onNavigate={onNavigate} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-10">{children}</div>
      </div>
    </div>
  )
}

interface NavLinkProps {
  item: SettingsNavItem
  active: boolean
  onNavigate: (id: string) => void
}

function NavLink({ item, active, onNavigate }: NavLinkProps) {
  const shared = {
    "aria-current": active ? ("page" as const) : undefined,
    className:
      "flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-start text-sm/5 text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0 [@media(hover:hover)]:hover:text-foreground",
    children: (
      <>
        {item.icon}
        {item.label}
      </>
    ),
  }
  if (!item.href)
    return (
      <button
        data-bcn="settings-pages"
        {...shared}
        onClick={() => onNavigate(item.id)}
        type="button"
      />
    )
  return (
    <a
      data-bcn="settings-pages"
      {...shared}
      href={item.href}
      onClick={(event) => {
        // Leave new tabs and windows to the browser.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        onNavigate(item.id)
      }}
    >
      {shared.children}
    </a>
  )
}

export interface SettingsSectionProps {
  title: string
  description?: string
  /** At the end of the heading row, such as an Invite button. */
  action?: React.ReactNode
  children: React.ReactNode
}

export function SettingsSection({ title, description, action, children }: SettingsSectionProps) {
  const id = React.useId()
  return (
    <section data-bcn="settings-pages" aria-labelledby={id} className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base/6 font-semibold" id={id}>
            {title}
          </h2>
          {description ? <p className="text-sm/5 text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Form with a save bar
 * -----------------------------------------------------------------------------------------------*/

export interface SettingsFormProps<TValues extends object> {
  /** The saved values. The form starts from these and goes back to them on Reset. */
  values: TValues
  onSave: (values: TValues) => void | Promise<unknown>
  /** Return messages by field name. */
  validate?: (values: TValues) => Partial<Record<keyof TValues, string>>
  children: (form: {
    values: TValues
    errors: Partial<Record<keyof TValues, string>>
    set: <K extends keyof TValues>(name: K, value: TValues[K]) => void
  }) => React.ReactNode
}

export function SettingsForm<TValues extends object>({
  values: saved,
  onSave,
  validate,
  children,
}: SettingsFormProps<TValues>) {
  const form = React.useRef<HTMLFormElement>(null)
  const [changes, setChanges] = React.useState<Partial<TValues>>({})
  const [errors, setErrors] = React.useState<Partial<Record<keyof TValues, string>>>({})
  const [status, setStatus] = React.useState<"idle" | "saving" | "saved">("idle")
  const [error, setError] = React.useState<string | null>(null)
  const values = { ...saved, ...changes }
  const dirty = (Object.keys(changes) as (keyof TValues)[]).some(
    (key) => values[key] !== saved[key]
  )

  const submit = async () => {
    if (!dirty || status === "saving") return
    const found = validate?.(values) ?? {}
    setErrors(found)
    if (Object.values(found).some(Boolean)) {
      requestAnimationFrame(() =>
        form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()
      )
      return
    }
    setStatus("saving")
    setError(null)
    try {
      await onSave(values)
      setStatus("saved")
      setChanges({})
    } catch (cause) {
      setStatus("idle")
      setError(messageOf(cause))
    }
  }

  return (
    <form
      data-bcn="settings-pages"
      className="flex max-w-md flex-col gap-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void submit()
      }}
      ref={form}
    >
      {children({
        values,
        errors,
        set: (name, value) => {
          setChanges((current) => ({ ...current, [name]: value }))
          setErrors((current) => ({ ...current, [name]: undefined }))
          setStatus("idle")
        },
      })}
      <div className="flex min-h-9 flex-wrap items-center gap-2">
        <Button disabled={!dirty} loading={status === "saving"} type="submit">
          Save changes
        </Button>
        {dirty && status !== "saving" ? (
          <Button
            onClick={() => {
              setChanges({})
              setErrors({})
              setError(null)
            }}
            variant="ghost"
          >
            Reset
          </Button>
        ) : null}
        <p aria-live="polite" className="text-sm/5 text-muted-foreground">
          {status === "saved" && !dirty ? "Saved" : ""}
        </p>
        {error ? <ErrorText>{error}</ErrorText> : null}
      </div>
    </form>
  )
}

export interface SettingsFieldProps {
  label: string
  description?: string
  error?: string
  /** Pass the control as a function to connect it to its label and messages. */
  children: (control: {
    id: string
    "aria-describedby"?: string
    "aria-invalid"?: true
  }) => React.ReactNode
}

export function SettingsField({ label, description, error, children }: SettingsFieldProps) {
  const id = React.useId()
  const describedBy = [description && `${id}-description`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ")
  return (
    <div data-bcn="settings-pages" className="flex flex-col gap-1.5">
      <label className="text-sm/5 font-medium" htmlFor={id}>
        {label}
      </label>
      {children({
        id,
        "aria-describedby": describedBy || undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {description ? (
        <p className="text-xs/4.5 text-muted-foreground" id={`${id}-description`}>
          {description}
        </p>
      ) : null}
      {error ? (
        <p className="text-xs/4.5 text-destructive" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Members
 * -----------------------------------------------------------------------------------------------*/

export interface SettingsRole {
  id: string
  label: string
  description?: string
}

export interface SettingsMember {
  id: string
  name?: string
  email: string
  image?: string
  /** The id of one of `roles`. */
  role: string
  /** Invited, but hasn't joined yet. */
  pending?: boolean
  /** Marks the reader, who can't change their own role or remove themselves here. */
  you?: boolean
  /** The last owner, for example: shown without controls. */
  locked?: boolean
}

export interface MembersSettingsProps {
  members: SettingsMember[]
  roles: SettingsRole[]
  /** Leave these out for people who may only look. */
  onInvite?: (invite: { emails: string[]; role: string }) => void | Promise<unknown>
  onRoleChange?: (member: SettingsMember, role: string) => void | Promise<unknown>
  onRemove?: (member: SettingsMember) => void | Promise<unknown>
  onResendInvite?: (member: SettingsMember) => void | Promise<unknown>
  /** Such as "3 of 5 seats used." */
  description?: string
}

export function MembersSettings({
  members,
  roles,
  onInvite,
  onRoleChange,
  onRemove,
  onResendInvite,
  description,
}: MembersSettingsProps) {
  const [inviting, setInviting] = React.useState(false)
  const [removing, setRemoving] = React.useState<SettingsMember | null>(null)
  const { busy, error, notice, run } = useAction()

  return (
    <SettingsSection
      data-bcn="settings-pages"
      action={
        onInvite ? (
          <Button onClick={() => setInviting(true)}>
            <PlusIcon aria-hidden />
            Invite people
          </Button>
        ) : null
      }
      description={description}
      title="Members"
    >
      {error ? <ErrorText>{error}</ErrorText> : null}
      <p aria-live="polite" className="sr-only">
        {notice}
      </p>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {members.map((member) => {
          const name = member.name ?? member.email
          const role = roles.find((item) => item.id === member.role)
          const fixed = member.you || member.locked
          const canRemove = onRemove && !fixed
          return (
            <li
              aria-busy={busy === member.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-sm/5"
              key={member.id}
            >
              <span aria-hidden className="inline-flex">
                <Avatar size="sm">
                  {member.image ? <AvatarImage alt="" src={member.image} /> : null}
                  <AvatarFallback>{initials(name)}</AvatarFallback>
                </Avatar>
              </span>
              <div className="min-w-32 flex-1">
                <p className="flex items-center gap-2 font-medium">
                  <span className="truncate">{name}</span>
                  {member.you ? <Badge variant="secondary">You</Badge> : null}
                  {member.pending ? <Badge variant="warning-outline">Invited</Badge> : null}
                </p>
                {member.name ? (
                  <p className="truncate text-muted-foreground">{member.email}</p>
                ) : null}
              </div>
              <div className="ms-auto flex items-center gap-1">
                {onRoleChange && !fixed ? (
                  <Select
                    disabled={busy === member.id}
                    items={roles.map((item) => ({ value: item.id, label: item.label }))}
                    onValueChange={(next) => {
                      if (!next || next === member.role) return
                      const label = roles.find((item) => item.id === next)?.label
                      void run(
                        member.id,
                        () => onRoleChange(member, next),
                        `${name} is now ${label}.`
                      )
                    }}
                    value={member.role}
                  >
                    <SelectTrigger aria-label={`Role of ${name}`} className="w-28" size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="px-2.5 text-muted-foreground">{role?.label ?? member.role}</span>
                )}
                {canRemove || (onResendInvite && member.pending) ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          aria-label={`Options for ${name}`}
                          disabled={busy === member.id}
                          size="icon-sm"
                          variant="ghost"
                        />
                      }
                    >
                      <EllipsisIcon aria-hidden />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onResendInvite && member.pending ? (
                        <DropdownMenuItem
                          onClick={() =>
                            void run(
                              member.id,
                              () => onResendInvite(member),
                              `Invite sent to ${member.email} again.`
                            )
                          }
                        >
                          Send invite again
                        </DropdownMenuItem>
                      ) : null}
                      {canRemove ? (
                        <DropdownMenuItem onClick={() => setRemoving(member)} variant="destructive">
                          {member.pending ? "Cancel invite" : "Remove from workspace"}
                        </DropdownMenuItem>
                      ) : null}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
      {onInvite ? (
        <InviteDialog
          existing={members.map((member) => member.email.toLowerCase())}
          onClose={() => setInviting(false)}
          onInvite={onInvite}
          open={inviting}
          roles={roles}
        />
      ) : null}
      <ConfirmDialog
        confirmLabel={removing?.pending ? "Cancel invite" : "Remove"}
        description={
          removing?.pending
            ? "The link in their email stops working."
            : "They lose access right away. What they made stays."
        }
        dismissLabel="Keep"
        onClose={() => setRemoving(null)}
        onConfirm={async () => removing && onRemove?.(removing)}
        open={removing !== null}
        title={
          removing?.pending
            ? `Cancel the invite to ${removing.email}?`
            : `Remove ${removing?.name ?? removing?.email}?`
        }
      />
    </SettingsSection>
  )
}

interface InviteDialogProps {
  open: boolean
  roles: SettingsRole[]
  existing: string[]
  onInvite: NonNullable<MembersSettingsProps["onInvite"]>
  onClose: () => void
}

function InviteDialog({ open, roles, existing, onInvite, onClose }: InviteDialogProps) {
  const [text, setText] = React.useState("")
  const [role, setRole] = React.useState(roles.at(-1)?.id ?? "")
  const [problem, setProblem] = React.useState<string>()
  const { busy, error, clear, run } = useAction()
  const input = React.useRef<HTMLTextAreaElement>(null)
  const close = () => {
    setText("")
    setProblem(undefined)
    clear()
    onClose()
  }

  const submit = async () => {
    const emails = [
      ...new Set(
        text
          .toLowerCase()
          .split(/[\s,;]+/)
          .filter(Boolean)
      ),
    ]
    const invalid = emails.filter((email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    const known = emails.filter((email) => existing.includes(email))
    const message = !emails.length
      ? "Enter at least one email address."
      : invalid.length
        ? `Check ${invalid.join(", ")}. An address looks like name@example.com.`
        : known.length
          ? `${known.join(", ")} ${known.length === 1 ? "is" : "are"} already here or invited.`
          : undefined
    setProblem(message)
    if (message) return input.current?.focus()
    if (await run("invite", () => onInvite({ emails, role }))) close()
  }

  return (
    <Dialog
      data-bcn="settings-pages"
      onOpenChange={(next) => !next && !busy && close()}
      open={open}
    >
      <DialogContent>
        <form
          className="contents"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            if (!busy) void submit()
          }}
        >
          <DialogHeader>
            <DialogTitle>Invite people</DialogTitle>
            <DialogDescription>They get an email with a link to join.</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4 pb-1">
            <SettingsField
              description="Separate several with a comma or a new line."
              error={problem}
              label="Email addresses"
            >
              {(control) => (
                <Textarea
                  {...control}
                  autoCapitalize="off"
                  onChange={(event) => {
                    setText(event.target.value)
                    setProblem(undefined)
                  }}
                  ref={input}
                  rows={2}
                  spellCheck={false}
                  value={text}
                />
              )}
            </SettingsField>
            <SettingsField
              description={roles.find((item) => item.id === role)?.description}
              label="Role"
            >
              {(control) => (
                <Select
                  items={roles.map((item) => ({ value: item.id, label: item.label }))}
                  onValueChange={(next) => next && setRole(next)}
                  value={role}
                >
                  <SelectTrigger {...control} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </SettingsField>
            {error ? <ErrorText>{error}</ErrorText> : null}
          </DialogBody>
          <DialogFooter>
            <Button disabled={busy !== null} onClick={close} variant="outline">
              Cancel
            </Button>
            <Button loading={busy !== null} type="submit">
              Send invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------------------------------------------------------------------------------------
 * API keys
 * -----------------------------------------------------------------------------------------------*/

export interface SettingsApiKey {
  id: string
  name: string
  /** The start of the key, such as "sk_live_4f2a". Never send the whole key back. */
  prefix: string
  /** Such as "Read and write". */
  scope?: string
  /** Already formatted, such as "Dec 2, 2026". */
  created: string
  lastUsed?: string
}

export interface ApiKeySettingsProps {
  keys: SettingsApiKey[]
  scopes?: { id: string; label: string }[]
  /** Creates the key and returns its secret, which is shown once. */
  onCreate?: (key: { name: string; scope?: string }) => Promise<string>
  onRevoke?: (key: SettingsApiKey) => void | Promise<unknown>
  description?: string
}

export function ApiKeySettings({
  keys,
  scopes,
  onCreate,
  onRevoke,
  description = "Keys let your own code use the API. Treat them like passwords.",
}: ApiKeySettingsProps) {
  const [creating, setCreating] = React.useState(false)
  const [revoking, setRevoking] = React.useState<SettingsApiKey | null>(null)
  return (
    <SettingsSection
      data-bcn="settings-pages"
      action={
        onCreate ? (
          <Button onClick={() => setCreating(true)}>
            <PlusIcon aria-hidden />
            Create key
          </Button>
        ) : null
      }
      description={description}
      title="API keys"
    >
      {keys.length ? (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {keys.map((key) => (
            <li className="flex items-center gap-3 px-4 py-3 text-sm/5" key={key.id}>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{key.name}</p>
                <p className="flex flex-wrap gap-x-3 text-muted-foreground">
                  <code className="text-xs/5">{key.prefix}…</code>
                  {key.scope ? <span>{key.scope}</span> : null}
                  <span>Created {key.created}</span>
                  <span>{key.lastUsed ? `Last used ${key.lastUsed}` : "Never used"}</span>
                </p>
              </div>
              {onRevoke ? (
                <Button
                  aria-label={`Revoke ${key.name}`}
                  onClick={() => setRevoking(key)}
                  size="sm"
                  variant="outline"
                >
                  Revoke
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm/5 text-muted-foreground">
          <KeyRoundIcon aria-hidden className="size-5" />
          No keys yet.
        </div>
      )}
      {onCreate ? (
        <CreateKeyDialog
          onClose={() => setCreating(false)}
          onCreate={onCreate}
          open={creating}
          scopes={scopes}
        />
      ) : null}
      <ConfirmDialog
        confirmLabel="Revoke key"
        description="Anything that still uses it stops working right away. This can’t be undone."
        dismissLabel="Keep"
        onClose={() => setRevoking(null)}
        onConfirm={async () => revoking && onRevoke?.(revoking)}
        open={revoking !== null}
        title={`Revoke ${revoking?.name}?`}
      />
    </SettingsSection>
  )
}

interface CreateKeyDialogProps {
  open: boolean
  scopes?: ApiKeySettingsProps["scopes"]
  onCreate: NonNullable<ApiKeySettingsProps["onCreate"]>
  onClose: () => void
}

function CreateKeyDialog({ open, scopes, onCreate, onClose }: CreateKeyDialogProps) {
  const [name, setName] = React.useState("")
  const [scope, setScope] = React.useState(scopes?.[0]?.id)
  const [problem, setProblem] = React.useState<string>()
  const [secret, setSecret] = React.useState<string | null>(null)
  const { busy, error, clear, run } = useAction()
  const input = React.useRef<HTMLInputElement>(null)

  const submit = async () => {
    if (!name.trim()) {
      setProblem("Enter a name, such as the app that will use the key.")
      return input.current?.focus()
    }
    await run("create", async () => setSecret(await onCreate({ name: name.trim(), scope })))
  }

  return (
    <Dialog
      // The secret can't be shown again, so a stray click outside must not lose it.
      data-bcn="settings-pages"
      disablePointerDismissal={secret !== null}
      onOpenChange={(next) => !next && !busy && onClose()}
      onOpenChangeComplete={(next) => {
        if (next) return
        setName("")
        setSecret(null)
        setProblem(undefined)
        clear()
      }}
      open={open}
    >
      <DialogContent>
        {secret === null ? (
          <form
            className="contents"
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              if (!busy) void submit()
            }}
          >
            <DialogHeader>
              <DialogTitle>Create an API key</DialogTitle>
            </DialogHeader>
            <DialogBody className="flex flex-col gap-4 pb-1">
              <SettingsField error={problem} label="Name">
                {(control) => (
                  <Input
                    {...control}
                    autoComplete="off"
                    maxLength={60}
                    onChange={(event) => {
                      setName(event.target.value)
                      setProblem(undefined)
                    }}
                    ref={input}
                    value={name}
                  />
                )}
              </SettingsField>
              {scopes?.length ? (
                <SettingsField label="Access">
                  {(control) => (
                    <Select
                      items={scopes.map((item) => ({ value: item.id, label: item.label }))}
                      onValueChange={(next) => next && setScope(next)}
                      value={scope}
                    >
                      <SelectTrigger {...control} className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {scopes.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </SettingsField>
              ) : null}
              {error ? <ErrorText>{error}</ErrorText> : null}
            </DialogBody>
            <DialogFooter>
              <Button disabled={busy !== null} onClick={onClose} variant="outline">
                Cancel
              </Button>
              <Button loading={busy !== null} type="submit">
                Create key
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Copy your key now</DialogTitle>
              <DialogDescription>
                You won’t be able to see it again. Keep it out of code that others can read.
              </DialogDescription>
            </DialogHeader>
            <DialogBody className="pb-1">
              <SecretField secret={secret} />
            </DialogBody>
            <DialogFooter>
              <Button onClick={onClose}>Done</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function SecretField({ secret }: { secret: string }) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")
  const input = React.useRef<HTMLInputElement>(null)
  return (
    <div data-bcn="settings-pages" className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        <Input
          aria-label="API key"
          autoFocus
          className="font-mono text-xs/5"
          onFocus={(event) => event.target.select()}
          readOnly
          ref={input}
          value={secret}
        />
        <Button
          onClick={() =>
            navigator.clipboard.writeText(secret).then(
              () => setState("copied"),
              () => {
                setState("failed")
                input.current?.select()
              }
            )
          }
          variant="outline"
        >
          {state === "copied" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
          {state === "copied" ? "Copied" : "Copy"}
        </Button>
      </div>
      <p aria-live="polite" className="text-xs/4.5 text-muted-foreground">
        {state === "failed" ? "Your browser blocked copying. Copy the selected key yourself." : ""}
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Notifications
 * -----------------------------------------------------------------------------------------------*/

export interface NotificationSettingsProps {
  channels: { id: string; label: string }[]
  topics: {
    id: string
    label: string
    description?: string
    /** Always on. */ required?: boolean
  }[]
  /** Channel ids that are on, by topic id. */
  value: Record<string, string[]>
  /** Saves each change as it is made. A rejected promise puts the checkbox back. */
  onChange: (value: Record<string, string[]>) => void | Promise<unknown>
  description?: string
}

export function NotificationSettings({
  channels,
  topics,
  value,
  onChange,
  description = "Choose what you hear about and where. Changes save as you make them.",
}: NotificationSettingsProps) {
  const id = React.useId()
  const [draft, setDraft] = React.useState<Record<string, string[]> | null>(null)
  const { busy, error, notice, run } = useAction()
  const shown = draft ?? value

  const toggle = async (topicId: string, channelId: string, on: boolean) => {
    const current = shown[topicId] ?? []
    const next = {
      ...shown,
      [topicId]: on ? [...current, channelId] : current.filter((item) => item !== channelId),
    }
    setDraft(next)
    await run("save", () => onChange(next), "Saved.")
    setDraft(null)
  }

  return (
    <SettingsSection data-bcn="settings-pages" description={description} title="Notifications">
      {error ? <ErrorText>{error}</ErrorText> : null}
      <p aria-live="polite" className="sr-only">
        {notice}
      </p>
      <div className="overflow-hidden rounded-lg border border-border">
        <table aria-busy={busy !== null} className="w-full border-collapse text-sm/5">
          <thead className="bg-muted/50 text-xs/4.5 text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 text-start font-medium" scope="col">
                Tell me about
              </th>
              {channels.map((channel) => (
                <th
                  className="w-16 px-1 py-2.5 text-center font-medium"
                  id={`${id}-${channel.id}`}
                  key={channel.id}
                  scope="col"
                >
                  {channel.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {topics.map((topic) => (
              <tr key={topic.id}>
                <th className="px-4 py-3 text-start font-normal" scope="row">
                  <span className="block font-medium">{topic.label}</span>
                  {topic.description ? (
                    <span className="block text-muted-foreground">{topic.description}</span>
                  ) : null}
                </th>
                {channels.map((channel) => (
                  <td className="px-1 text-center align-middle" key={channel.id}>
                    <Checkbox
                      aria-label={`${topic.label}, ${channel.label}`}
                      checked={shown[topic.id]?.includes(channel.id) ?? false}
                      className="align-middle"
                      disabled={topic.required}
                      // One save at a time, so a slow one can't undo a later one.
                      onCheckedChange={(on) => !busy && void toggle(topic.id, channel.id, on)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SettingsSection>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Danger zone
 * -----------------------------------------------------------------------------------------------*/

export interface DangerZoneProps {
  actions: {
    id: string
    title: string
    description: string
    /** On the button, such as "Delete workspace". */
    label: string
    /** People type this first, such as the workspace name. */
    confirmText?: string
    onConfirm: () => void | Promise<unknown>
  }[]
}

export function DangerZone({ actions }: DangerZoneProps) {
  const [open, setOpen] = React.useState<string | null>(null)
  const action = actions.find((item) => item.id === open)
  return (
    <SettingsSection data-bcn="settings-pages" title="Danger zone">
      <ul className="divide-y divide-border rounded-lg border border-destructive/40">
        {actions.map((item) => (
          <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3" key={item.id}>
            <div className="min-w-48 flex-1 text-sm/5">
              <p className="font-medium">{item.title}</p>
              <p className="text-muted-foreground">{item.description}</p>
            </div>
            <Button
              className="text-destructive"
              onClick={() => setOpen(item.id)}
              size="sm"
              variant="outline"
            >
              {item.label}
            </Button>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        confirmLabel={action?.label ?? ""}
        confirmText={action?.confirmText}
        description={action?.description}
        onClose={() => setOpen(null)}
        onConfirm={async () => action?.onConfirm()}
        open={action !== undefined}
        title={`${action?.title}?`}
      />
    </SettingsSection>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Shared
 * -----------------------------------------------------------------------------------------------*/

interface ConfirmDialogProps {
  open: boolean
  title: string
  description?: string
  confirmLabel: string
  dismissLabel?: string
  confirmText?: string
  onConfirm: () => Promise<unknown>
  onClose: () => void
}

function ConfirmDialog({ open, onConfirm, onClose, ...live }: ConfirmDialogProps) {
  const id = React.useId()
  // Keeps the text in place while the dialog animates out.
  const [shown, setShown] = React.useState(live)
  if (open && (shown.title !== live.title || shown.confirmLabel !== live.confirmLabel))
    setShown(live)
  const { title, description, confirmLabel, dismissLabel = "Cancel", confirmText } = shown
  const [typed, setTyped] = React.useState("")
  const { busy, error, clear, run } = useAction()
  const ready = !confirmText || typed.trim() === confirmText
  const close = () => {
    setTyped("")
    clear()
    onClose()
  }
  return (
    <AlertDialog
      data-bcn="settings-pages"
      onOpenChange={(next) => !next && !busy && close()}
      open={open}
    >
      <AlertDialogContent>
        <form
          className="contents"
          onSubmit={async (event) => {
            event.preventDefault()
            event.stopPropagation()
            if (ready && !busy && (await run("confirm", onConfirm))) close()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
          </AlertDialogHeader>
          {confirmText ? (
            <div className="flex flex-col gap-1.5">
              <label className="text-sm/5" htmlFor={id}>
                Type <span className="font-semibold">{confirmText}</span> to confirm
              </label>
              <Input
                autoCapitalize="off"
                autoComplete="off"
                id={id}
                onChange={(event) => setTyped(event.target.value)}
                spellCheck={false}
                value={typed}
              />
            </div>
          ) : null}
          {error ? <ErrorText>{error}</ErrorText> : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy !== null}>{dismissLabel}</AlertDialogCancel>
            <Button disabled={!ready} loading={busy !== null} type="submit" variant="destructive">
              {confirmLabel}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <p
      data-bcn="settings-pages"
      className="flex items-start gap-1.5 text-sm/5 text-destructive"
      role="alert"
    >
      <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  )
}

/** Runs a callback that may return a promise, and keeps its busy state and error. */
function useAction() {
  const [busy, setBusy] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState("")
  return {
    busy,
    error,
    notice,
    clear: () => setError(null),
    /** Resolves to false when the callback failed. */
    run: async (key: string, action: () => void | Promise<unknown>, done = "") => {
      setBusy(key)
      setError(null)
      setNotice("")
      try {
        await action()
        setNotice(done)
        return true
      } catch (cause) {
        setError(messageOf(cause))
        return false
      } finally {
        setBusy(null)
      }
    },
  }
}

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return [words[0], words.length > 1 ? words.at(-1) : ""]
    .map((word) => [...(word ?? "")][0] ?? "")
    .join("")
    .toUpperCase()
}

function messageOf(cause: unknown) {
  return cause instanceof Error && cause.message
    ? cause.message
    : "Something went wrong. Try again."
}
