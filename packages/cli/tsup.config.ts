import { defineConfig } from "tsup"

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["cjs"],
  dts: true,
  clean: true,
  // Bundle the MCP SDK so `npx baseui-cn` doesn't install its server dependencies.
  noExternal: ["@modelcontextprotocol/sdk", "zod"],
})
