import type { Metadata } from "next"
import { IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google"
import { RootProvider } from "fumadocs-ui/provider/next"

import { MotionProvider } from "@/docs/site/motion-provider"
import "./globals.css"

const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-arabic" })
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  title: { default: "Mizaniya UI", template: "%s · Mizaniya UI" },
  description: "Mizaniya Pay components for web apps, installed with the shadcn CLI.",
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${arabic.variable} ${code.variable}`} suppressHydrationWarning>
      <head>
        {/* Satoshi isn't on Google Fonts; Fontshare serves it. */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap" />
      </head>
      <body className="flex min-h-dvh flex-col">
        <RootProvider>
          <MotionProvider>{children}</MotionProvider>
        </RootProvider>
      </body>
    </html>
  )
}
