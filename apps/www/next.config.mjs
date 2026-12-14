import { createMDX } from "fumadocs-mdx/next"

const withMDX = createMDX()

/** @type {import("next").NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{ source: "/docs/components/:slug.md", destination: "/llm/:slug" }]
  },
}

export default withMDX(nextConfig)
