"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react/ssr";
import { Logo } from "@/components/layout/logo";
import { scrollToHash } from "@/lib/landing-scroll";

const links = [
  { label: "Overview", href: "#top" },
  { label: "Activity", href: "#activity" },
  { label: "Flow", href: "#flow" },
  { label: "Portals", href: "#portals" },
];

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  const handleNav = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setOpen(false);
    scrollToHash(href);
  };

  return (
    <header className="fixed inset-x-0 top-4 z-50">
      <nav aria-label="Main navigation" className="surface mx-auto flex h-14 w-[calc(100%-24px)] max-w-5xl items-center justify-between rounded-2xl px-4 backdrop-blur-xl">
        <Link href="/" aria-label="Campus360 home" className="focus-ring rounded-lg">
          <Logo size={30} />
        </Link>
        <div className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleNav(link.href)}
              className="caption-4 text-[#9B9B9B] transition-colors duration-300 hover:text-white motion-base"
            >
              {link.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="caption-4 hidden text-[#9B9B9B] transition-colors duration-300 hover:text-white motion-base focus-ring rounded lg:inline-flex">
            Sign in
          </Link>
          <Link href="/signup" className="flat-button button-sm inline-flex rounded-lg px-3 py-2">
            Sign up
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="focus-ring flex size-9 items-center justify-center rounded-lg bg-[#272727] md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            <CaretRight size={18} className={`transition-transform duration-500 motion-base ${open ? "rotate-90" : ""}`} aria-hidden="true" />
          </button>
        </div>
      </nav>
      {open && (
        <div className="surface fixed inset-x-3 top-[72px] rounded-2xl p-4 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleNav(link.href)}
                className="title-4 rounded-lg px-3 py-3 text-white hover:bg-[#272727]"
              >
                {link.label}
              </a>
            ))}
            <Link href="/login" className="title-4 rounded-lg px-3 py-3 text-white hover:bg-[#272727]">
              Sign in
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
