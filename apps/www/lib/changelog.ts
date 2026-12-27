export interface ChangelogLink {
  href: string
  label: string
}

export interface ChangelogExample {
  href: string
  label: string
  description: string
}

export interface ChangelogRelease {
  slug: string
  date: string
  isoDate: string
  title: string
  badge: string
  summary: string
  notes: string[]
  links?: ChangelogLink[]
  examples?: ChangelogExample[]
}

export const changelogEntries: ChangelogRelease[] = [
  {
    slug: "baseui-cn-1-13-0-saas-blocks-pro-installs",
    date: "December 27, 2026",
    isoDate: "2026-12-27",
    title: "baseui-cn 1.13.0 — SaaS blocks, app shells and Pro installs",
    badge: "Release",
    summary:
      "The CLI bundles 11 SaaS blocks and five app shells, and installs baseui-cn Pro blocks with a personal token.",
    notes: [
      "New SaaS blocks: Activity Log, AI Insight Card, Billing Settings, Import Wizard, KPI Dashboard, List and Detail, Pipeline Board, Record Detail, Record Form, Resource Table and Settings Pages.",
      "New app shells for chat, editor, inbox, portal and settings layouts. Sidebar adds floating and inset variants.",
      "Pro blocks install like free ones with an @pro/ prefix: npx baseui-cn add @pro/<name>. Run npx baseui-cn login once to save your token, or set BASEUI_CN_PRO_TOKEN in CI. logout removes the saved token.",
      "list and the MCP server show Pro items next to the free ones, and the MCP server tells agents how to set up a token when one is missing. The shadcn CLI can install Pro items through the @baseui-cn-pro registry.",
      "Mouse clicks on controls inside a Drawer work again.",
    ],
    links: [
      { href: "/pro", label: "baseui-cn Pro" },
      { href: "/docs/mcp", label: "MCP server" },
    ],
  },
  {
    slug: "baseui-cn-1-12-0-markdown-tool-approval",
    date: "December 25, 2026",
    isoDate: "2026-12-25",
    title: "baseui-cn 1.12.0 — Markdown and tool approval",
    badge: "Release",
    summary:
      "The CLI bundles a Markdown renderer for streaming replies and approval buttons for tool calls, and fixes attachments and contrast in the AI components.",
    notes: [
      "New Markdown renders model output as it streams, with code blocks, tables, task lists and safe links. HTML is shown as text, and images are links unless you render them yourself. It installs marked and remend.",
      "Tool has a new ToolApproval part with Approve and Deny buttons. Pass approved to ToolHeader so a denied call reads Denied. Without it, an answered call now reads Answered instead of Approved.",
      "AI Chat sends attachments as data URLs that a server can read, renders replies with Markdown and handles tools that need approval.",
      "Prompt Input exports readFileAsDataURL for sending attachments.",
      "Trace, Reasoning and Code Block no longer fade text below 4.5:1 contrast.",
      "The hidden class now works on Breadcrumb, Dropdown Menu, Popover, Preview Card and Tooltip triggers on touch screens.",
    ],
    links: [
      { href: "/docs/components/markdown", label: "View Markdown docs" },
      { href: "/docs/components/tool", label: "View Tool docs" },
      { href: "https://www.npmjs.com/package/baseui-cn/v/1.12.0", label: "View 1.12.0 on npm" },
    ],
  },
  {
    slug: "baseui-cn-1-11-0-context-menu-listbox",
    date: "December 22, 2026",
    isoDate: "2026-12-22",
    title: "baseui-cn 1.11.0 — Context Menu, Listbox and Base UI 1.10",
    badge: "Release",
    summary:
      "The CLI bundles Context Menu, Listbox, Password Field and Kbd, moves to Base UI 1.10.0 and fixes the starter CSS in new Next.js apps.",
    notes: [
      "New Context Menu opens on right click or long press, with submenus, checkbox and radio items. It shares its item styles with Dropdown Menu.",
      "New Listbox and Password Field, plus a filterable Select with a search field in the popup. Base UI ships these three as previews, so their APIs may change in a minor release.",
      "Kbd is now installable on its own with baseui-cn add kbd.",
      "baseui-cn create removes the create-next-app dark mode media query and Arial body font, so new Next.js apps use the baseui-cn theme and typography from the start.",
      "MCP search finds Context Menu from right click, Listbox from list, Password Field from password and Kbd from shortcut, keyboard or hotkey.",
      "Message bubbles can show a tail, and the Data Grid row drag handle is restyled and explains when reordering is disabled.",
      "baseui-cn add data-grid now also installs Input Group. Without it, projects that did not already have Input Group failed to compile.",
      "Base UI moves to 1.10.0. Listbox, Password Field and the filterable Select need it, and baseui-cn add updates @base-ui/react in your project when it installs them.",
    ],
    links: [
      { href: "/docs/components/context-menu", label: "View Context Menu docs" },
      { href: "/docs/components/listbox", label: "View Listbox docs" },
      { href: "https://www.npmjs.com/package/baseui-cn/v/1.11.0", label: "View 1.11.0 on npm" },
    ],
  },
  {
    slug: "baseui-cn-1-10-0-ai-components",
    date: "December 15, 2026",
    isoDate: "2026-12-15",
    title: "baseui-cn 1.10.0 — AI components",
    badge: "Release",
    summary:
      "The CLI adds AI chat components and an AI Chat block built on the AI SDK, all on Base UI.",
    notes: [
      "New AI section: Message, Message Scroller, Prompt Input, Model Selector, Reasoning, Question Prompt, Suggestion, Tool, Trace and Code Block. Install any of them with baseui-cn add.",
      "Question Prompt lets the AI ask the user to choose, with an Other answer, Skip and number-key shortcuts, and collapses to a one-line summary once answered.",
      "Trace shows agent steps, command output and sources. Code Block shows generated code with a copy button, line numbers and diff colors.",
      "New AI Chat block runs on the AI SDK's useChat. It works without an API key out of the box; pass a DefaultChatTransport to connect a real model.",
      "The components follow the AI SDK's status and tool states but do not depend on it, so they work with any backend.",
      "Base UI remains 1.9.0.",
    ],
    links: [
      { href: "/docs/components/ai-chat", label: "See the AI Chat block" },
      { href: "https://www.npmjs.com/package/baseui-cn/v/1.10.0", label: "View 1.10.0 on npm" },
    ],
  },
  {
    slug: "baseui-cn-1-9-0-mcp-server",
    date: "December 15, 2026",
    isoDate: "2026-12-15",
    title: "baseui-cn 1.9.0 — MCP server",
    badge: "Release",
    summary:
      "The CLI includes an MCP server, so Claude Code, Cursor, VS Code and Codex can search, read and install baseui-cn components.",
    notes: [
      "npx baseui-cn mcp starts a Model Context Protocol server with five tools: list_components, search_components, view_components, get_component_docs and get_add_command.",
      "npx baseui-cn mcp init --client claude, cursor, vscode or codex adds the server to that tool's config and keeps the servers already there.",
      "Search understands names from other libraries, so modal finds Dialog and sheet finds Drawer.",
      "get_add_command returns the command for the project's package manager, with init first when baseui-cn is not set up yet.",
      "The server only reads the registry. Your AI tool runs the add command, so installs go through its normal command approval.",
      "Base UI remains 1.9.0.",
    ],
    links: [
      { href: "/docs/mcp", label: "Set up the MCP server" },
      { href: "https://www.npmjs.com/package/baseui-cn/v/1.9.0", label: "View 1.9.0 on npm" },
    ],
  },
  {
    slug: "baseui-cn-1-8-0-color-picker-sidebar",
    date: "December 14, 2026",
    isoDate: "2026-12-14",
    title: "baseui-cn 1.8.0 — Color Picker, Sidebar and App Shell",
    badge: "Release",
    summary:
      "The CLI adds the Color Picker, the Sidebar component and the App Shell block, and the registry is also available in the shadcn format.",
    notes: [
      "New Color Picker: a popover with a color area, hue and opacity channels, hex, RGB and HSL formats, presets and the browser eyedropper where available. Install it with baseui-cn add color-picker.",
      "New Sidebar with an icon rail, off-canvas and fixed modes and a Cmd/Ctrl+B shortcut. Below 768px it opens in the Base UI Drawer.",
      "New App Shell block: the Sidebar with a workspace switcher, account menu, nested navigation and a header with a breadcrumb.",
      "Every component, block and theme is also a shadcn registry at baseui-cn.com/r, so npx shadcn add @baseui-cn/drawer works in projects set up with shadcn init.",
      "Date Picker and Time Picker no longer read the current date during server rendering, which fixes builds with Next.js 16 Cache Components.",
      "Date and time picker inputs match the Input height, and the date range picker shows one month on phones.",
      "Combobox inputs no longer focus themselves on mount, disabled tabs and switches are dimmed, and Skeleton and the Progress track are easier to see in light mode.",
      "Base UI remains 1.9.0.",
    ],
    links: [
      { href: "/docs/components/color-picker", label: "View Color Picker docs" },
      { href: "/docs/components/sidebar", label: "View Sidebar docs" },
      { href: "https://www.npmjs.com/package/baseui-cn/v/1.8.0", label: "View 1.8.0 on npm" },
    ],
  },
  {
    slug: "baseui-cn-1-7-0-tailwind-pickers",
    date: "December 10, 2026",
    isoDate: "2026-12-10",
    title: "baseui-cn 1.7.0 — Tailwind date and time pickers",
    badge: "Release",
    summary:
      "The date and time pickers move to Tailwind classes, so no component installs a stylesheet any more.",
    notes: [
      "Date Picker and Time Picker carry their styling as Tailwind classes in the component file. baseui-cn add no longer writes date-picker or time-picker stylesheets.",
      "Calendar month and view transition keyframes ship with the theme foundation. baseui-cn add appends them to global CSS written by older versions.",
      "With reduced motion the calendar no longer animates, which also stops the previous month from staying on top of the new one.",
      "The Time Picker popover stays above or below its input and uses a compact layout.",
      "Dialog, Alert Dialog, Drawer and Command backdrops are easier to see in dark mode.",
      "Base UI remains 1.9.0.",
    ],
    links: [
      { href: "/docs/components/date-picker", label: "View Date Picker docs" },
      { href: "https://www.npmjs.com/package/baseui-cn/v/1.7.0", label: "View 1.7.0 on npm" },
    ],
  },
  {
    slug: "baseui-cn-1-6-0-tailwind-only-custom-colors",
    date: "November 30, 2026",
    isoDate: "2026-11-30",
    title: "baseui-cn 1.6.0 — Tailwind-only components and custom colors",
    badge: "Release",
    summary:
      "CLI 1.6.0 is published with Tailwind-only components, any hex brand color and Cyan as the new default theme.",
    notes: [
      "Every component except the date and time pickers now carries its layout and state styling as Tailwind classes in the component file, so baseui-cn add no longer writes a separate stylesheet for them.",
      "--color accepts a 6-digit hex value such as e11d48 alongside the named presets, and derives accessible light and dark primary, accent and ring values from it.",
      "Cyan is the new default color for create and init. Iris remains available as a preset.",
      "Components use standard Tailwind sizes such as h-9, px-3 and text-sm, so they match a default 16px root.",
      "The date and time pickers keep their stylesheets in this release and move to Tailwind in the next one.",
      "Base UI remains 1.9.0.",
    ],
    links: [
      { href: "/docs/theming", label: "View theming docs" },
      { href: "https://www.npmjs.com/package/baseui-cn/v/1.6.0", label: "View 1.6.0 on npm" },
    ],
  },
  {
    slug: "baseui-cn-1-5-0-data-grid-v9",
    date: "November 7, 2026",
    isoDate: "2026-11-07",
    title: "baseui-cn 1.5.0 — Data Grid v9",
    badge: "Release",
    summary:
      "CLI 1.5.0 is published with TanStack Table v9, audited editing and persistence, and refined Grid interactions.",
    notes: [
      "Upgraded Data Grid to TanStack Table v9 with explicit feature registration, strict consumer types, and a complete v8-to-v9 migration guide.",
      "Inline editors preserve row dimensions during editing, saving and errors. Date editing opens in one interaction and retains the owning focus contour while its calendar is open.",
      "Improved async edit ownership, composition handling, keyboard navigation, virtual table semantics, column resizing, and preference and reorder persistence.",
      "Refined row pin state, pagination alignment and keyboard/pointer dragging across responsive, light/dark and LTR/RTL layouts.",
      "Base UI remains 1.9.0. Data Grid uses @tanstack/react-table@^9.2.8 and requires Node 20+, while the CLI retains Node 18 support for other components.",
      "Thanks to @abhishekkumarwhiteleaf for the original Data Grid contribution in PR #3, reconciled and audited for this release.",
    ],
    links: [
      { href: "/docs/components/data-grid", label: "View Data Grid docs" },
      { href: "https://github.com/baseui-cn/baseui-cn/blob/main/docs/data-grid-v9-migration.md", label: "Read the v9 migration guide" },
      { href: "https://github.com/baseui-cn/baseui-cn/pull/3", label: "Original Data Grid contribution" },
    ],
  },
  {
    slug: "baseui-cn-1-4-2-create-theme-typography",
    date: "November 4, 2026",
    isoDate: "2026-11-04",
    title: "baseui-cn 1.4.2 — Create, theme and typography",
    badge: "Release",
    summary:
      "CLI 1.4.2 is published with project creation, complete theme palettes and optional typography flags.",
    notes: [
      "New project creation and existing application initialization now use separate paths, with clearer workspace guidance and hidden-state isolation.",
      "Released complete light/dark palettes and radius application while preserving existing customizations.",
      "Optional body and heading font CLI flags are available with pinned Fontsource packages.",
      "Website typography selectors are being enabled separately after release verification. Current website setup commands expose project creation and theme capabilities.",
      "Base UI remains 1.9.0 and the public Data Grid remains on TanStack Table v8.",
    ],
    links: [{ href: "/docs/installation", label: "View installation docs" }],
  },
  {
    slug: "baseui-cn-1-4-1-time-picker-keyboard-fix",
    date: "October 31, 2026",
    isoDate: "2026-10-31",
    title: "baseui-cn 1.4.1 — Time Picker keyboard entry",
    badge: "Release",
    summary:
      "Restored keyboard entry into Free Time Picker list columns when the selected value is disabled.",
    notes: [
      "Enabled selected options retain keyboard entry; disabled selections fall back to the first enabled option, and fully disabled columns have no false tab stop.",
      "Focus fallback preserves the controlled value and only explicit activation requests a value change. Public APIs, styling, geometry, clock mode, and Date Picker behavior are unchanged.",
    ],
    links: [{ href: "/docs/components/time-picker", label: "View Time Picker docs" }],
  },
  {
    slug: "baseui-cn-1-4-0-design-system-v2",
    date: "October 21, 2026",
    isoDate: "2026-10-21",
    title: "baseui-cn 1.4.0 — Design System V2",
    badge: "Release",
    summary:
      "Design System V2 brings a Graphite and restrained Iris visual refresh, simpler theming, improved interactions, and refreshed CLI distribution and documentation on Base UI 1.9.0.",
    notes: [
      "Upgraded the Base UI foundation from 1.6.0 to 1.9.0 while preserving public component APIs.",
      "Simplified theming to 26 familiar generic variables with zero public --cn-* theming vocabulary and improved dark mode.",
      "Improved focus visibility, accessibility, and touch behavior across selection and search, overlays and menus, and navigation and disclosure components.",
      "Refined Dialog, AlertDialog, and Drawer surfaces and interactions, plus feedback, Table, and Data Grid presentation and virtual scrolling.",
      "Refreshed the website and documentation and corrected Date Picker reduced-motion behavior.",
      "Constrained Data Grid CLI installation to compatible TanStack Table v8 and included the license text in the npm package.",
      "Made repeated add restore missing files while preserving customized source and shared styles.",
      "Added seven canonical theme colors and four radius presets, with Iris and Rounded defaults, live homepage previews, and explicit --color/--radius flags that preserve existing custom themes unless selected.",
      "Added framework-aware setup for Next.js, TanStack Start, React Router, Vite, and existing React apps, with npm, pnpm, Yarn and Bun detection.",
      "Added official-scaffolder project creation and app-scoped monorepo initialization. Yarn create commands require Yarn 2+.",
      "Redesigned the landing experience with a working setup-command builder and component install planner. This 1.4.0 candidate remains paused for product and release review.",
    ],
    links: [
      { href: "/docs/theming", label: "View theming docs" },
      { href: "/docs/installation", label: "View installation docs" },
    ],
  },
  {
    slug: "base-ui-v1-9-upgrade",
    date: "October 19, 2026",
    isoDate: "2026-10-19",
    title: "Base UI Upgraded To v1.9",
    badge: "Release",
    summary:
      "Updated the Base UI foundation from v1.6.0 to v1.9.0 while preserving existing baseui-cn component APIs and styling.",
    notes: [
      "Inherited upstream mobile and touch fixes, including Drawer gestures, virtual keyboard handling, and Scroll Area interactions.",
      "Inherited performance improvements for Select, Combobox, Menu, and popup triggers, plus accessibility, focus, validation, and interaction fixes.",
      "Reviewed existing wrappers and examples for compatibility and regenerated all three registry copies against the v1.9.0 baseline.",
      "Kept existing Date Picker and Time Picker behavior and styling unchanged. The preview Menu filtering API is not adopted or documented as a baseui-cn feature.",
    ],
    links: [
      {
        href: "https://base-ui.com/react/overview/releases/v1-9-0",
        label: "Base UI v1.9 release notes",
      },
      { href: "/docs/changelog", label: "Read changelog" },
    ],
  },
  {
    slug: "time-picker-draft-and-mobile-search-fix",
    date: "July 23, 2026",
    isoDate: "2026-07-23",
    title: "Time Picker Draft And Mobile Search Fix",
    badge: "Release",
    summary:
      "Fixed empty Time Picker confirmation so OK commits the visible draft and made documentation search available from the mobile header.",
    notes: [
      "Added defaultPickerValue as an uncommitted opening draft that remains distinct from defaultValue.",
      "Made empty pickers use the nearest valid stepped current time when no explicit picker draft is provided.",
      "Kept Cancel lossless while allowing OK to commit the time already visible when a picker opens empty.",
      "Added a compact mobile search trigger that opens the existing documentation command dialog without duplicating search state or navigation.",
    ],
    links: [
      { href: "/docs/components/time-picker", label: "View Time Picker docs" },
      { href: "/docs/changelog", label: "Read changelog" },
    ],
  },
  {
    slug: "time-picker-interaction-fix",
    date: "July 23, 2026",
    isoDate: "2026-07-23",
    title: "Time Picker Interaction Fix",
    badge: "Release",
    summary:
      "Fixed TimePickerInput popover dismissal and scroll behavior and improved mobile clock touch gestures.",
    notes: [
      "Made the anchored desktop TimePickerInput a modal Base UI Popover that locks document scrolling while open.",
      "Prevented outside pointer interactions from dismissing a draft while preserving Cancel, OK, trigger, and keyboard Escape behavior.",
      "Unified clock-number taps and clock-face drags under one captured pointer gesture so touch can begin anywhere on the dial.",
      "Kept literal option taps exact, deduplicated pointer updates, and prevented drag gestures from auto-advancing or committing twice.",
      "Improved 24-hour inner and outer ring detection and added mobile selection safeguards without changing the public API.",
    ],
    links: [
      { href: "/docs/components/time-picker", label: "View Time Picker docs" },
      { href: "/docs/changelog", label: "Read changelog" },
    ],
  },
  {
    slug: "time-picker-mobile-dialog-fix",
    date: "July 23, 2026",
    isoDate: "2026-07-23",
    title: "Time Picker Mobile Dialog Fix",
    badge: "Release",
    summary:
      "Fixed TimePickerDialog mobile positioning and improved clock touch interaction reliability.",
    notes: [
      "Kept the mobile Dialog centered through the Base UI portal at every breakpoint instead of changing it into a document-positioned bottom sheet.",
      "Added dynamic viewport and safe-area bounds so the Dialog remains usable on narrow or short screens with internally scrollable content.",
      "Unified clock touch and pointer handling around one captured gesture with fresh geometry, exact or stepped precision, and duplicate-value suppression.",
      "Separated taps from drags so clean taps can auto-advance while drag gestures keep the active view stable and finalize without duplicate updates.",
    ],
    links: [
      { href: "/docs/components/time-picker", label: "View Time Picker docs" },
      { href: "/docs/changelog", label: "Read changelog" },
    ],
  },
  {
    slug: "time-picker",
    date: "July 22, 2026",
    isoDate: "2026-07-22",
    title: "Time Picker",
    badge: "Release",
    summary:
      "A production-ready Time Picker system for desktop, mobile, and static layouts with precise clock and list selection, formatting, constraints, and form-ready controls.",
    notes: [
      "Added TimePicker, TimePickerInput, and TimePickerDialog with shared provider and context architecture and canonical HH:mm or HH:mm:ss values.",
      "Added desktop Popover and mobile Dialog controls plus static portrait and landscape variants with clock and list selection modes.",
      "Added 12-hour and 24-hour formats, minute and second steps, exact or stepped touch precision, and accessible hour, minute, second, and AM/PM controls.",
      "Added display format presets, custom display tokens, min and max boundaries, and disabled-time matchers without changing the canonical value model.",
      "Added configurable Now, Clear, Reset, Cancel, OK, and opt-in one-minute precision actions with clean draft, commit, and cancel behavior.",
      "Added Time Picker form submission and combined Date and Time examples with toast feedback and explicit serialization guidance.",
      "Published Time Picker through the registry with its component source, theme-aware stylesheet, npm dependencies, and required baseui-cn primitives.",
    ],
    links: [
      { href: "/docs/components/time-picker", label: "View Time Picker docs" },
      { href: "/docs/changelog", label: "Read changelog" },
    ],
    examples: [
      {
        href: "/docs/components/time-picker",
        label: "Desktop and mobile pickers",
        description:
          "Use an anchored desktop Popover, mobile Dialog, or static clock and list surface from one component family.",
      },
      {
        href: "/docs/components/time-picker",
        label: "Date and time forms",
        description:
          "Keep Date objects and canonical time strings separate while your application owns timezone serialization.",
      },
    ],
  },
  {
    slug: "date-picker-range-and-accessibility-fixes",
    date: "July 14, 2026",
    isoDate: "2026-07-14",
    title: "Date Picker Range And Accessibility Fixes",
    badge: "Release",
    summary:
      "Refined range selection, custom month and year navigation, and multi-month layout behavior following community accessibility and usability feedback.",
    notes: [
      "Prevented disabled and duplicate outside days from inheriting selected range endpoint or middle styling.",
      "Added clear theme-aware focus outlines to month, year, and caption controls for keyboard users.",
      "Stabilized multi-month panel dimensions so opening either month or year selector does not shift the adjacent calendar, presets, or footer.",
      "Made the first click after a completed range start a new two-click range selection from any date.",
      "Changed Escape handling so an open month or year selector returns to days before a subsequent Escape closes the picker.",
    ],
    links: [
      { href: "/docs/components/date-picker", label: "View Date Picker docs" },
      { href: "/docs/changelog", label: "Read changelog" },
    ],
  },
  {
    slug: "cli-dependency-conflict-safety",
    date: "July 13, 2026",
    isoDate: "2026-07-13",
    title: "CLI Dependency Conflict Safety",
    badge: "Release",
    summary:
      "Added an explicit, safe dependency conflict flow so existing project components can be reused, deliberately replaced, or cancelled before any component files are written.",
    notes: [
      "Added a Reuse existing files, Replace existing files, and Cancel selector when transitive dependency component files already exist.",
      "Made reuse the default selection and the automatic behavior for --yes, protecting customized project components.",
      "Kept requested component conflicts in a separate replace or skip prompt and preserved --overwrite as the explicit replace-everything option.",
      "Stopped dependency resolution output before prompting and continued installing required npm packages even when dependency component files are reused.",
    ],
    links: [
      { href: "/docs/installation", label: "View installation docs" },
      { href: "/docs/components/date-picker", label: "View Date Picker docs" },
    ],
  },
  {
    slug: "cli-dependency-reuse-fix",
    date: "July 13, 2026",
    isoDate: "2026-07-13",
    title: "CLI Dependency Reuse Fix",
    badge: "Release",
    summary:
      "Fixed add command behavior so existing dependency components are reused by default instead of prompting to replace them, with clean spinner and prompt sequencing during dependency resolution.",
    notes: [
      "Separated explicitly requested component conflicts from existing transitive dependency components during add commands.",
      "Existing dependency files are now reported clearly and reused by default, preserving project customizations unless --overwrite is provided.",
      "Stopped the dependency resolver spinner before printing conflict details or waiting for user input so prompts are always visible and responsive.",
      "Kept the existing replace or skip flow for explicitly requested components that already have target files.",
    ],
    links: [
      { href: "/docs/installation", label: "View installation docs" },
      { href: "/docs/components/date-picker", label: "View Date Picker docs" },
    ],
  },
  {
    slug: "date-picker-and-date-range-picker",
    date: "July 13, 2026",
    isoDate: "2026-07-13",
    title: "Date Picker And Date Range Picker",
    badge: "Release",
    summary:
      "A new production-ready Date Picker system with single-date and date-range controls, form-ready inputs, presets, formatting, and theme-aware registry installation.",
    notes: [
      "Added production-ready DatePicker, DatePickerInput, DateRangePicker, and DateRangePickerInput components with stable month and year navigation.",
      "Integrated picker controls with the standard Input, Field, and Popover components for consistent labels, focus states, clear actions, and accessibility.",
      "Added common date format presets, custom date-fns display formats, partial range labels, and immediate draft updates for range selections and presets.",
      "Added built-in date-range presets plus Base UI form examples that validate Date values and report submitted dates through toast feedback.",
      "Mapped the calendar stylesheet to global theme and radius tokens for polished light, dark, inline, and popover presentations.",
      "Published Date Picker through the registry with its component source, stylesheet, DayPicker and date-fns dependencies, and required baseui-cn components.",
    ],
    links: [
      { href: "/docs/components/date-picker", label: "View Date Picker docs" },
      { href: "/docs/changelog", label: "Read changelog" },
    ],
    examples: [
      {
        href: "/docs/components/date-picker",
        label: "Date and range inputs",
        description:
          "Use labeled, form-ready controls for single dates, date ranges, presets, and custom display formats.",
      },
      {
        href: "/docs/components/date-picker",
        label: "Theme-aware calendars",
        description:
          "Install inline and popover calendars that inherit the application's color and radius tokens.",
      },
    ],
  },
  {
    slug: "base-ui-1-6-compatibility-and-cli-fix",
    date: "July 9, 2026",
    isoDate: "2026-07-09",
    title: "Base UI 1.6 Compatibility And CLI Fix",
    badge: "Release",
    summary:
      "A compatibility release that updates the registry baseline to Base UI 1.6, moves OTP Field to the stable API, and fixes the CLI runtime for new Windows developers.",
    notes: [
      "Updated the Base UI dependency baseline and generated registry metadata to target @base-ui/react ^1.6.0.",
      "Switched OTP Field from the preview primitive to the stable OTPField API and refreshed examples for numeric, grouped, alphanumeric, masked, and auto-submit flows.",
      "Updated OTP Field docs and registry labels to the stable Base UI primitive.",
      "Pinned the CommonJS CLI runtime dependencies to CJS-compatible versions so npx execution no longer crashes on ESM-only Chalk.",
      "Regenerated registry and docs artifacts so installs, source previews, and catalog metadata stay aligned with the new package version.",
    ],
    links: [
      { href: "/docs/components/otp-field", label: "View OTP field docs" },
      { href: "/docs/components/drawer", label: "View drawer docs" },
      { href: "/docs/changelog", label: "Read changelog" },
    ],
    examples: [
      {
        href: "/docs/components/otp-field",
        label: "Stable OTP Field",
        description:
          "Use the stable Base UI OTP Field primitive for verification and recovery-code flows.",
      },
      {
        href: "/docs/components/otp-field",
        label: "Masked entry",
        description:
          "Obscure one-time codes on shared screens while keeping the same installable component.",
      },
    ],
  },
  {
    slug: "combobox-and-fieldset-legend-upgrade",
    date: "April 22, 2026",
    isoDate: "2026-04-22",
    title: "Combobox And Fieldset Legend Upgrade",
    badge: "Release",
    summary:
      "A component-focused release that improves combobox usability, expands the public API, and adds more styling control to FieldsetLegend.",
    notes: [
      "Added a more flexible Combobox trigger API with optional built-in icons and support for custom trigger-button layouts.",
      "Improved ComboboxInput with start addons, optional autofocus control, and clearer built-in clear-button behavior while typing.",
      "Expanded multi-select Combobox support with richer chip layouts, removable chips, and an overflow pattern for larger selections.",
      "Added async combobox feedback improvements including loading states, result counts, and updated teammate-style demos.",
      "Extended the Combobox API with item indicator positioning, status and row helpers, and extra exports like useComboboxFilter.",
      "Updated combobox docs and previews to cover trigger-button usage, chip overflow, and improved async examples.",
      "Added FieldsetLegend variants and sizes, including a bordered legend style and sm/md/lg sizing for denser or more prominent form sections.",
    ],
    links: [
      { href: "/docs/components/combobox", label: "View combobox docs" },
      { href: "/docs/components/fieldset", label: "View fieldset docs" },
      { href: "/docs/changelog", label: "Read changelog" },
    ],
    examples: [
      {
        href: "/docs/components/combobox",
        label: "Async assignee picker",
        description:
          "Use the updated async combobox pattern for teammate search and assignment flows.",
      },
      {
        href: "/docs/components/combobox",
        label: "Filter chips with overflow",
        description:
          "Build denser filter bars by combining multi-select chips with collapsed overflow handling.",
      },
      {
        href: "/docs/components/fieldset",
        label: "Settings sections",
        description:
          "Use bordered FieldsetLegend variants and sizes to structure forms, preferences, and account panels.",
      },
    ],
  },
  {
    slug: "docs-preview-installability-pass",
    date: "April 20, 2026",
    isoDate: "2026-04-20",
    title: "Docs, Preview, And Installability Pass",
    badge: "Release",
    summary:
      "A docs-quality sweep that tightened the landing experience, cleaned up install flows, and made recent product changes easier to discover.",
    notes: [
      "Added a dedicated changelog page so recent launches and fixes are easy to share.",
      "Refined the landing-page installables list into a cleaner card view with richer metadata.",
      "Fixed field docs coverage by separating the textarea example from the full form-built-with-field example.",
      "Improved homepage motion with the new animated terminal and section reveal transitions.",
    ],
    links: [
      { href: "/docs/changelog", label: "Read changelog" },
      { href: "/docs", label: "Browse docs" },
    ],
    examples: [
      {
        href: "/docs",
        label: "Faster onboarding",
        description:
          "Share a clearer docs starting point when teammates are new to the component registry.",
      },
    ],
  },
  {
    slug: "command-data-grid-and-otp-updates",
    date: "April 19, 2026",
    isoDate: "2026-04-19",
    title: "Command, Data Grid, And OTP Updates",
    badge: "Launch",
    summary:
      "A component release focused on richer command flows, advanced table interactions, and OTP field coverage.",
    notes: [
      "Published the command docs around the current Base UI-native primitive API and richer demos.",
      "Shipped the multi-file data-grid family with editable, optimistic, and async editing demos.",
      "Added OTP field demos including auto-submit and grouped-slot variants.",
      "Regenerated the registry and preview-source pipeline so one-command installs stay aligned with docs.",
    ],
    links: [
      { href: "/docs/components/command", label: "View command docs" },
      { href: "/docs/components/data-grid", label: "View data grid docs" },
      { href: "/docs/components/otp-field", label: "View OTP field docs" },
    ],
    examples: [
      {
        href: "/docs/components/command",
        label: "Command menu",
        description:
          "Build searchable command palettes and workspace shortcuts with richer grouped interactions.",
      },
      {
        href: "/docs/components/data-grid",
        label: "Editable admin tables",
        description:
          "Use the data grid family for inline editing, async states, and optimistic table workflows.",
      },
    ],
  },
  {
    slug: "auth-blocks-and-form-feedback",
    date: "April 18, 2026",
    isoDate: "2026-04-18",
    title: "Auth Blocks And Form Feedback",
    badge: "Release",
    summary:
      "A release focused on auth-ready blocks, stronger form feedback patterns, and more polished default states.",
    notes: [
      "Expanded login and signup into production-shaped auth blocks with Base UI field validation, alerts, and success toasts.",
      "Moved auth installs to the dedicated auth source file and kept grouped block exports focused on empty states.",
      "Aligned button, field, and input sizing so auth forms feel consistent out of the box.",
    ],
    links: [
      { href: "/docs/components/login", label: "View login docs" },
      { href: "/docs/components/signup", label: "View signup docs" },
      { href: "/docs/components/form", label: "View form docs" },
    ],
    examples: [
      {
        href: "/docs/components/login",
        label: "Auth screens",
        description:
          "Ship login and signup flows with stronger validation, alerts, and success feedback.",
      },
    ],
  },
]

export const latestChangelogEntry = changelogEntries[0]
