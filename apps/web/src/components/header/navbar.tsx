import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import { useSyncExternalStore } from "react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { m } from "@/paraglide/messages"

import { LangSelector } from "../lang-selector"

interface NavLink {
  href: string
  label: string
}

function NavBrand() {
  return (
    <Link to="/" className="font-display text-title leading-none italic">
      {m.nav_brand_main()}
      <small className="text-micro tracking-label mt-1 block font-mono uppercase not-italic opacity-70">
        {m.nav_brand_sub()}
      </small>
    </Link>
  )
}

const getNavLinks = (): Array<NavLink> => [
  { href: "/#collection", label: m.nav_link_collection() },
  { href: "/villa/casadana", label: m.nav_link_dana() },
  { href: "/villa/casacasay", label: m.nav_link_casay() },
  { href: "/#story", label: m.nav_link_story() },
]

function NavLinks({ links }: { links: Array<NavLink> }) {
  return (
    <nav className="hidden items-center justify-center gap-7 lg:flex">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="group text-label relative pb-1 font-mono uppercase opacity-90 transition-opacity hover:opacity-100"
        >
          {link.label}
          <span className="pointer-events-none absolute right-0 -bottom-0.5 left-0 h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100" />
        </a>
      ))}
    </nav>
  )
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  return () => {
    window.removeEventListener("scroll", onChange)
  }
}

export default function Navbar() {
  const isScrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 50,
    () => false,
  )

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 backdrop-blur-md transition-all duration-300",
        isScrolled
          ? "bg-background/95 text-primary shadow-[0_20px_40px_-20px_oklch(23.6%_0.108_253/0.12)]"
          : "bg-background/[0.18] text-white",
      )}
    >
      <div
        className={cn(
          "mx-auto grid max-w-[1440px] items-center gap-6 px-6 transition-all md:px-10",
          isScrolled ? "py-4" : "py-5",
          "grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr]",
        )}
      >
        <NavBrand />
        <NavLinks links={getNavLinks()} />
        <div className="flex items-center justify-end gap-4">
          <div className="hidden md:block">
            <LangSelector />
          </div>
          <Link
            to="/villa/$villaId"
            params={{ villaId: "casadana" }}
            className={cn(
              buttonVariants({ variant: "pill", size: "pill" }),
              "gap-2",
              isScrolled
                ? "border-primary bg-primary text-on-primary"
                : "border-current text-current",
            )}
          >
            {m.nav_reserve()}
            <ArrowRight className="size-2.5" />
          </Link>
        </div>
      </div>
    </header>
  )
}
