import React, { ReactNode } from "react";
import { PortfolioProps } from "@/utils/getPortfolioProps";
import {
  formatMonth,
  formatPhone,
  realLink,
  stripBullet,
} from "@/utils/format";
import { VersionId, versions } from "@/utils/versions";

export type Action =
  | { type: "open"; url: string }
  | { type: "goto"; version: VersionId }
  | { type: "toggleShuffle" }
  | { type: "defaults" }
  | { type: "reboot" }
  | { type: "confirm"; message: string; then: Action };

export const SAVE_AND_EXIT: Action = {
  type: "confirm",
  message: "Save configuration changes and exit setup now?",
  then: { type: "goto", version: "classic" },
};

export type Item = {
  key: string;
  label: string;
  value?: string;
  help: string;
  action?: Action;
  /** Shown in a second box while this row is selected */
  detail?: { title: string; body: ReactNode };
};

export type Tab = {
  id: string;
  label: string;
  boxTitle: string;
  items: Item[];
  columns?: boolean;
  footer?: { title: string; body: ReactNode };
};

const RESTART: Action = {
  type: "confirm",
  message: "Reboot the system now?",
  then: { type: "reboot" },
};

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="space-y-1">
    {items.map((item, i) => (
      <li key={i} className="flex gap-2">
        <span className="text-bios-cyan">{">"}</span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

const bar = (level: number) => {
  const filled = Math.round(level / 5);
  return "█".repeat(filled) + "░".repeat(20 - filled);
};

const handle = (url: string) => {
  try {
    return new URL(url).pathname.replace(/^\/|\/$/g, "");
  } catch {
    return url;
  }
};

export const buildTabs = ({
  pageInfo,
  experiences,
  skills,
  projects,
  socials,
}: PortfolioProps): Tab[] => {
  const phone = formatPhone(pageInfo.phoneNumber ?? "");
  const mailto: Action = { type: "open", url: `mailto:${pageInfo.email}` };
  const call: Action = {
    type: "open",
    url: `tel:${phone.replace(/[^+\d]/g, "")}`,
  };

  return [
    {
      id: "main",
      label: "Main",
      boxTitle: "System Information",
      items: [
        {
          key: "name",
          label: "User Name",
          value: pageInfo.name,
          help: "Name detected by the system during POST.",
        },
        {
          key: "role",
          label: "Job Type",
          value: pageInfo.role,
          help: "The role this firmware is configured for.",
        },
        {
          key: "address",
          label: "Location",
          value: pageInfo.address,
          help: "Physical location of the mainboard.",
        },
        {
          key: "email",
          label: "E-Mail",
          value: pageInfo.email,
          help: "Press Enter to open your mail client.",
          action: mailto,
        },
        {
          key: "phone",
          label: "Telephone",
          value: phone,
          help: "Press Enter to dial this number.",
          action: call,
        },
      ],
      footer: { title: "Background", body: pageInfo.backgroundInformation },
    },
    {
      id: "experience",
      label: "Experience",
      boxTitle: "Career Boot Sequence",
      items: experiences.map((e) => {
        const period = `${formatMonth(e.dateStarted)} - ${
          e.isCurrentlyWorkingHere ? "Present" : formatMonth(e.dateEnded)
        }`;
        const tech = e.technologies.filter(Boolean).map((t) => t.title);
        return {
          key: e._id,
          label: e.company,
          value: period,
          help: [
            e.jobTitle,
            e.company,
            period,
            e.isCurrentlyWorkingHere ? "\nStatus: ACTIVE" : "",
            tech.length ? `\nTech: ${tech.join(", ")}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
          detail: {
            title: `${e.jobTitle} @ ${e.company}`,
            body: <Bullets items={e.points.map(stripBullet)} />,
          },
        };
      }),
    },
    {
      id: "skills",
      label: "Skills",
      boxTitle: "Installed Modules",
      columns: true,
      items: skills.map((s) => ({
        key: s._id,
        label: s.title,
        value: `${bar(s.progress)} ${s.progress}%`,
        help: `${s.title}\n\nProficiency: ${s.progress}%\nModule status: OK`,
      })),
    },
    {
      id: "projects",
      label: "Projects",
      boxTitle: "Bootable Volumes",
      items: projects.map((p) => {
        const link = realLink(p.linkToBuild);
        const [intro, ...rest] = (p.summary ?? "").trim().split(/\s*\n\s*/);
        const tech = p.technologies.filter(Boolean).map((t) => t.title);
        return {
          key: p._id,
          label: p.title,
          help: link
            ? `${p.title}\n\nPress Enter to open the project.`
            : `${p.title}\n\nNo public link for this volume.`,
          action: link ? { type: "open", url: link } : undefined,
          detail: {
            title: p.title,
            body: (
              <div className="space-y-2">
                <p>{intro}</p>
                {rest.length > 0 && <Bullets items={rest} />}
                {tech.length > 0 && (
                  <p className="text-bios-cyan">
                    Tech:{" "}
                    <span className="text-bios-yellow">{tech.join(" / ")}</span>
                  </p>
                )}
                {link && (
                  <p>
                    Open:{" "}
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-bios-cyan underline break-all"
                    >
                      {link}
                    </a>
                  </p>
                )}
              </div>
            ),
          },
        };
      }),
    },
    {
      id: "contact",
      label: "Contact",
      boxTitle: "Peripheral Connections",
      items: [
        {
          key: "email",
          label: "Send E-Mail",
          value: pageInfo.email,
          help: "Press Enter to open your mail client.",
          action: mailto,
        },
        {
          key: "phone",
          label: "Call",
          value: phone,
          help: "Press Enter to dial this number.",
          action: call,
        },
        ...socials.map((s) => ({
          key: s._id,
          label: s.title,
          value: handle(s.url),
          help: `${s.title}\n\nPress Enter to connect.`,
          action: { type: "open", url: s.url } as Action,
        })),
      ],
      footer: {
        title: "Status",
        body: "Connection ready. I have just what you need, let's talk.",
      },
    },
    {
      id: "boot",
      label: "Boot",
      boxTitle: "Boot Device Priority",
      items: [
        ...versions.map((v) => ({
          key: v.id,
          label: v.name,
          value: v.id === "bios" ? "Current" : v.blurb,
          help: `Boot the ${v.name} version of this portfolio.`,
          action: (v.id === "bios"
            ? RESTART
            : { type: "goto", version: v.id }) as Action,
        })),
        {
          key: "shuffle",
          label: "Random Boot",
          help: "When enabled, refreshing the page boots a different version of the portfolio.",
          action: { type: "toggleShuffle" },
        },
      ],
    },
    {
      id: "exit",
      label: "Exit",
      boxTitle: "Exit Options",
      items: [
        {
          key: "save",
          label: "Save Changes and Exit",
          help: "Save configuration changes and continue to the classic site.",
          action: SAVE_AND_EXIT,
        },
        {
          key: "defaults",
          label: "Load Optimized Defaults",
          help: "Reset all portfolio settings to factory defaults. This turns Random Boot off.",
          action: { type: "defaults" },
        },
        {
          key: "restart",
          label: "Restart System",
          help: "Run the power-on self test again.",
          action: RESTART,
        },
      ],
    },
  ];
};
