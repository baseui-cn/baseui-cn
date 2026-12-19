import { createMDX } from "fumadocs-mdx/next"

const withMDX = createMDX()

/** @type {import("next").NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [{ source: "/docs/components/:slug.md", destination: "/llm/:slug" }]
  },
}

export default withMDX(nextConfig)
