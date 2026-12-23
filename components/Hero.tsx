import React, { useEffect, useState } from "react";
import { Cursor, useTypewriter } from "react-simple-typewriter";
import { Experience, PageInfo, Social } from "@/typings";
import { imageUrl } from "@/utils/imageUrl";
import { useSwitchVersion } from "./VersionTransition";
import Dimensioned from "./Dimensioned";
import Figure from "./Figure";

type Props = {
  pageInfo: PageInfo;
  experiences: Experience[];
  socials: Social[];
};

const LINES = ["Guy-who-loves-Coffee.jsx", "<ButLovesToCodeMore/>"];

const Typed = () => {
  const [text] = useTypewriter({ words: LINES, loop: true, delaySpeed: 2000 });
  return (
    <>
      {text}
      <Cursor cursorColor="#2C6975" />
    </>
  );
};

const Hero = ({ pageInfo, experiences, socials }: Props) => {
  const switchTo = useSwitchVersion();
  const [typing, setTyping] = useState<boolean>(); // unknown until mounted

  useEffect(
    () =>
      setTyping(!window.matchMedia("(prefers-reduced-motion: reduce)").matches),
    []
  );

  const current = experiences.find((e) => e.isCurrentlyWorkingHere);

  const block: [string, React.ReactNode][] = [
    ["Drawn by", pageInfo.name],
    ["Title", pageInfo.role],
    ...(current ? [["Employer", current.company] as [string, string]] : []),
    ["Location", pageInfo.address],
    [
      "Links",
      <span key="links" className="flex flex-wrap gap-x-4">
        {socials.map((s) => (
          <a
            key={s._id}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link"
          >
            {s.title}
          </a>
        ))}
      </span>,
    ],
  ];

  return (
    <section
      id="hero"
      className="sheet scroll-mt-12 min-h-[calc(100svh-3rem)] flex flex-col justify-center gap-10 pt-8 pb-20"
    >
      <Dimensioned>
        <h1 className="display text-[clamp(3.4rem,13.2vw,min(14rem,22vh))] leading-[0.82] -ml-[0.04em] pb-[0.06em]">
          {pageInfo.name.split(" ").map((word) => (
            <span key={word} className="block">
              {word}{" "}
            </span>
          ))}
        </h1>
      </Dimensioned>

      <div className="grid md:grid-cols-12 gap-8 items-end">
        <div className="md:col-span-7 xl:col-span-6 space-y-6">
          <p className="text-xl md:text-3xl font-medium leading-snug">
            {pageInfo.role} in {pageInfo.address}
            {current && (
              <>
                , currently at{" "}
                <span className="text-accent">{current.company}</span>
              </>
            )}
            .
          </p>
          <p aria-hidden="true" className="label text-ink/70 min-h-[1.5em]">
            {typing ? <Typed /> : typing === false && LINES.join(" ")}
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#projects" className="button-solid">
              See projects
            </a>
            <a href="#contact" className="button-line">
              Get in touch
            </a>
          </div>
          <p className="max-w-[52ch] text-ink/80">
            Yes, it&apos;s overengineered. The same portfolio also runs as a{" "}
            <button
              type="button"
              className="link"
              onClick={(e) => switchTo("bios", { x: e.clientX, y: e.clientY })}
            >
              BIOS
            </button>{" "}
            and an{" "}
            <button
              type="button"
              className="link"
              onClick={(e) =>
                switchTo("terminal", { x: e.clientX, y: e.clientY })
              }
            >
              AI terminal
            </button>
            .
          </p>
        </div>

        <div className="hidden lg:block lg:col-span-2 xl:col-start-8">
          <Figure
            eager
            src={imageUrl(pageInfo.heroImage, 480, 600)}
            alt={pageInfo.name}
            caption="Fig. 1: author"
            className="aspect-[4/5] object-cover"
          />
        </div>

        <dl className="md:col-span-5 lg:col-span-3 border border-ink divide-y divide-ink bg-paper">
          {block.map(([term, value]) => (
            <div
              key={term}
              className="grid grid-cols-[6.5rem_1fr] md:block px-3 py-1.5"
            >
              <dt className="label">{term}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Hero;
