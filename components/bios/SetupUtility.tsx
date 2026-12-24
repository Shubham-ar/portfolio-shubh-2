import React, { useEffect, useRef, useState } from "react";
import { isShuffleOn, onShuffleChange, setShuffle } from "@/utils/versions";
import { isSection, readSection, writeSection } from "@/utils/section";
import { useSwitchVersion } from "@/components/VersionTransition";
import { BiosBox, BiosRow } from "./BiosBox";
import { Action, SAVE_AND_EXIT, Tab } from "./tabs";
import styles from "./Bios.module.css";

type Props = {
  name: string;
  tabs: Tab[];
  onReboot: () => void;
};

type Dialog = { message: string; onYes?: () => void };

const HELP =
  "Left / Right : change menu\nUp / Down : select item\nEnter : open item\nEsc : exit menu\nF10 : save and exit";

const Key = ({ name, children }: { name: string; children: string }) => (
  <span>
    <b>{name}</b> {children}
  </span>
);

const SetupUtility = ({ name, tabs, onReboot }: Props) => {
  const [tabIndex, setTabIndex] = useState(() => {
    const section = readSection();
    return Math.max(
      0,
      tabs.findIndex((t) => t.id === section)
    );
  });
  const [selected, setSelected] = useState(0);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [shuffle, setShuffleState] = useState(isShuffleOn);

  const switchTo = useSwitchVersion();

  const list = useRef<HTMLDivElement>(null);
  const dialogBox = useRef<HTMLDialogElement>(null);

  useEffect(() => onShuffleChange(setShuffleState), []);

  // Point screen readers at the rows, which the arrow keys move through
  useEffect(() => list.current?.focus({ preventScroll: true }), []);

  // A modal dialog keeps focus inside and gives it back when it closes
  useEffect(() => {
    if (dialog) dialogBox.current?.showModal();
    else dialogBox.current?.close();
  }, [dialog]);

  const tab = tabs[tabIndex];
  const item = tab.items[selected];

  const changeTab = (next: number) => {
    const index = (next + tabs.length) % tabs.length;
    const { id } = tabs[index];
    setTabIndex(index);
    setSelected(0);
    if (id === "main") writeSection("about");
    else if (isSection(id)) writeSection(id);
  };

  const run = (action?: Action) => {
    switch (action?.type) {
      case "open":
        if (/^https?:/.test(action.url))
          window.open(action.url, "_blank", "noopener,noreferrer");
        else window.location.href = action.url;
        break;
      case "goto":
        switchTo(action.version);
        break;
      case "toggleShuffle":
        setShuffle(!shuffle);
        break;
      case "reboot":
        onReboot();
        break;
      case "defaults":
        setShuffle(false);
        setDialog({
          message: "Optimized defaults loaded.\nIt was already overengineered.",
        });
        break;
      case "confirm":
        setDialog({ message: action.message, onYes: () => run(action.then) });
        break;
    }
  };

  const confirm = () => {
    setDialog(null);
    dialog?.onYes?.();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // A focused tab, link or dialog button handles its own Enter
      const focused = (e.target as HTMLElement).closest?.("button, a");
      if (e.key === "Enter" && focused) return;

      if (dialog) {
        if (/^(y|enter)$/i.test(e.key)) confirm();
        else if (/^(n|escape)$/i.test(e.key)) setDialog(null);
        else return;
        e.preventDefault();
        return;
      }

      const count = tab.items.length;
      switch (e.key) {
        case "ArrowRight":
          changeTab(tabIndex + 1);
          break;
        case "ArrowLeft":
          changeTab(tabIndex - 1);
          break;
        case "ArrowDown":
          setSelected((selected + 1) % count);
          break;
        case "ArrowUp":
          setSelected((selected - 1 + count) % count);
          break;
        case "Enter":
          run(item?.action);
          break;
        case "Escape":
          changeTab(tabs.length - 1);
          break;
        case "F1":
          setDialog({ message: HELP });
          break;
        case "F10":
          run(SAVE_AND_EXIT);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div
      className={`relative h-full flex flex-col bg-bios-blue text-bios-gray leading-snug text-[clamp(13px,min(1.45vw,2.5vh),40px)] ${styles.glow}`}
    >
      <div className="bg-[#aaaaaa] text-bios-blue text-center py-0.5 px-2 truncate shrink-0">
        ShubhamBIOS Setup Utility - Copyright (C) 1984-
        {new Date().getFullYear()} {name}
      </div>

      <nav className="bg-bios-gray text-bios-blue flex flex-wrap shrink-0">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-current={i === tabIndex ? "page" : undefined}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => changeTab(i)}
            className={`px-3 py-1 sm:py-0.5 ${
              i === tabIndex
                ? "bg-bios-blue text-bios-white"
                : "hover:bg-[#d8d8d8]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="flex-1 min-h-0 overflow-auto p-3 grid grid-cols-1 md:grid-cols-[1fr_15em] gap-[0.8em]">
        <div className="min-w-0 space-y-5">
          <BiosBox title={tab.boxTitle}>
            <div
              ref={list}
              role="listbox"
              tabIndex={0}
              aria-label={tab.boxTitle}
              aria-activedescendant={item && `row-${item.key}`}
              // Two columns fill downwards, so the down arrow moves down
              style={
                {
                  "--rows": Math.ceil(tab.items.length / 2),
                } as React.CSSProperties
              }
              className={`outline-none ${
                tab.columns
                  ? "grid lg:grid-cols-2 lg:grid-flow-col lg:[grid-template-rows:repeat(var(--rows),auto)] gap-x-6"
                  : ""
              }`}
            >
              {tab.items.map((it, i) => (
                <BiosRow
                  key={it.key}
                  id={`row-${it.key}`}
                  selected={i === selected}
                  onClick={() => {
                    setSelected(i);
                    // A row with details opens on the second click, so the
                    // first one can show them
                    if (i === selected || !it.detail) run(it.action);
                  }}
                >
                  <span className={tab.columns ? "w-[15ch] shrink-0" : "sm:w-[24ch]"}>
                    {it.label}
                  </span>
                  {it.action?.type === "toggleShuffle" ? (
                    <span className="text-bios-yellow">
                      [ {shuffle ? "Enabled" : "Disabled"} ]
                    </span>
                  ) : (
                    it.value && (
                      <span
                        className={
                          tab.columns
                            ? "text-bios-cyan"
                            : "text-bios-yellow break-all"
                        }
                      >
                        {tab.columns ? it.value : `[ ${it.value} ]`}
                      </span>
                    )
                  )}
                </BiosRow>
              ))}
            </div>
          </BiosBox>

          {item?.detail && (
            <BiosBox title={item.detail.title}>{item.detail.body}</BiosBox>
          )}
          {tab.footer && (
            <BiosBox title={tab.footer.title}>{tab.footer.body}</BiosBox>
          )}
        </div>

        {/* On phones this would only repeat what the rows already say */}
        <BiosBox title="Item Specific Help" className="hidden md:block">
          <p className="whitespace-pre-line">{item?.help}</p>
        </BiosBox>
      </div>

      <div className="hidden sm:flex flex-wrap gap-x-4 justify-between shrink-0 bg-bios-gray text-bios-blue px-3 py-0.5">
        <Key name="F1">Help</Key>
        <Key name="↑↓">Select Item</Key>
        <Key name="←→">Select Menu</Key>
        <Key name="Enter">Select</Key>
        <Key name="Esc">Exit</Key>
        <Key name="F10">Save and Exit</Key>
      </div>

      <dialog
        ref={dialogBox}
        aria-labelledby="bios-dialog"
        onClose={() => setDialog(null)}
        className="border-[3px] border-double border-bios-yellow bg-bios-blue px-6 py-4 w-fit max-w-[min(28em,90vw)] text-center backdrop:bg-black/50"
      >
        <p
          id="bios-dialog"
          className="text-bios-white whitespace-pre-line mb-3"
        >
          {dialog?.message}
        </p>
        <div className="flex justify-center gap-6 text-bios-yellow [&_button]:outline-none [&_button:focus]:bg-bios-gray [&_button:focus]:text-bios-blue">
          {dialog?.onYes ? (
            <>
              <button type="button" onClick={confirm}>
                [ Y : Yes ]
              </button>
              <button type="button" onClick={() => setDialog(null)}>
                [ N : No ]
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setDialog(null)}>
              [ Enter : Continue ]
            </button>
          )}
        </div>
      </dialog>
    </div>
  );
};

export default SetupUtility;
