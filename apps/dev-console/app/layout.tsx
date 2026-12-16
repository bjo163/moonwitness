import { Geist } from "next/font/google"
import "@workspace/ui/globals.css"
import { MoonProvider } from "@workspace/state"
import { DevConsoleShell } from "@/views/dev-console-shell"
import { DevConsoleDataProvider } from "@/views/dev-console-data-provider"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

export const metadata = {
  title: "MoonWitness — Dev Console",
  description:
    "Development plan, local coding-agent fleet, and repository governance state.",
}

export const dynamic = "force-dynamic"

export default function DevConsoleRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${geist.variable}`} suppressHydrationWarning>
      <body
        className="min-h-screen bg-background font-sans text-foreground antialiased"
        suppressHydrationWarning
      >
        <MoonProvider>
          <DevConsoleDataProvider>
            <DevConsoleShell>{children}</DevConsoleShell>
          </DevConsoleDataProvider>
        </MoonProvider>
      </body>
    </html>
  )
}
