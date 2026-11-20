"use client";

import { useState } from "react";
import type { ElementType } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CaretRight,
  ChartBar,
  CheckCircle,
  ClipboardText,
  GraduationCap,
  House,
  Lightning,
  ListChecks,
  MapPin,
  ShieldCheck,
  Sparkle,
  Wrench,
  X,
} from "@phosphor-icons/react/ssr";
import { Logo } from "@/components/layout/logo";
import { Reveal } from "@/components/marketing/reveal";
import { TaglineReveal } from "@/components/marketing/tagline-reveal";

const navLinks = [
  { label: "Platform", href: "#platform" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Questions", href: "#questions" },
];

const capabilities = [
  {
    icon: ClipboardText,
    title: "Reports with context",
    body: "Students add the location, category, priority, and photo once. The request arrives with the details a maintenance team needs.",
  },
  {
    icon: Wrench,
    title: "Tasks that stay assigned",
    body: "Staff see accepted work, notes, and completion photos in one place. Every status change is recorded on the timeline.",
  },
  {
    icon: ChartBar,
    title: "Decisions backed by data",
    body: "Administrators compare volume, response time, and department load before the next campus review.",
  },
];

const steps = [
  {
    number: "01",
    title: "Report",
    body: "A student describes the issue and selects the building, floor, and room.",
  },
  {
    number: "02",
    title: "Route",
    body: "An administrator reviews the report and assigns the right department and staff member.",
  },
  {
    number: "03",
    title: "Resolve",
    body: "The staff team works the task, records notes, and the student confirms the result.",
  },
];

const faqs = [
  {
    question: "Who can use Campus360?",
    answer: "Students, maintenance staff, and administrators each get a workspace built for their responsibilities.",
  },
  {
    question: "How are roles assigned?",
    answer: "Roles are derived from the verified KITSW email address during sign in. No administrator needs to edit each profile.",
  },
  {
    question: "Can students track progress?",
    answer: "Yes. Each complaint has a timeline with status updates, assignment details, and resolution notes.",
  },
  {
    question: "Can a student reopen an issue?",
    answer: "If the fix is incomplete, the student can choose Still Not Fixed and the complaint returns to an open state.",
  },
  {
    question: "What data is in the demo?",
    answer: "The preview uses fictional KITSW Main Campus records with ten sample complaints and six maintenance departments.",
  },
  {
    question: "Does this support more than one campus?",
    answer: "The data model separates campuses from departments and email domains, so another college can be added without changing the app.",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#313131] focus:px-3 focus:py-2 focus:text-white focus:outline-none"
      >
        Skip to content
      </a>

      <header className="fixed left-1/2 top-4 z-40 w-[calc(100%-24px)] max-w-5xl -translate-x-1/2">
        <nav
          className="surface flex h-14 items-center justify-between rounded-2xl px-4 backdrop-blur-xl"
          aria-label="Main navigation"
        >
          <Link href="/" aria-label="Campus360 home" className="focus-ring rounded-lg">
            <Logo size={32} />
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="caption-4 text-[#9B9B9B] transition-colors duration-300 hover:text-white motion-base focus-ring rounded"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="caption-4 hidden text-[#9B9B9B] transition-colors duration-300 hover:text-white motion-base focus-ring rounded sm:block"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="flat-button button-sm focus-ring inline-flex items-center gap-2 rounded-lg px-3 py-2"
            >
              Open Campus360
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="focus-ring relative flex h-9 w-9 items-center justify-center rounded-lg bg-[#272727] md:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <span
                className={`absolute h-px w-4 bg-white transition-transform duration-500 motion-base ${menuOpen ? "rotate-45" : "-translate-y-1"}`}
              />
              <span
                className={`absolute h-px w-4 bg-white transition-transform duration-500 motion-base ${menuOpen ? "-rotate-45" : "translate-y-1"}`}
              />
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="fixed inset-0 top-0 z-50 bg-[#181818]/95 backdrop-blur-2xl md:hidden">
            <div className="flex h-16 items-center justify-between px-5">
              <Link href="/" aria-label="Campus360 home" onClick={() => setMenuOpen(false)}>
                <Logo size={32} />
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg bg-[#272727]"
                aria-label="Close menu"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-2 px-5 pt-12">
              {navLinks.map((link, index) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="heading-5 border-b border-white/5 py-4 text-white"
                  style={{ animation: `menu-in 500ms var(--ease) ${index * 60}ms both` }}
                >
                  {link.label}
                </a>
              ))}
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="heading-5 border-b border-white/5 py-4 text-white"
                style={{ animation: `menu-in 500ms var(--ease) 180ms both` }}
              >
                Sign in
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="main">
        <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-24 pt-36 sm:px-8 lg:grid-cols-2 lg:items-center lg:pt-44">
          <div className="max-w-[680px]">
            <div className="surface mb-6 inline-flex items-center gap-2 rounded-full px-3 py-2">
              <Sparkle size={16} className="text-primary" aria-hidden="true" />
              <span className="caption-4 text-[#9B9B9B]">Campus maintenance, connected</span>
            </div>
            <h1 className="hero-gradient-text heading-1">
              Every campus issue.
              <br />
              One clear path to resolution.
            </h1>
            <p className="body-3 mt-6 max-w-[680px] text-[#9B9B9B]">
              Campus360 connects students, maintenance teams, and campus administrators so reports move from first note to verified fix with every update visible.
            </p>
            <Link
              href="/login"
              className="flat-button button-md focus-ring mt-8 inline-flex items-center gap-2 rounded-lg px-3 py-2"
            >
              Open Campus360
              <ArrowRight size={18} weight="bold" aria-hidden="true" />
            </Link>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
              <Proof text="6 maintenance departments" />
              <Proof text="10 sample complaints" />
              <Proof text="3 role portals" />
            </div>
          </div>

          <div className="surface mx-auto w-full max-w-xl rounded-2xl p-2">
            <div className="surface-raised overflow-hidden rounded-lg">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#313131]">
                    <House size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="title-4">Campus overview</p>
                    <p className="caption-5 text-[#9B9B9B]">KITSW Main Campus</p>
                  </div>
                </div>
                <span className="caption-5 rounded-full bg-[#313131] px-3 py-1">Demo</span>
              </div>

              <div className="grid grid-cols-3 gap-2 px-4 pb-4">
                <Metric label="Open" value="04" />
                <Metric label="Active" value="03" />
                <Metric label="Done" value="03" />
              </div>

              <div className="surface-sunken m-4 rounded-lg p-4">
                <div className="mb-4 flex items-center justify-between">
                  <p className="title-4">Recent requests</p>
                  <p className="caption-5 text-[#9B9B9B]">Today</p>
                </div>
                <div className="flex flex-col gap-2">
                  <RequestRow
                    icon={Lightning}
                    title="Lighting repair in Lecture Hall A"
                    location="Academic Block A, Floor 3"
                    status="Active"
                  />
                  <RequestRow
                    icon={Wrench}
                    title="Water leak in Chemistry Lab"
                    location="Science Complex, Floor 1"
                    status="Assigned"
                  />
                  <RequestRow
                    icon={CheckCircle}
                    title="Network access in Library"
                    location="Central Library, Ground"
                    status="Done"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="platform" className="border-y border-white/5 bg-[#181818]">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <p className="caption-3 uppercase tracking-widest text-primary">One connected platform</p>
                <h2 className="heading-4 mt-4">The report to repair gap, closed.</h2>
                <p className="body-3 mt-4 text-[#9B9B9B]">
                  A shared record keeps everyone aligned from the first student report to the final confirmation.
                </p>
              </div>
            </Reveal>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {capabilities.map((item) => (
                <Reveal key={item.title}>
                  <article className="surface h-full rounded-2xl p-6 transition-transform duration-500 motion-base hover:-translate-y-1">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#313131]">
                      <item.icon size={22} className="text-white" aria-hidden="true" />
                    </div>
                    <h3 className="title-2 mt-5">{item.title}</h3>
                    <p className="body-6 mt-2 text-[#9B9B9B]">{item.body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <TaglineReveal />

        <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <p className="caption-3 uppercase tracking-widest text-primary">How it works</p>
              <h2 className="heading-4 mt-4">Three steps, no guesswork.</h2>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <Reveal key={step.number}>
                <article className="surface h-full rounded-2xl p-6">
                  <p className="caption-3 text-primary">{step.number}</p>
                  <h3 className="title-2 mt-4">{step.title}</h3>
                  <p className="body-6 mt-2 text-[#9B9B9B]">{step.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="border-y border-white/5 bg-[#181818]">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <div>
                <p className="caption-3 uppercase tracking-widest text-primary">Built for campus teams</p>
                <h2 className="heading-4 mt-4">One workspace for every responsibility.</h2>
                <p className="body-3 mt-4 text-[#9B9B9B]">
                  Students submit and verify. Staff accept and resolve. Administrators assign, review, and measure. Each view shows only what that role needs.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <RolePill icon={GraduationCap} label="Student portal" />
                  <RolePill icon={Wrench} label="Staff portal" />
                  <RolePill icon={ShieldCheck} label="Admin command center" />
                </div>
              </div>
            </Reveal>
            <Reveal>
              <blockquote className="surface rounded-2xl p-8">
                <div className="flex items-center gap-2 text-primary">
                  <Bell size={18} aria-hidden="true" />
                  <span className="caption-3 uppercase tracking-widest">Demo account view</span>
                </div>
                <p className="title-1 mt-6">
                  The timeline gave our demonstration team one place to see who owned each repair and when the student confirmed it.
                </p>
                <footer className="mt-6 border-t border-white/5 pt-4">
                  <p className="title-4">Ananya Iyer</p>
                  <p className="caption-5 text-[#9B9B9B]">Student representative, KITSW demonstration workspace</p>
                </footer>
              </blockquote>
            </Reveal>
          </div>
        </section>

        <section id="questions" className="mx-auto max-w-4xl px-5 py-24 sm:px-8">
          <Reveal>
            <h2 className="heading-4">Questions before you begin.</h2>
          </Reveal>
          <div className="mt-10 grid gap-3">
            {faqs.map((faq, index) => (
              <Reveal key={faq.question}>
                <details className="surface group rounded-xl p-5">
                  <summary className="title-4 flex cursor-pointer list-none items-center justify-between gap-4">
                    {faq.question}
                    <CaretRight
                      size={16}
                      className="shrink-0 transition-transform duration-500 motion-base group-open:rotate-90"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="body-6 mt-3 text-[#9B9B9B]">{faq.answer}</p>
                  <span className="sr-only">Question {index + 1}</span>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <Reveal>
            <div className="surface rounded-2xl p-8 text-center sm:p-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#313131]">
                <MapPin size={24} aria-hidden="true" />
              </div>
              <h2 className="heading-4 mt-6">Open the KITSW demo workspace.</h2>
              <p className="body-3 mx-auto mt-4 max-w-xl text-[#9B9B9B]">
                Explore the student, staff, and administrator views with realistic demonstration records.
              </p>
              <Link
                href="/login"
                className="flat-button button-md focus-ring mt-8 inline-flex items-center gap-2 rounded-lg px-3 py-2"
              >
                Open Campus360
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-white/5 bg-[#181818]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <Logo size={32} />
            <p className="caption-5 mt-3 text-[#9B9B9B]">Smarter Campuses. Happier Communities.</p>
          </div>
          <div className="flex flex-wrap gap-6">
            <Link href="/privacy" className="caption-5 text-[#9B9B9B] hover:text-white">Privacy</Link>
            <Link href="/terms" className="caption-5 text-[#9B9B9B] hover:text-white">Terms</Link>
            <Link href="/login" className="caption-5 text-[#9B9B9B] hover:text-white">Sign in</Link>
            <p className="caption-5 text-[#9B9B9B]">© {new Date().getFullYear()} Campus360</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Proof({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <CheckCircle size={16} className="text-primary" aria-hidden="true" />
      <span className="caption-5 text-[#9B9B9B]">{text}</span>
    </span>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface rounded-lg p-3">
      <p className="caption-5 text-[#9B9B9B]">{label}</p>
      <p className="title-1 mt-1">{value}</p>
    </div>
  );
}

function RequestRow({
  icon: Icon,
  title,
  location,
  status,
}: {
  icon: ElementType;
  title: string;
  location: string;
  status: string;
}) {
  return (
    <div className="surface flex items-center gap-3 rounded-lg p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#313131]">
        <Icon size={18} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="title-5 truncate">{title}</p>
        <p className="caption-5 mt-1 truncate text-[#9B9B9B]">{location}</p>
      </div>
      <span className="caption-5 hidden rounded-full bg-[#313131] px-3 py-1 sm:inline-flex">
        {status}
      </span>
    </div>
  );
}

function RolePill({ icon: Icon, label }: { icon: ElementType; label: string }) {
  return (
    <span className="surface inline-flex items-center gap-2 rounded-full px-3 py-2">
      <Icon size={16} aria-hidden="true" />
      <span className="caption-5">{label}</span>
    </span>
  );
}
