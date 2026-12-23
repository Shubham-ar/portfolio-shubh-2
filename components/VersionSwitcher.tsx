import React, { useEffect, useRef, useState } from "react";
import { Squares2X2Icon } from "@heroicons/react/24/solid";
import { isShuffleOn, setShuffle, versions, VersionId } from "@/utils/versions";

const VersionSwitcher = ({ current }: { current: VersionId }) => {
  const [open, setOpen] = useState(false);
  const [shuffle, setShuffleState] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => setShuffleState(isShuffleOn()), []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="fixed bottom-4 left-4 z-40 text-sm text-black">
      {open && (
        <div className="absolute bottom-12 left-0 w-60 p-2 rounded-xl bg-white shadow-xl border border-gray-200">
          {versions.map((version) => (
            // Plain links: each version is a separate page with its own styles
            <a
              key={version.id}
              href={version.path}
              aria-current={version.id === current ? "page" : undefined}
              className={`block px-3 py-2 rounded-lg hover:bg-[#2C6975]/10 ${
                version.id === current ? "bg-[#2C6975]/10" : ""
              }`}
            >
              <span className="block font-semibold">{version.name}</span>
              <span className="block text-gray-500">{version.blurb}</span>
            </a>
          ))}
          <label className="flex items-center gap-2 px-3 pt-3 pb-1 mt-2 border-t border-gray-200 cursor-pointer">
            <input
              type="checkbox"
              className="accent-[#2C6975]"
              checked={shuffle}
              onChange={(e) => {
                setShuffle(e.target.checked);
                setShuffleState(e.target.checked);
              }}
            />
            Surprise me on refresh
          </label>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-label="Switch version"
        onClick={() => setOpen((o) => !o)}
        className="h-10 flex items-center gap-2 px-3 rounded-full bg-[#2C6975]/80 hover:bg-[#2C6975] text-white transition-colors"
      >
        <Squares2X2Icon className="h-5 w-5" />
        <span className="hidden md:inline">Switch version</span>
      </button>
    </div>
  );
};

export default VersionSwitcher;
