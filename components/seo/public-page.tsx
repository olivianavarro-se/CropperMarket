import type React from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"

export function PublicPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-hay-bg">
      <Header />
      <main className="flex-1">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 md:py-12">{children}</div>
      </main>
    </div>
  )
}

export function SignInCallout({ subject }: { subject: string }) {
  return (
    <aside className="flex flex-col gap-4 rounded-xl border border-hay-border bg-card p-5 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-hay-dark">Ready to buy?</h2>
        <p className="text-sm leading-relaxed text-hay-medium text-pretty">
          Create a free account to see contact details and send an order request to {subject}.
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href="/auth/login">Log in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/auth/sign-up">Sign up free</Link>
        </Button>
      </div>
    </aside>
  )
}
