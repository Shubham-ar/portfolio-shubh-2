import React, { useEffect, useState } from "react";
import { isShuffleOn, setShuffle } from "@/utils/versions";
import { BiosBox, BiosRow } from "./BiosBox";
import { Action, Tab } from "./tabs";
import styles from "./Bios.module.css";

type Props = {
  name: string;
  tabs: Tab[];
  onReboot: () => void;
};

type Dialog = { message: string; onYes?: () => void };

const HELP =
  "Left / Right : change menu\nUp / Down : select item\nEnter : open item\nEsc : exit menu\nF10 : save and exit";

const SAVE = "Save configuration changes and exit setup now?";

const Key = ({ name, children }: { name: string; children: string }) => (
  <span>
    <b>{name}</b> {children}
  </span>
);

const SetupUtility = ({ name, tabs, onReboot }: Props) => {
  const [tabIndex, setTabIndex] = useState(0);
  const [selected, setSelected] = useState(0);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [shuffle, setShuffleState] = useState(isShuffleOn);

  const tab = tabs[tabIndex];
  const item = tab.items[selected];

  const changeTab = (next: number) => {
    setTabIndex((next + tabs.length) % tabs.length);
    setSelected(0);
  };

  const run = (action?: Action) => {
    switch (action?.type) {
      case "open":
        if (/^https?:/.test(action.url))
          window.open(action.url, "_blank", "noopener,noreferrer");
        else window.location.href = action.url;
        break;
      case "goto":
        window.location.assign(action.path);
        break;
      case "toggleShuffle":
        setShuffle(!shuffle);
        setShuffleState(!shuffle);
        break;
      case "reboot":
        setDialog({ message: action.message, onYes: onReboot });
        break;
      case "notice":
        setDialog({ message: action.message });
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
          setDialog({ message: SAVE, onYes: onReboot });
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
      className={`relative h-full flex flex-col bg-bios-blue text-bios-gray leading-snug text-[clamp(13px,1.5vw,16px)] ${styles.glow}`}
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

      <div className="flex-1 min-h-0 overflow-auto p-3 grid grid-cols-1 md:grid-cols-[1fr_240px] gap-3">
        <div className="min-w-0 space-y-5">
          <BiosBox title={tab.boxTitle}>
            <div
              className={tab.columns ? "grid lg:grid-cols-2 gap-x-6" : undefined}
            >
              {tab.items.map((it, i) => (
                <BiosRow
                  key={it.key}
                  selected={i === selected}
                  onSelect={() => setSelected(i)}
                  onActivate={() => run(it.action)}
                >
                  <span className={tab.columns ? "w-[10ch]" : "sm:w-[24ch]"}>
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
        <Key name="F10">Save</Key>
      </div>

      {dialog && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="border-[3px] border-double border-bios-yellow bg-bios-blue px-6 py-4 max-w-[420px] text-center">
            <p className="text-bios-white whitespace-pre-line mb-3">
              {dialog.message}
            </p>
            <div className="flex justify-center gap-6 text-bios-yellow">
              {dialog.onYes ? (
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
          </div>
        </div>
      )}
    </div>
  );
};

export default SetupUtility;
