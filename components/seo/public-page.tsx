import type React from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"

export function PublicPage({ hero, children }: { hero?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-hay-bg">
      <Header />
      <main className="flex-1">
        {hero}
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-8 md:py-12">{children}</div>
      </main>
    </div>
  )
}

export function SignInCallout({ subject }: { subject: string }) {
  return (
    <aside className="flex flex-col gap-4 rounded-2xl bg-hay-dark p-6 md:flex-row md:items-center md:justify-between md:p-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-hay-bg">Ready to buy?</h2>
        <p className="text-sm leading-relaxed text-hay-bg/80 text-pretty">
          Create a free account to see contact details and send an order request to {subject}.
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button
          asChild
          variant="outline"
          className="border-hay-bg/40 bg-transparent text-hay-bg hover:bg-hay-bg/10 hover:text-hay-bg"
        >
          <Link href="/auth/login">Log in</Link>
        </Button>
        <Button asChild>
          <Link href="/auth/sign-up">Sign up free</Link>
        </Button>
      </div>
    </aside>
  )
}
