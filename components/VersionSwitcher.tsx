import React, { useEffect, useState } from "react";
import {
  ArrowPathIcon,
  CommandLineIcon,
  CpuChipIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/outline";
import {
  isShuffleOn,
  onShuffleChange,
  setShuffle,
  VersionId,
  versions,
} from "@/utils/versions";
import { useSwitchVersion } from "./VersionTransition";

const ICONS = {
  classic: GlobeAltIcon,
  bios: CpuChipIcon,
  terminal: CommandLineIcon,
};

const THEMES: Record<VersionId, { bar: string; pill: string; on: string }> = {
  classic: {
    bar: "bg-white/90 border-gray-200 text-gray-600 shadow-lg",
    pill: "bg-[#2C6975]",
    on: "text-white",
  },
  bios: {
    bar: "bg-[#1b1b1d] border-[#38383c] text-neutral-400",
    pill: "bg-bios-gray",
    on: "text-bios-blue",
  },
  terminal: {
    bar: "bg-[#1f2123] border-neutral-700 text-neutral-400",
    pill: "bg-[#7cc4d4]",
    on: "text-neutral-900",
  },
};

/** The one control shared by every version, always at the bottom centre. */
const VersionSwitcher = ({
  current,
  busy,
}: {
  current: VersionId;
  busy: boolean;
}) => {
  const switchTo = useSwitchVersion();
  const [shuffle, setShuffleState] = useState(false);
  const theme = THEMES[current];
  const index = versions.findIndex((v) => v.id === current);

  useEffect(() => {
    setShuffleState(isShuffleOn());
    return onShuffleChange(setShuffleState);
  }, []);

  return (
    <nav
      aria-label="Portfolio version"
      className={`fixed bottom-2 left-1/2 -translate-x-1/2 z-[110] flex items-center p-1 rounded-full border text-sm font-medium backdrop-blur transition-colors duration-500 ${theme.bar}`}
    >
      <div className="relative flex">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-12 sm:w-28 rounded-full transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none ${theme.pill}`}
          style={{ transform: `translateX(${index * 100}%)` }}
        />
        {versions.map((version) => {
          const Icon = ICONS[version.id];
          const active = version.id === current;
          return (
            <a
              key={version.id}
              href={version.path}
              aria-label={version.name}
              aria-current={active ? "page" : undefined}
              title={version.blurb}
              // Keep keyboard focus with the page when clicked by mouse
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                // Let people open a version in a new tab
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                if (busy) return;
                const box = e.currentTarget.getBoundingClientRect();
                switchTo(version.id, {
                  x: box.left + box.width / 2,
                  y: box.top + box.height / 2,
                });
              }}
              className={`relative w-12 sm:w-28 h-9 flex items-center justify-center gap-2 rounded-full transition-colors duration-300 ${
                active ? theme.on : "hover:opacity-70"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="hidden sm:inline">{version.name}</span>
            </a>
          );
        })}
      </div>
      <button
        type="button"
        aria-pressed={shuffle}
        aria-label="Surprise me: open a different version on refresh"
        title={
          shuffle
            ? "Surprise me is on: refresh for a different version"
            : "Surprise me: open a different version on refresh"
        }
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setShuffle(!shuffle)}
        className={`relative h-9 w-10 ml-1 flex items-center justify-center rounded-full transition-opacity ${
          shuffle ? "" : "opacity-50 hover:opacity-100"
        }`}
      >
        <ArrowPathIcon
          className={`h-5 w-5 transition-transform duration-500 ${
            shuffle ? "rotate-180" : ""
          }`}
        />
        {shuffle && (
          <span
            aria-hidden="true"
            className={`absolute top-1 right-1.5 h-2 w-2 rounded-full ${theme.pill}`}
          />
        )}
      </button>
    </nav>
  );
};

export default VersionSwitcher;
