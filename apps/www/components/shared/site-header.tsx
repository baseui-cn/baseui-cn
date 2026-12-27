"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { components } from "@/lib/registry"
import { DocsMobileNav } from "@/components/docs/docs-mobile-nav"
import { ThemeToggle } from "@/components/theme"
import { LogoLight, LogoDark } from "@/components/shared/baseui-cn-logo"
import { SiteSearch } from "@/components/shared/site-search"
import { siteConfig } from "@/lib/site-config"
import { cn } from "@/lib/utils"
import { trackExternalLink } from "@/lib/events"
import { PackageIcon } from "lucide-react"
import { GitHubStarLink } from "@/components/shared/github-star-link"

export function SiteHeader({ stars }: { stars?: number | null }) {
  const pathname = usePathname()
  const firstBlock = components.find((item) => item.type === "block")
  const isBlock = components.some(
    (item) => item.type === "block" && pathname === `/docs/components/${item.name}`
  )
  const isAi =
    pathname === "/ai" ||
    components.some((item) => item.section === "AI" && pathname === `/docs/components/${item.name}`)
  const links = [
    {
      label: "Docs",
      href: "/docs",
      active: pathname.startsWith("/docs") && !pathname.startsWith("/docs/components"),
    },
    {
      label: "Components",
      href: "/docs/components/button",
      active: pathname.startsWith("/docs/components") && !isBlock && !isAi,
    },
    { label: "AI Chat", href: "/ai", active: isAi },
    ...(firstBlock ? [{ label: "Blocks", href: "/#blocks", active: isBlock && !isAi }] : []),
    {
      label: "Pro",
      href: "/pro",
      active: pathname === "/pro",
      className: "max-lg:hidden!",
    },
    {
      label: "Registries",
      href: "/registries",
      active: pathname === "/registries",
      className: "max-xl:hidden!",
    },
  ]

  return (
    <header className="site-header">
      <a href="#main-content" className="site-skip-link">
        Skip to content
      </a>
      <div className="site-header-inner">
        <DocsMobileNav />
        <Link href="/" className="site-brand" aria-label="baseui-cn home">
          <span className="dark:hidden">
            <LogoLight />
          </span>
          <span className="hidden dark:inline">
            <LogoDark />
          </span>
          baseui-cn
        </Link>
        <nav aria-label="Primary" className="hidden md:flex items-center gap-[4px]">
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={link.active ? "page" : undefined}
              className={cn("site-nav-link", "className" in link && link.className)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Search */}
        <div className="ml-auto flex items-center">
          <SiteSearch />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-[4px]">
          <ThemeToggle />
          <a
            href={siteConfig.npm}
            target="_blank"
            rel="noopener noreferrer"
            className="site-icon-link hidden sm:max-md:flex lg:flex"
            aria-label="View baseui-cn on npm"
            title="View baseui-cn on npm"
            onClick={() => trackExternalLink(siteConfig.npm)}
          >
            <PackageIcon className="h-4 w-4" aria-hidden="true" />
          </a>
          <GitHubStarLink stars={stars} className="hidden sm:flex" />
        </div>
      </div>
    </header>
  )
}
