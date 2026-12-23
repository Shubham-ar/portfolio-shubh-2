import React, { ReactNode } from "react";
import { PortfolioProps } from "@/utils/getPortfolioProps";
import {
  formatMonth,
  formatPhone,
  realLink,
  stripBullet,
} from "@/utils/format";
import { isShuffleOn, setShuffle, VersionId, versions } from "@/utils/versions";

export type Result = {
  /** Shown like a tool call, e.g. Read(experience) */
  call: string;
  summary: string;
  body?: ReactNode;
};

export type Command = {
  name: string;
  description: string;
  run: (arg: string) => Result;
};

export const Ext = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => (
  <a
    href={href}
    {...(/^https?:/.test(href)
      ? { target: "_blank", rel: "noopener noreferrer" }
      : {})}
    className="text-[#7cc4d4] underline underline-offset-2 break-all"
  >
    {children}
  </a>
);

const Bullets = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((item, i) => (
      <li key={i} className="flex gap-2">
        <span className="text-neutral-400">-</span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex gap-3">
    <span className="w-[10ch] shrink-0 text-neutral-400">{label}</span>
    <span className="min-w-0">{children}</span>
  </div>
);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Commands answer straight from the Sanity content, without using the model. */
export const buildCommands = (
  { pageInfo, experiences, skills, projects, socials }: PortfolioProps,
  switchTo: (to: VersionId) => void
): Command[] => {
  const phone = formatPhone(pageInfo.phoneNumber ?? "");

  const commands: Command[] = [
    {
      name: "about",
      description: `Who is ${pageInfo.name}?`,
      run: () => ({
        call: "Read(about.md)",
        summary: `${pageInfo.role}, ${pageInfo.address}`,
        body: <p>{pageInfo.backgroundInformation}</p>,
      }),
    },
    {
      name: "experience",
      description: "Where I've worked",
      run: () => ({
        call: "Read(experience.log)",
        summary: `Found ${plural(experiences.length, "job")}`,
        body: experiences.map((e) => (
          <div key={e._id}>
            <p>
              <b className="text-white">{e.jobTitle}</b> @ {e.company}{" "}
              <span className="text-neutral-400">
                ({formatMonth(e.dateStarted)} -{" "}
                {e.isCurrentlyWorkingHere
                  ? "Present"
                  : formatMonth(e.dateEnded)}
                )
              </span>
            </p>
            <Bullets items={e.points.map(stripBullet)} />
          </div>
        )),
      }),
    },
    {
      name: "skills",
      description: "What I work with",
      run: () => ({
        call: "Bash(ls -S ~/skills)",
        summary: `${plural(skills.length, "skill")} installed`,
        body: (
          <div className="grid sm:grid-cols-2 gap-x-8">
            {[...skills]
              .sort((a, b) => b.progress - a.progress)
              .map((s) => (
                <div key={s._id} className="flex gap-2 whitespace-nowrap">
                  <span className="w-[11ch] shrink-0">{s.title}</span>
                  <span aria-hidden="true" className="text-[#7cc4d4]">
                    {"■".repeat(Math.round(s.progress / 10))}
                    <span className="text-neutral-700">
                      {"■".repeat(10 - Math.round(s.progress / 10))}
                    </span>
                  </span>
                  <span className="text-neutral-400">{s.progress}%</span>
                </div>
              ))}
          </div>
        ),
      }),
    },
    {
      name: "projects",
      description: "What I've built",
      run: () => ({
        call: "Bash(git log --all-projects)",
        summary: `Found ${plural(projects.length, "project")}`,
        body: projects.map((p) => {
          const link = realLink(p.linkToBuild);
          const [intro, ...rest] = (p.summary ?? "").trim().split(/\s*\n\s*/);
          return (
            <div key={p._id}>
              <p>
                <b className="text-white">{p.title}</b>{" "}
                <span className="text-neutral-400">
                  {p.technologies
                    .flatMap((t) => (t ? [t.title] : []))
                    .join(", ")}
                </span>
              </p>
              <p>{intro}</p>
              <Bullets items={rest} />
              {link && <Ext href={link}>{link}</Ext>}
            </div>
          );
        }),
      }),
    },
    {
      name: "contact",
      description: "How to reach me",
      run: () => ({
        call: "Read(contact.json)",
        summary: "Replies not guaranteed to be overengineered",
        body: (
          <div>
            <Row label="email">
              <Ext href={`mailto:${pageInfo.email}`}>{pageInfo.email}</Ext>
            </Row>
            <Row label="phone">
              <Ext href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</Ext>
            </Row>
            <Row label="location">{pageInfo.address}</Row>
            {socials.map((s) => (
              <Row key={s._id} label={s.title.toLowerCase()}>
                <Ext href={s.url}>{s.url}</Ext>
              </Row>
            ))}
          </div>
        ),
      }),
    },
    {
      name: "switch",
      description: "Open another version of this site",
      run: (arg) => {
        const target = versions.find((v) => v.id === arg.toLowerCase());
        if (target) {
          switchTo(target.id);
          return {
            call: `Switch(${target.id})`,
            summary:
              target.id === "terminal" ? "Already here" : "See you there",
          };
        }
        return {
          call: "Bash(ls ~/versions)",
          summary: arg
            ? `No version called "${arg}"`
            : `${plural(versions.length, "version")} installed`,
          body: versions.map((v) => (
            <Row key={v.id} label={v.id}>
              <button
                type="button"
                onClick={() => switchTo(v.id)}
                className="text-[#7cc4d4] underline underline-offset-2"
              >
                {v.blurb}
              </button>
              {v.id === "terminal" && " (you are here)"}
            </Row>
          )),
        };
      },
    },
    {
      name: "shuffle",
      description: "Toggle a random version on refresh",
      run: () => {
        const on = !isShuffleOn();
        setShuffle(on);
        return {
          call: `Update(settings.json)`,
          summary: on
            ? "Shuffle on: refresh to get a different version"
            : "Shuffle off: refreshing stays here",
        };
      },
    },
  ];

  return commands;
};
