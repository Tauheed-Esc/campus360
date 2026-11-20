"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChartBar,
  ClipboardText,
  ShieldCheck,
  Wrench,
} from "@phosphor-icons/react/ssr";
import { Reveal } from "@/components/marketing/reveal";

const portals = [
  {
    name: "Student portal",
    description: "Report an issue, follow the timeline, and confirm when it is fixed.",
    points: ["Report with location and photo", "Track every status change", "Reopen if the fix is incomplete"],
    href: "/login",
    icon: ClipboardText,
    rings: 2,
  },
  {
    name: "Maintenance staff",
    description: "Work a clear queue of assigned tasks with the context to finish them.",
    points: ["Accept assigned tasks", "Add work notes and photos", "Mark work resolved"],
    href: "/login",
    icon: Wrench,
    rings: 3,
  },
  {
    name: "Administrator",
    description: "Route complaints, monitor departments, and read campus performance.",
    points: ["Assign department and staff", "Review analytics and loads", "Manage campus teams"],
    href: "/login",
    icon: ShieldCheck,
    rings: 4,
  },
];

export function RolePortals() {
  return (
    <section
      id="portals"
      aria-labelledby="portals-title"
      className="relative bg-[#181818] px-4 py-24 sm:px-6 md:px-[6vw] md:py-32"
    >
      <Reveal>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="caption-3 uppercase tracking-widest text-primary">Role based workspaces</p>
            <h2 id="portals-title" className="heading-5 mt-4 text-white">
              Three views. One shared record.
            </h2>
          </div>
          <p className="caption-5 text-[#9B9B9B] uppercase">Demonstration roles</p>
        </div>
      </Reveal>

      <ol className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-5">
        {portals.map((portal, i) => (
          <Reveal key={portal.name}>
            <article className="surface group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-transform duration-500 motion-base hover:-translate-y-1.5 md:p-8">
              <svg
                aria-hidden="true"
                viewBox="0 0 200 200"
                className="absolute -right-10 -top-10 size-44 text-white/10 transition-transform duration-500 motion-base group-hover:rotate-45"
              >
                {Array.from({ length: portal.rings }, (_, k) => (
                  <ellipse
                    key={k}
                    cx="100"
                    cy="100"
                    rx={44 + k * 18}
                    ry={20 + k * 8}
                    fill="none"
                    stroke="currentColor"
                    transform={`rotate(${-22 + k * 14} 100 100)`}
                  />
                ))}
                <circle cx="100" cy="100" r="9" fill="currentColor" />
              </svg>

              <span className="flex size-10 items-center justify-center rounded-lg bg-[#313131] text-primary">
                <portal.icon size={20} aria-hidden="true" />
              </span>
              <h3 className="heading-6 mt-6 text-white">{portal.name}</h3>
              <p className="caption-5 mt-3 leading-relaxed text-[#9B9B9B]">{portal.description}</p>

              <ul className="mt-7 space-y-2.5 border-t border-white/10 pt-6">
                {portal.points.map((point) => (
                  <li key={point} className="flex gap-3 caption-5 text-[#9B9B9B]">
                    <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                    {point}
                  </li>
                ))}
              </ul>

              <Link
                href={portal.href}
                className="flat-button button-sm mt-9 inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2"
              >
                Open demo
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </Link>
              <span className="sr-only">Portal {i + 1}</span>
            </article>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
