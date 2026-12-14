import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { navSections } from "@/lib/registry"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function getNeighbours(slug: string) {
  const items = navSections
    .flatMap((section) => section.items)
    .filter((item) => item.href.startsWith("/docs/components/"))
  const index = items.findIndex((item) => item.name === slug)
  if (index < 0) return null
  return { previous: items[index - 1], next: items[index + 1] }
}

// Compact previous/next icon buttons for the page title row on phones.
export function ComponentPaginationButtons({
  slug,
  className,
}: {
  slug: string
  className?: string
}) {
  const neighbours = getNeighbours(slug)
  if (!neighbours) return null
  const { previous, next } = neighbours
  return (
    <nav aria-label="Component pagination" className={cn("flex items-center gap-2", className)}>
      {previous ? (
        <Button
          variant="outline"
          size="icon"
          className="hover:bg-muted"
          render={<Link href={previous.href} />}
          aria-label={`Previous: ${previous.label}`}
        >
          <ArrowLeftIcon aria-hidden="true" />
        </Button>
      ) : null}
      {next ? (
        <Button
          variant="outline"
          size="icon"
          className="hover:bg-muted"
          render={<Link href={next.href} />}
          aria-label={`Next: ${next.label}`}
        >
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      ) : null}
    </nav>
  )
}

export function ComponentPagination({ slug }: { slug: string }) {
  const neighbours = getNeighbours(slug)
  if (!neighbours) return null
  const { previous, next } = neighbours
  return (
    <nav aria-label="Component pagination" className="component-pagination">
      {previous ? (
        <Link href={previous.href}>
          <span>
            <ArrowLeftIcon size={16} aria-hidden="true" /> Previous
          </span>
          {previous.label}
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next.href} className="text-right">
          <span className="justify-end">
            Next <ArrowRightIcon size={16} aria-hidden="true" />
          </span>
          {next.label}
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
