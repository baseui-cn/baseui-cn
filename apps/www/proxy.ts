import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { getComponent } from "@/lib/registry"

const componentPage = /^\/docs\/components\/([^/.]+)\/?$/
const shortLink = /^\/([^/.]+)\/?$/

export function proxy(request: NextRequest) {
  // Short links such as /button go to the component's docs page.
  const shortSlug = shortLink.exec(request.nextUrl.pathname)?.[1]
  if (shortSlug && getComponent(shortSlug)) {
    return NextResponse.redirect(new URL(`/docs/components/${shortSlug}`, request.url))
  }

  // Component pages stream their content, so a page can't set a 404 status
  // once it has started. Unknown slugs are sent to the not-found page here.
  const slug = componentPage.exec(request.nextUrl.pathname)?.[1]
  const response =
    slug && !getComponent(slug)
      ? NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 })
      : NextResponse.next()
  const vercelEnv = process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV

  if (vercelEnv && vercelEnv !== "production") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow")
  }

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
