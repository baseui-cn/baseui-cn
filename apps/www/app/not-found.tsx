import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon, SearchXIcon } from "lucide-react"
import { SiteHeader } from "@/components/shared/site-header"
import { SiteFooter } from "@/components/shared/site-footer"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/blocks"
import { getGitHubStars } from "@/lib/github"

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
}

export default async function NotFound() {
  const stars = await getGitHubStars()

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader stars={stars} />
      <main id="main-content" className="flex flex-1 items-center justify-center px-6">
        <EmptyState
          size="lg"
          icon={<SearchXIcon size={24} aria-hidden="true" />}
          title="This page doesn't exist"
          description="The link may be out of date, or the component may have a different name."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button render={<Link href="/docs/components/button" />}>
                Browse components
                <ArrowRightIcon aria-hidden="true" />
              </Button>
              <Button variant="outline" render={<Link href="/" />}>
                Go home
              </Button>
            </div>
          }
        />
      </main>
      <SiteFooter />
    </div>
  )
}
