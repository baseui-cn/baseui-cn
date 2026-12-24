"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { usePathname } from "next/navigation";
import type * as React from "react";

// Preview frames carry their theme in the URL, so one can differ from the page
// around it without changing the visitor's saved theme.
const previewFrame = /^\/preview\/(light|dark)$/;

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  const forcedTheme = previewFrame.exec(usePathname())?.[1];

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      disableTransitionOnChange={false}
      enableColorScheme
      enableSystem
      forcedTheme={forcedTheme}
      storageKey="querycanvas-theme"
      themes={["light", "dark", "system"]}
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
