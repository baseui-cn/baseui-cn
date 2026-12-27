# baseui-cn

Add Base UI components to your app, one command at a time.

`baseui-cn` is the CLI for the `baseui-cn` component library. It installs Tailwind-styled React components built exclusively on [Base UI](https://base-ui.com) primitives, with no Radix or Vaul dependency layer in between.

## Quick start

Use whichever package runner matches your setup:

```bash
npx baseui-cn init
npx baseui-cn add button
```

```bash
pnpm dlx baseui-cn init
pnpm dlx baseui-cn add button
```

```bash
bunx baseui-cn init
bunx baseui-cn add button
```

## Create a new app

```bash
npx baseui-cn@latest create my-app
npx baseui-cn@latest create my-app --framework tanstack-start --package-manager pnpm
npx baseui-cn@latest create my-app --framework next --monorepo
```

Supported frameworks: `next`, `tanstack-start`, `react-router`, `vite`. The CLI delegates to the current official scaffolder, installs dependencies and initializes baseui-cn. No framework templates are maintained here. Install your selected npm, pnpm, Yarn (2+), or Bun first. Current upstream runtime requirements apply; Node 22.12+ is recommended for new projects. `-y` uses defaults for unspecified framework, package manager and structure; provide a project name for noninteractive use. Existing directories are never overwritten. Failed scaffolds are retained for inspection.

`--monorepo` creates the framework app under `apps/web` and a minimal workspace root. It does not create a shared UI package.

## Existing apps and workspaces

`init` detects Next.js, TanStack Start, React Router, Vite or generic React, plus package-manager declarations and lockfiles. At a workspace root it selects one candidate app automatically, prompts when there are multiple, and refuses ambiguous noninteractive installs. Component source, CSS, utils, config and dependencies resolve inside the app.

```bash
npx baseui-cn@latest init --workspace apps/web
npx baseui-cn@latest add button --workspace apps/web
npx baseui-cn@latest update button --workspace apps/web
npx baseui-cn@latest init --customize
```

Use `--customize` to choose paths and RSC settings. Detected settings use defaults without unnecessary confirmation; multiple possible stylesheets still prompt. Repeated init preserves configured paths, custom CSS and existing utils. Existing/custom apps must already configure Tailwind CSS v4 and their `@/*` source alias; init preserves their build configuration. New scaffolds receive alias and Tailwind integration where needed. They retain strict TypeScript checking while disabling upstream `noUnusedLocals`/`noUnusedParameters` compiler lint options to match the approved registry source contract. Existing app compiler settings are not changed. The audited Data Grid source closure passes both unused-symbol checks; unrelated component families retain their own compiler-lint requirements.

Workspace patterns support literal paths, `*`, `**`, and exclusions in package.json workspaces or pnpm-workspace.yaml. Brace/extglob patterns, symlink targets, shared UI generation and custom nonstandard app detection are outside automated workspace selection; run directly inside a custom app.

## Theme color and radius

Cyan and Rounded (`lg`, `0.75rem`) are the defaults for fresh setup. New interactive setup asks for both. All presets write ordinary generic CSS variables; no proprietary public variables are added.

```bash
npx baseui-cn@latest create my-app --framework next --color emerald --radius xl
npx baseui-cn@latest init --color blue --radius md
```

Colors: `cyan`, `iris`, `blue`, `violet`, `emerald`, `orange`, `rose`, `neutral`, or any 6-digit hex such as `e11d48` (write it without `#`). Radius: `sm` (Sharp), `md` (Medium), `lg` (Rounded), `xl` (Extra).

An existing theme is preserved unless you pass a theme flag or explicitly choose a new value interactively. Repeated noninteractive init without flags preserves custom CSS. `--color` only changes primary/accent/ring identity pairs; `--radius` only changes radius. Graphite surfaces and semantic status colors are preserved. Interactive reinitialization offers Keep existing values first.

## Core workflow

1. Initialize the project once with `init`.
2. Add the components or blocks you want with `add`.
3. Run `update` later to replace previously installed files with the latest registry versions.

The CLI detects existing requested and dependency component files before writing. Existing dependencies can be reused, replaced, or cancelled with reuse selected by default. If you already know you want to replace every matching requested and dependency file, use `--overwrite` with `add` or use `update`, which replaces installed files by default.

With `add -y` or dependency reuse, existing source and shared styles are preserved, and missing files are restored. This also completes an interrupted multi-file installation without replacing your customizations.

## Commands

### `init`

Set up your project. This installs required dependencies, creates `lib/utils.ts`, and injects theme variables into the stylesheet you choose during setup.

```bash
npx baseui-cn init
npx baseui-cn init --css src/styles.css
```

### `add`

Add one or more installables. If the project is not initialized yet, `add` will run `init` first.

```bash
npx baseui-cn add button
npx baseui-cn add command data-grid
npx baseui-cn add login signup
npx baseui-cn add otp-field --css src/styles.css
npx baseui-cn add button --overwrite
npx baseui-cn add --all
```

### `update`

Replace existing installed components with the latest registry versions.

```bash
npx baseui-cn update button
npx baseui-cn update data-grid command
npx baseui-cn update login signup
npx baseui-cn update --all
```

### `list`

List every currently supported installable in the registry.

```bash
npx baseui-cn list
npx baseui-cn list --json
```

### `mcp`

Start the baseui-cn MCP server over stdio, so AI coding tools can search the
registry, read component source and docs, and get the add command for the project.
`mcp init` adds the server to a tool's config and keeps any servers already there.

```bash
npx baseui-cn mcp init --client claude   # .mcp.json
npx baseui-cn mcp init --client cursor   # .cursor/mcp.json
npx baseui-cn mcp init --client vscode   # .vscode/mcp.json
npx baseui-cn mcp init --client codex    # prints the ~/.codex/config.toml entry
```

Tools: `list_components`, `search_components`, `view_components`,
`get_component_docs` and `get_add_command`. See https://baseui-cn.com/docs/mcp.

### `login` and Pro items

baseui-cn Pro blocks come from a private registry and use an `@pro/` prefix.
`add`, `update`, `list` and the MCP server handle them like free items once a
Pro token is available.

```bash
npx baseui-cn login                      # prompts for the token and checks it
npx baseui-cn add @pro/onboarding-checklist
npx baseui-cn logout                     # removes the saved token
```

`login` saves the token to `~/.config/baseui-cn/credentials.json` (readable only
by you). In CI, or for an MCP server, set `BASEUI_CN_PRO_TOKEN` instead; it takes
precedence over the saved token. The token is only sent over HTTPS to the Pro
registry, in an `Authorization` header.

With the shadcn CLI, add the registry to `components.json` and keep the token in
the environment:

```json
{
  "registries": {
    "@baseui-cn-pro": {
      "url": "https://pro.baseui-cn.com/r/{name}.json",
      "headers": { "Authorization": "Bearer ${BASEUI_CN_PRO_TOKEN}" }
    }
  }
}
```

Then run `npx shadcn@latest add @baseui-cn-pro/onboarding-checklist`.

## Installable families

Some installables write a single file, while others install a small family of related files.

- `empty-state` installs into `components/ui/blocks.tsx`
- `login` and `signup` install into `components/ui/auth.tsx`
- `data-grid` installs the full reusable data-grid family under `components/data-grid/*` plus its supporting hook

That means consumers can still run one command such as `baseui-cn add data-grid`, but receive the full grouped implementation instead of a single demo file.

## Available installables

Display: `button`, `badge`, `avatar`, `card`, `item`, `kbd`, `separator`, `scroll-area`, `skeleton`, `spinner`, `progress`, `toggle`, `toggle-group`

Form: `input`, `textarea`, `label`, `field`, `checkbox`, `switch`, `radio-group`, `select`, `combobox`, `autocomplete`, `slider`, `number-field`, `otp-field`, `password-field`, `listbox`, `input-group`

Overlays: `dialog`, `alert-dialog`, `drawer`, `popover`, `tooltip`, `preview-card`, `dropdown-menu`, `context-menu`, `toast`, `command`

Layout: `collapsible`, `accordion`, `tabs`

Navigation & Data: `table`, `data-grid`, `breadcrumb`, `pagination`, `menubar`, `navigation-menu`

AI: `code-block`, `markdown`, `message`, `message-scroller`, `model-selector`, `prompt-input`, `question-prompt`, `reasoning`, `suggestion`, `tool`, `trace`

Blocks: `empty-state`, `login`, `signup`

## Requirements

- React 18+
- Tailwind CSS v4
- Next.js 13+ with the App Router recommended, or any React framework with a compatible Tailwind setup

## Docs

- Website: [https://baseui-cn.com](https://baseui-cn.com)
- Component docs: [https://baseui-cn.com/docs/components](https://baseui-cn.com/docs/components)

## Maintainer release flow

The 1.5.0 Data Grid v9 upgrade retains the released 1.4.2 create/theme/typography capabilities and Layer B. Publication requires the exact-source, immutable-artifact process below; package metadata or local test artifacts alone do not authorize it.

1. Synchronize package, CLI banner and site release metadata, then generate all registry distributions with `pnpm build:all`.
2. Validate and review the release code and packed consumer. Merge/deploy only with separate release authorization; verify every hosted registry JSON against the approved bytes.
3. Run `prepare-cli.yml` on the exact approved source commit. Review its immutable tarball, manifest, artifact ID, run ID and independent SHA-256 values.
4. After separate approval, create an annotated version tag (for example, `cli-v1.13.0`) that directly targets that exact commit and contains the reviewed JSON approval. Nested/lightweight tags fail closed.
5. `publish-cli.yml` accepts release-tag pushes only. It verifies and publishes the exact prepared tarball, without rebuilding or repacking. The preserved workflow supports trusted publishing and retains its transitional token fallback. Preparation does not authorize changing either authentication configuration or publication.
6. Verify public npm version, latest tag and tarball SHA-256, then run a remote-first consumer. Verify hosted component source/styles and the remote-first consumer against the approved artifact; keep the already released typography controls enabled.

## Create versus initialize

```bash
# Create a new application (new directory)
pnpm dlx baseui-cn@1.13.0 create my-app --framework next --package-manager pnpm

# Create a new monorepo (new root, application in apps/web)
pnpm dlx baseui-cn@1.13.0 create my-app --framework next --package-manager pnpm --monorepo

# Initialize an existing application, from inside the application
pnpm dlx baseui-cn@1.13.0 init

# Initialize an existing member; run from the existing workspace root
pnpm dlx baseui-cn@1.13.0 init --workspace apps/web
```

`--workspace` always targets an existing workspace member. It never takes a new project name.
Create supports `next`, `tanstack-start`, `react-router`, `vite` and npm, pnpm, Yarn 2+, Bun.

## Appearance and typography

```bash
pnpm dlx baseui-cn@1.13.0 create my-app --framework next --package-manager pnpm --color iris --radius lg --body-font inter --heading-font space-grotesk
pnpm dlx baseui-cn@1.13.0 init --color emerald --radius xl --body-font geist --heading-font montserrat
```

- `--color`: cyan, iris, blue, violet, emerald, orange, rose, neutral, or a 6-digit hex such as `e11d48`; a hex color derives accessible light and dark primary, accent and ring values. Explicit selection owns the complete light/dark palette, including border, input and ring. There is no independent border flag.
- `--radius`: sm (Sharp), md (Medium), lg (Rounded), xl (Extra), including derived control radii.
- `--body-font`: system, inter, geist, manrope, roboto.
- `--heading-font`: system, inter, geist, manrope, montserrat, poppins, space-grotesk.

New apps default to Cyan, Rounded and system typography. Existing `init` preserves typography
when flags are omitted; interactive setup defaults each font to “Keep existing typography”.
Unknown/custom setups are preserved. Each font can be changed independently.

Non-system fonts use pinned Fontsource 5.3.0 npm packages, imported in the app's own global CSS.
Inter, Geist, Manrope, Roboto, Montserrat and Space Grotesk use `@fontsource-variable/*` normal
faces; Poppins has no variable package and uses `@fontsource/poppins` normal weights 400–900.
Packages include OFL-1.1 licenses. Fonts are bundled/self-hosted by the consumer, with no
baseui-cn.com or Google Fonts runtime dependency. Equal font choices deduplicate dependencies
and imports. System installs nothing. Existing font imports/dependencies are never removed.
Add extra styles or weights in your own app as needed.

The generic `--font-body` and `--font-heading` tokens remain editable in consumer CSS. Body and
semantic h1–h6 headings use their respective tokens. Inputs inherit body typography; code,
monospace content and icons are not targeted by the heading rule. Explicit consumer selectors
can still override semantic heading defaults.

### Runtime

The published CLI supports Node 18+. Init, list, non-Grid add/update commands and
create remain available; current upstream scaffolders retain their own runtime
requirements. Repository/website development requires Node 20.9+.

Data Grid uses TanStack Table v9 (`@tanstack/react-table@^9.2.8`) and requires
Node 20+ with an ES2022-capable application runtime. Add/update checks the selected
components and dependency closure before init, source/CSS/config writes or package
installation. On Node <20, `add data-grid`, `update data-grid` and either `--all`
operation including Data Grid fail as a whole with the current Node version and
an upgrade/retry command. No components are silently skipped or partially installed.
Use named compatible components on Node 18, or upgrade Node and retry.


## Data Grid v9 in 1.5.0

The 1.5.0 upgrade includes the full v9 integration and audited editing, pinning,
virtualization, accessibility, persistence, stable inline geometry and Date interactions.
See the repository [v8 to v9 migration guide](../../docs/data-grid-v9-migration.md).

## Data Grid contribution

Thanks to [@abhishekkumarwhiteleaf](https://github.com/abhishekkumarwhiteleaf) for the original Data Grid v9 feature contribution in [PR #3](https://github.com/baseui-cn/baseui-cn/pull/3). The feature was selectively reconciled with released 1.4.2, audited and corrected, and integrated into 1.5.0; compatibility, accessibility and validation were completed separately.
