import { Schibsted_Grotesk } from "next/font/google"

/** Display face for the landing pages. */
export const displayFont = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
})
