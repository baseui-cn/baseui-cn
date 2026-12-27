## What changed

<!-- One change per pull request. What it does and why. -->

## How it was tested

<!-- Commands you ran, browsers you checked, screenshots for visual changes. -->

## Checklist

<!-- Adding a community registry? Delete this list and follow "Listing your registry" in CONTRIBUTING.md. -->

- [ ] Uses `@base-ui/react` only, with the `render` prop on triggers (no `asChild`)
- [ ] Tailwind classes through `cn()`, colors from CSS variables
- [ ] Works in light and dark mode, and with the keyboard
- [ ] `pnpm run build:all` ran and the generated files are committed
- [ ] `pnpm run typecheck` and `pnpm test` pass
