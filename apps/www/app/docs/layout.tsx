import type { Metadata } from "next"
import { SiteHeader } from "@/components/shared/site-header"
import { getGitHubStars } from "@/lib/github"
import { DocsSidebar } from "@/components/docs/docs-sidebar"
import { DocsContentTransition } from "@/components/docs/docs-content-transition"
import { SiteFooter } from "@/components/shared/site-footer"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = {
  title: {
    default: "Docs",
    template: `%s — ${siteConfig.name}`,
  },
  description:
    `Documentation for ${siteConfig.name}. Installation, theming, ` +
    "and component reference for all Base UI components.",
  openGraph: {
    title: `Docs — ${siteConfig.name}`,
    description: "Component docs, installation guide, and theming reference.",
    url: `${siteConfig.url}/docs`,
  },
  alternates: {
    canonical: `${siteConfig.url}/docs`,
  },
}

export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const stars = await getGitHubStars()

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader stars={stars} />
      <div className="mx-auto w-full max-w-screen-2xl flex-1">
        <div className="flex">
          <DocsSidebar />
          <main
            id="main-content"
            tabIndex={-1}
            className="docs-main flex-1 min-w-0 md:border-l border-border"
          >
            <div className="docs-content">
              <DocsContentTransition>{children}</DocsContentTransition>
              <SiteFooter compact />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
