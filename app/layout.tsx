import type { Metadata, Viewport } from "next"
import { Archivo, Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] })

export const metadata: Metadata = {
  title: "FitStreak — Free Workout Streak Tracker",
  description:
    "Log workouts, build daily streaks, hit weekly goals and earn badges. Free, no login, your data stays in your browser.",
}

export const viewport: Viewport = {
  themeColor: "#e2522b",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${archivo.variable} bg-background antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  )
}
