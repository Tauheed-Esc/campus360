"use client";

import { useEffect, useRef } from "react";

const lines = ["Smarter Campuses.", "Happier Communities."];

export function TaglineReveal() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const words = Array.from(node.querySelectorAll<HTMLElement>("[data-word]"));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        words.forEach((word, index) => {
          window.setTimeout(
            () => word.classList.add("is-visible"),
            Math.min(index * 60, 400)
          );
        });
        observer.disconnect();
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  let index = 0;

  return (
    <section
      ref={ref}
      className="mx-auto max-w-3xl px-6 py-32 text-center sm:px-8"
      aria-label="Campus360 promise"
    >
      <h2 className="heading-3">
        {lines.map((line) => (
          <span key={line} className="block">
            {line.split(" ").map((word) => {
              const current = index++;
              return (
                <span
                  key={`${line}-${current}`}
                  data-word
                  className="tagline-word inline-block"
                  style={{ transitionDelay: `${Math.min(current * 60, 400)}ms` }}
                >
                  {word}&nbsp;
                </span>
              );
            })}
          </span>
        ))}
      </h2>
    </section>
  );
}
