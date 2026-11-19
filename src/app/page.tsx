import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: <ClipboardList className="h-5 w-5" />,
    title: "Report in seconds",
    description:
      "Give your campus team the details they need, from location and category to a photo of the issue.",
    tone: "violet",
  },
  {
    icon: <Wrench className="h-5 w-5" />,
    title: "Work that stays visible",
    description:
      "Follow every request from first report through assignment, repair, and student verification.",
    tone: "cyan",
  },
  {
    icon: <BarChart3 className="h-5 w-5" />,
    title: "Insights for better campuses",
    description:
      "Help campus leaders spot recurring problems, balance team workloads, and improve response times.",
    tone: "green",
  },
];

const workflow = [
  { number: "01", title: "Report", description: "Share what needs attention and where it is." },
  { number: "02", title: "Route", description: "The right campus team reviews and takes ownership." },
  { number: "03", title: "Resolve", description: "Track the work and confirm when the issue is fixed." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080B16] text-[#F4F6FF]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_-15%,rgba(120,101,255,0.18),transparent_55%),radial-gradient(ellipse_at_100%_35%,rgba(0,212,255,0.08),transparent_38%)]" />

      <header className="relative z-10 border-b border-white/[0.06]">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Campus360 home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            <a href="#platform" className="text-sm text-[#929BB5] transition-colors hover:text-white">Platform</a>
            <a href="#how-it-works" className="text-sm text-[#929BB5] transition-colors hover:text-white">How it works</a>
            <a href="#campus" className="text-sm text-[#929BB5] transition-colors hover:text-white">For campuses</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden text-sm font-medium text-[#C5CBE0] transition-colors hover:text-white sm:inline-flex">
              Sign in
            </Link>
            <Button asChild variant="gradient" size="sm" className="gap-2">
              <Link href="/login">Open Campus360 <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.02fr_.98fr] lg:gap-10 lg:pb-28 lg:pt-28">
        <div className="relative">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#7865FF]/25 bg-[#7865FF]/[0.08] px-3.5 py-2 text-xs font-medium text-[#C4BCFF]">
            <Sparkles className="h-3.5 w-3.5" />
            Campus maintenance, thoughtfully connected
          </div>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-[64px]">
            A better campus
            <br />
            <span className="bg-gradient-to-r from-[#A99BFF] via-[#7865FF] to-[#00D4FF] bg-clip-text text-transparent">starts with being heard.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#929BB5] sm:text-lg sm:leading-8">
            Campus360 brings students, maintenance teams, and campus leaders together to report issues, coordinate repairs, and make campus life work better for everyone.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="gradient" size="lg" className="gap-2">
              <Link href="/login">Get started <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2">
              <a href="#how-it-works">See how it works <ChevronRight className="h-4 w-4" /></a>
            </Button>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#929BB5]">
            <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#22C98B]" /> Clear issue tracking</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#00D4FF]" /> Campus-focused access</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="absolute -inset-8 rounded-[40px] bg-gradient-to-br from-[#7865FF]/15 via-transparent to-[#00D4FF]/10 blur-2xl" />
          <div className="relative overflow-hidden rounded-[22px] border border-white/10 bg-[#0D1222]/90 p-4 shadow-[0_32px_100px_-35px_rgba(0,0,0,.9)] backdrop-blur-2xl sm:p-5">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7865FF]/15 text-[#A99BFF]"><LayoutDashboard className="h-4 w-4" /></div>
                <div><p className="text-sm font-semibold">Campus overview</p><p className="mt-0.5 text-[11px] text-[#929BB5]">KITSW · Warangal</p></div>
              </div>
              <span className="rounded-full border border-[#22C98B]/20 bg-[#22C98B]/10 px-2.5 py-1 text-[10px] font-medium text-[#22C98B]">Demo workspace</span>
            </div>
            <div className="grid grid-cols-3 gap-3 py-4">
              <Metric label="Open issues" value="12" color="text-[#A99BFF]" />
              <Metric label="In progress" value="08" color="text-[#00D4FF]" />
              <Metric label="Resolved" value="34" color="text-[#22C98B]" />
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-[#11182B]/90 p-4">
              <div className="mb-4 flex items-center justify-between">
                <div><p className="text-sm font-semibold">Recent requests</p><p className="mt-1 text-xs text-[#929BB5]">A live view of campus work</p></div>
                <span className="text-[10px] text-[#929BB5]">Today</span>
              </div>
              <div className="space-y-2.5">
                <RequestRow icon={<Zap className="h-4 w-4" />} title="Lighting repair · Lecture Hall A" location="Academic Block · Floor 3" status="In progress" tone="cyan" />
                <RequestRow icon={<Wrench className="h-4 w-4" />} title="Water leak · Chemistry Lab" location="Science Complex · Floor 1" status="Assigned" tone="violet" />
                <RequestRow icon={<CheckCircle2 className="h-4 w-4" />} title="Wi-Fi access · Library" location="Central Library · Ground floor" status="Resolved" tone="green" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#7865FF]/20 bg-gradient-to-r from-[#7865FF]/10 to-[#00D4FF]/[0.04] p-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7865FF]/15 text-[#A99BFF]"><Sparkles className="h-4 w-4" /></div>
              <div className="min-w-0 flex-1"><p className="text-xs font-medium">Campus insight</p><p className="mt-0.5 truncate text-[10px] text-[#929BB5]">Electrical reports are trending up this week.</p></div>
              <ArrowUpRight className="h-4 w-4 text-[#929BB5]" />
            </div>
          </div>
          <div className="absolute -bottom-6 -left-6 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#11182B]/95 px-4 py-3 shadow-xl backdrop-blur-xl sm:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#22C98B]/10 text-[#22C98B]"><BellRing className="h-4 w-4" /></div>
            <div><p className="text-xs font-semibold">Every update, in one place</p><p className="mt-1 text-[10px] text-[#929BB5]">From report to resolution</p></div>
          </div>
        </div>
      </section>

      <section id="platform" className="relative z-10 border-y border-white/[0.06] bg-[#0D1222]/50">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00D4FF]">One connected platform</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Less chasing. More campus care.</h2>
            <p className="mt-4 text-sm leading-7 text-[#929BB5] sm:text-base">A clear, shared workflow helps everyone know what needs attention, who is handling it, and what happens next.</p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.title} className="group rounded-2xl border border-white/[0.07] bg-[#11182B]/65 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/15 hover:bg-[#11182B]">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${feature.tone === "violet" ? "border-[#7865FF]/20 bg-[#7865FF]/10 text-[#A99BFF]" : feature.tone === "cyan" ? "border-[#00D4FF]/20 bg-[#00D4FF]/10 text-[#00D4FF]" : "border-[#22C98B]/20 bg-[#22C98B]/10 text-[#22C98B]"}`}>
                  {feature.icon}
                </div>
                <h3 className="mt-5 text-base font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#929BB5]">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="relative z-10 mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7865FF]">Simple by design</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">From “something’s broken” to “all fixed.”</h2>
            <p className="mt-4 text-sm leading-7 text-[#929BB5]">A transparent process keeps campus communities informed while teams focus on getting the work done.</p>
            <Button asChild variant="outline" className="mt-6 gap-2">
              <Link href="/login">Explore the demo <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="space-y-3">
            {workflow.map((step, index) => (
              <div key={step.number} className="flex gap-4 rounded-2xl border border-white/[0.07] bg-[#11182B]/60 p-5">
                <span className="font-mono text-sm text-[#7865FF]">{step.number}</span>
                <div className="flex-1"><h3 className="text-sm font-semibold">{step.title}</h3><p className="mt-1 text-sm text-[#929BB5]">{step.description}</p></div>
                {index < workflow.length - 1 && <ChevronRight className="mt-1 h-4 w-4 text-white/20" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="campus" className="relative z-10 mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="relative overflow-hidden rounded-[24px] border border-[#7865FF]/20 bg-gradient-to-br from-[#171637] via-[#11182B] to-[#0D1B2A] p-7 sm:p-10 lg:p-12">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[#7865FF]/10 blur-3xl" />
          <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-[#BDB4FF]"><GraduationCap className="h-4 w-4" /> Built for campus communities</div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Make every campus issue easier to solve.</h2>
              <p className="mt-3 text-sm leading-6 text-[#A5ADC4]">See Campus360 in action with the KITSW, Warangal demonstration workspace.</p>
              <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#929BB5]"><MapPin className="h-3.5 w-3.5 text-[#00D4FF]" /> KITSW, Warangal · Demonstration data</p>
            </div>
            <Button asChild variant="gradient" size="lg" className="shrink-0 gap-2">
              <Link href="/login">Enter the demo <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3"><Logo size={30} /><span className="hidden text-xs text-[#929BB5] sm:inline">Smarter Campuses. Happier Communities.</span></div>
          <div className="flex items-center gap-5 text-xs text-[#929BB5]"><Link href="/login" className="transition-colors hover:text-white">Sign in</Link><span>© {new Date().getFullYear()} Campus360</span></div>
        </div>
      </footer>
    </main>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <p className="text-[10px] text-[#929BB5]">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${color}`}>{value}</p>
    </div>
  );
}

function RequestRow({
  icon,
  title,
  location,
  status,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  location: string;
  status: string;
  tone: "violet" | "cyan" | "green";
}) {
  const toneClasses = {
    violet: "bg-[#7865FF]/10 text-[#A99BFF]",
    cyan: "bg-[#00D4FF]/10 text-[#00D4FF]",
    green: "bg-[#22C98B]/10 text-[#22C98B]",
  };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.015] p-3">
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${toneClasses[tone]}`}>{icon}</div>
      <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{title}</p><p className="mt-1 truncate text-[10px] text-[#929BB5]">{location}</p></div>
      <span className={`hidden shrink-0 rounded-full px-2 py-1 text-[9px] font-medium sm:inline-flex ${toneClasses[tone]}`}>{status}</span>
    </div>
  );
}
