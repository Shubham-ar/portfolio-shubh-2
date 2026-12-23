import React, { useEffect, useState } from "react";
import { SECTIONS, SectionId, writeSection } from "@/utils/section";

/** Sticky rather than fixed, so it stays put while a version switch animates. */
function Header({ name }: { name: string }) {
  const [active, setActive] = useState<SectionId>();

  useEffect(() => {
    // Leave the URL alone until the visitor moves, or opening a link to a
    // section could lose it before the page has scrolled there
    let moved = false;
    const onMove = () => (moved = true);
    const events = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
    events.forEach((e) =>
      window.addEventListener(e, onMove, { passive: true })
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.isIntersecting);
        if (!entry) return;
        const id = SECTIONS.find((s) => s === entry.target.id);
        setActive(id);
        if (moved) writeSection(id);
      },
      { rootMargin: "-40% 0px -59% 0px" }
    );
    ["hero", ...SECTIONS].forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => {
      observer.disconnect();
      events.forEach((e) => window.removeEventListener(e, onMove));
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-paper/95 border-b border-ink">
      <div className="sheet flex items-center justify-between h-12">
        <a href="#hero" className="hidden md:block font-bold hover:text-accent">
          {name}
        </a>
        <nav aria-label="Sections" className="w-full md:w-auto">
          <ul className="flex justify-between md:gap-8">
            {SECTIONS.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "location" : undefined}
                  className={`flex items-center h-12 capitalize text-[13px] sm:text-sm border-b-2 transition-colors hover:text-accent ${
                    active === id
                      ? "border-accent text-accent font-semibold"
                      : "border-transparent"
                  }`}
                >
                  {id}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
