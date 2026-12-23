import React, {
  ReactNode,
  useEffect,
  useLayoutEffect as useReactLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { JetBrains_Mono } from "next/font/google";
import { PortfolioProps } from "@/utils/getPortfolioProps";
import {
  ChatMessage,
  MAX_ANSWER,
  MAX_MESSAGES,
  MAX_QUESTION,
} from "@/utils/chat";
import { isSection, readSection, writeSection } from "@/utils/section";
import { useSwitchVersion } from "@/components/VersionTransition";
import { buildCommands, Ext, Result } from "./commands";

// React warns about layout effects while rendering on the server
const useLayoutEffect =
  typeof window === "undefined" ? useEffect : useReactLayoutEffect;

const mono = JetBrains_Mono({ subsets: ["latin"] });

type Entry =
  | { kind: "input"; text: string }
  | { kind: "result"; result: Result }
  | { kind: "answer"; text: string; note?: string }
  | { kind: "note"; text: string };

const VERBS = [
  "Overengineering",
  "Caffeinating",
  "Refactoring the answer",
  "Consulting the résumé",
  "Adding a microservice",
  "Bikeshedding",
  "Centering a div",
];

const ERRORS: Record<string, string> = {
  offline:
    "The AI isn't plugged in right now, but the commands still work. Try /about, /experience or /projects.",
  rate: "You've hit the question limit. Take a coffee break, or keep going with the / commands.",
  invalid: "That question couldn't be read. Try rephrasing it.",
};
const DEFAULT_ERROR =
  "The AI didn't answer. Try again in a moment, or use the / commands.";

// Handled by the terminal itself instead of commands.tsx
const BUILT_IN = [
  { name: "clear", description: "Start over" },
  { name: "help", description: "Show this list" },
];

const linkify = (text: string): ReactNode[] =>
  text.split(/(https?:\/\/[^\s)>,]+[^\s)>,.])/g).map((part, i) =>
    i % 2 ? (
      <Ext key={i} href={part}>
        {part}
      </Ext>
    ) : (
      part
    )
  );

/** The portfolio as a coding-agent style terminal. */
const Terminal = (props: PortfolioProps) => {
  const { pageInfo } = props;
  const switchTo = useSwitchVersion();
  const firstName = pageInfo.name.split(" ")[0];
  const commands = useMemo(
    () => buildCommands(props, switchTo),
    [props, switchTo]
  );
  const allCommands = [...commands, ...BUILT_IN];

  const [entries, setEntries] = useState<Entry[]>([]);
  const [value, setValue] = useState("");
  const [menuIndex, setMenuIndex] = useState(0);
  const [menuClosed, setMenuClosed] = useState(false);
  const [streaming, setStreaming] = useState<string | null>(null); // null when idle
  const [verb, setVerb] = useState(VERBS[0]);
  const [seconds, setSeconds] = useState(0);

  const chat = useRef<ChatMessage[]>([]);
  const history = useRef<string[]>([]);
  const historyIndex = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const lastInput = useRef<HTMLDivElement>(null);
  const following = useRef(true); // false once the reader scrolls up

  const busy = streaming !== null;
  const matches =
    value.startsWith("/") && !value.includes(" ") && !menuClosed
      ? allCommands.filter((c) =>
          c.name.startsWith(value.slice(1).toLowerCase())
        )
      : [];
  const menuSelected = Math.min(menuIndex, matches.length - 1);

  // Don't pop up the keyboard on phones
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus();
    return () => abort.current?.abort();
  }, []);

  // Arriving from another version: open the section that was being read
  useEffect(() => {
    const section = readSection();
    const command = commands.find((c) => c.name === section);
    if (command)
      setEntries([
        { kind: "input", text: `/${command.name}` },
        { kind: "result", result: command.run("") },
      ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Command output is read from its start; an AI answer is followed as it grows
  const last = entries[entries.length - 1];
  useLayoutEffect(() => {
    const box = scroller.current;
    if (!box || !last) return;
    if (last.kind === "result") {
      const input = lastInput.current;
      if (input)
        box.scrollTop +=
          input.getBoundingClientRect().top -
          box.getBoundingClientRect().top -
          16;
    } else if (following.current) {
      box.scrollTop = box.scrollHeight;
    }
  }, [last, streaming]);

  useEffect(() => {
    if (!busy) return;
    setSeconds(0);
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [busy]);

  const add = (...items: Entry[]) => setEntries((e) => [...e, ...items]);

  const ask = async (question: string) => {
    const controller = new AbortController();
    abort.current = controller;
    setVerb(VERBS[Math.floor(Math.random() * VERBS.length)]);
    setStreaming("");

    let answer = "";
    let note: string | undefined;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: [
            ...chat.current,
            { role: "user", content: question },
          ].slice(-MAX_MESSAGES),
        }),
      });
      if (!res.ok || !res.body) {
        const { error } = await res.json().catch(() => ({ error: "" }));
        note = ERRORS[error] ?? DEFAULT_ERROR;
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { done, value: chunk } = await reader.read();
          if (done) break;
          answer += decoder.decode(chunk, { stream: true });
          setStreaming(answer);
        }
        if (!answer.trim()) note = DEFAULT_ERROR;
      }
    } catch {
      note = controller.signal.aborted
        ? "Interrupted by user"
        : answer
          ? "The connection dropped partway through"
          : DEFAULT_ERROR;
    }

    if (answer.trim()) {
      chat.current = [
        ...chat.current,
        { role: "user", content: question } as const,
        { role: "assistant", content: answer.slice(0, MAX_ANSWER) } as const,
      ].slice(-(MAX_MESSAGES - 1));
      add({ kind: "answer", text: answer.trim(), note });
    } else if (note) {
      add({ kind: "note", text: note });
    }
    setStreaming(null);
  };

  const submit = (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    setValue("");
    setMenuIndex(0);
    setMenuClosed(false);
    following.current = true;
    history.current.push(text);
    historyIndex.current = history.current.length;

    if (!text.startsWith("/")) {
      add({ kind: "input", text });
      ask(text);
      return;
    }

    const [name, ...rest] = text.slice(1).split(/\s+/);
    if (name.toLowerCase() === "clear") {
      setEntries([]);
      writeSection(undefined);
      chat.current = [];
      return;
    }
    if (name.toLowerCase() === "help") {
      add({ kind: "input", text }, { kind: "result", result: help });
      return;
    }
    const command = commands.find((c) => c.name === name.toLowerCase());
    if (command && isSection(command.name)) writeSection(command.name);
    add(
      { kind: "input", text },
      command
        ? { kind: "result", result: command.run(rest.join(" ")) }
        : { kind: "note", text: `Unknown command: /${name}. Try /help.` }
    );
  };

  const help: Result = {
    call: "Read(help.md)",
    summary: "Type a command, or just ask a question",
    body: (
      <div>
        {allCommands.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => submit(`/${c.name}`)}
            className="flex w-full gap-3 text-left hover:text-white"
          >
            <span className="w-[12ch] shrink-0 text-[#7cc4d4]">/{c.name}</span>
            <span>{c.description}</span>
          </button>
        ))}
      </div>
    ),
  };

  const recall = (step: number) => {
    const next = historyIndex.current + step;
    if (next < 0 || next > history.current.length) return;
    historyIndex.current = next;
    setValue(history.current[next] ?? "");
    setMenuClosed(true); // so the arrows keep moving through history
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const menuOpen = matches.length > 0;
    if (e.key === "Enter") {
      submit(menuOpen ? `/${matches[menuSelected].name}` : value);
    } else if (e.key === "Tab" && menuOpen) {
      setValue(`/${matches[menuSelected].name} `);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const step = e.key === "ArrowDown" ? 1 : -1;
      if (menuOpen)
        setMenuIndex((menuSelected + step + matches.length) % matches.length);
      else recall(step);
    } else if (e.key === "Escape") {
      if (busy) abort.current?.abort();
      else if (menuOpen) setMenuClosed(true);
      else setValue("");
    } else {
      return;
    }
    e.preventDefault();
  };

  return (
    <main
      className={`h-dvh flex flex-col bg-[#161718] text-neutral-300 text-[13px] md:text-sm leading-relaxed ${mono.className}`}
      onClick={() => {
        // Clicking anywhere types, as in a real terminal, unless selecting text
        if (
          window.matchMedia("(pointer: fine)").matches &&
          !window.getSelection()?.toString()
        )
          input.current?.focus();
      }}
    >
      <div
        ref={scroller}
        onScroll={(e) => {
          const box = e.currentTarget;
          following.current =
            box.scrollHeight - box.scrollTop - box.clientHeight < 40;
        }}
        className="flex-1 min-h-0 overflow-y-auto [scrollbar-color:#404040_transparent]"
      >
        <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-4">
          <div className="border border-[#2C6975] rounded-lg p-4 md:p-5 space-y-3">
            <h1 className="text-white">
              <span aria-hidden="true" className="text-[#7cc4d4]">
                ✻{" "}
              </span>
              Welcome to <b>{pageInfo.name}</b>
              <span className="text-neutral-400"> v3.0.0-overengineered</span>
            </h1>
            <p>
              {pageInfo.role} in {pageInfo.address}. Ask me anything about{" "}
              {firstName}&apos;s work, or run a command:
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                "/about",
                "/experience",
                "/skills",
                "/projects",
                "/contact",
                "/switch",
                "/help",
              ].map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={busy}
                  onClick={() => submit(c)}
                  className="px-2 py-1 rounded border border-neutral-700 text-[#7cc4d4] hover:border-[#7cc4d4] disabled:opacity-50"
                >
                  {c}
                </button>
              ))}
            </div>
            <p className="text-neutral-400">cwd: ~/overengineered-portfolio</p>
          </div>

          <div role="log" className="space-y-4">
            {entries.map((entry, i) => (
              <div key={i} ref={entry.kind === "input" ? lastInput : undefined}>
                <EntryView entry={entry} />
              </div>
            ))}
          </div>

          {busy && (
            <>
              {streaming && (
                <Reply>
                  <span className="whitespace-pre-wrap">{streaming}</span>
                </Reply>
              )}
              <p className="text-[#7cc4d4]">
                <span
                  aria-hidden="true"
                  className="inline-block motion-safe:animate-spin [animation-duration:2s]"
                >
                  ✻
                </span>{" "}
                {verb}...{" "}
                <button
                  type="button"
                  onClick={() => abort.current?.abort()}
                  className="text-neutral-400 hover:text-white"
                >
                  ({seconds}s · esc to interrupt)
                </button>
              </p>
            </>
          )}
        </div>
      </div>

      <div className="shrink-0 w-full max-w-4xl mx-auto px-4 md:px-6 pb-16">
        <div className="flex items-center gap-2 border border-neutral-600 focus-within:border-[#7cc4d4] rounded-lg px-3">
          <span aria-hidden="true" className="text-neutral-400">
            {">"}
          </span>
          {/* 16px text on phones, or iOS zooms in on focus */}
          <input
            ref={input}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setMenuIndex(0);
              setMenuClosed(false);
            }}
            onKeyDown={onKeyDown}
            maxLength={MAX_QUESTION}
            aria-label="Ask a question or type a command"
            placeholder={`Ask about ${firstName}, or type /`}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="send"
            className="flex-1 min-w-0 py-3 bg-transparent outline-none text-base md:text-sm text-white placeholder-neutral-400"
          />
        </div>

        {matches.length > 0 ? (
          <div className="pt-2">
            {matches.map((c, i) => (
              <button
                key={c.name}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => submit(`/${c.name}`)}
                className={`flex w-full gap-3 px-3 text-left ${
                  i === menuSelected ? "text-[#7cc4d4]" : "text-neutral-400"
                }`}
              >
                <span className="w-[12ch] shrink-0">/{c.name}</span>
                <span className="truncate">{c.description}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="pt-2 px-3 text-xs text-neutral-400">
            / for commands · AI answers can be wrong, and questions are sent to
            DeepSeek
          </p>
        )}
      </div>
    </main>
  );
};

const Reply = ({ children }: { children: ReactNode }) => (
  <div className="flex gap-2">
    <span aria-hidden="true" className="text-white">
      ●
    </span>
    <div className="min-w-0">{children}</div>
  </div>
);

const Note = ({ children }: { children: ReactNode }) => (
  <p className="flex gap-2 text-neutral-400">
    <span aria-hidden="true">└</span>
    <span>{children}</span>
  </p>
);

const EntryView = ({ entry }: { entry: Entry }) => {
  switch (entry.kind) {
    case "input":
      return (
        <p className="px-2 py-1 rounded bg-neutral-800 text-neutral-200 break-words">
          <span className="text-neutral-400">{"> "}</span>
          {entry.text}
        </p>
      );
    case "result":
      return (
        <Reply>
          <p className="text-white">{entry.result.call}</p>
          <Note>{entry.result.summary}</Note>
          {entry.result.body && (
            <div className="pt-2 space-y-4">{entry.result.body}</div>
          )}
        </Reply>
      );
    case "answer":
      return (
        <Reply>
          <p className="whitespace-pre-wrap break-words">
            {linkify(entry.text)}
          </p>
          {entry.note && <Note>{entry.note}</Note>}
        </Reply>
      );
    case "note":
      return <Note>{entry.text}</Note>;
  }
};

export default Terminal;
