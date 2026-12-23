import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/router";
import { readSection } from "@/utils/section";
import { takeArrival, VersionId, versions } from "@/utils/versions";
import VersionSwitcher from "./VersionSwitcher";
import styles from "./VersionTransition.module.css";

type Point = { x: number; y: number };
type Phase = "leave" | "hold" | "enter";
type Transition = {
  to: VersionId;
  phase: Phase;
  origin?: Point;
  scrollY: number;
};

const DURATION = { leave: 600, hold: 550, enter: 700 };
const REDUCED = { leave: 150, hold: 300, enter: 150 };

const TAGLINES: Record<VersionId, string> = {
  classic: "Removing some of the overengineering",
  bios: "Restarting in firmware mode",
  terminal: "Dropping you into a shell",
};

const ROWS = 14;

const SwitchContext = createContext<(to: VersionId, origin?: Point) => void>(
  () => {}
);

/** Switches to another version with its transition. */
export const useSwitchVersion = () => useContext(SwitchContext);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Wraps every page. The switcher sits outside the page, so it stays put while
 * the version underneath is swapped.
 */
const VersionTransition = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const current = versions.find((v) => v.path === router.pathname)?.id;
  const [transition, setTransition] = useState<Transition | null>(null);
  const running = useRef(false);

  const play = useCallback(
    async (
      to: VersionId,
      origin?: Point,
      navigate?: () => Promise<unknown>
    ) => {
      if (running.current) return;
      running.current = true;
      const show = (phase: Phase) =>
        setTransition({ to, phase, origin, scrollY: window.scrollY });
      const time = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? REDUCED
        : DURATION;
      try {
        if (navigate) {
          show("leave");
          await wait(time.leave);
        }
        show("hold");
        await Promise.all([wait(time.hold), navigate?.()]);
        await wait(50); // let the new page scroll to its section
        show("enter");
        await wait(time.enter);
      } finally {
        setTransition(null);
        running.current = false;
      }
    },
    []
  );

  const switchTo = useCallback(
    (to: VersionId, origin?: Point) => {
      const target = versions.find((v) => v.id === to);
      if (!target || to === current) return;
      const section = readSection();
      const url = target.path + (section ? `#${section}` : "");
      play(to, origin, () => router.push(url));
    },
    [current, play, router]
  );

  // A shuffled refresh lands here by a full page load: play the second half
  useEffect(() => {
    if (takeArrival() && current) play(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Have the other versions ready before they're asked for
  useEffect(() => {
    if (current) versions.forEach((v) => router.prefetch(v.path));
  }, [current, router]);

  // Keys pressed mid-switch shouldn't reach either version
  const active = transition !== null;
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.setAttribute("data-switching", ""); // hides the scrollbar
    const block = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener("keydown", block, true);
    return () => {
      root.removeAttribute("data-switching");
      window.removeEventListener("keydown", block, true);
    };
  }, [active]);

  if (!current) return <>{children}</>; // not a version, e.g. the CMS studio

  const { to, phase, origin, scrollY = 0 } = transition ?? {};
  const target = versions.find((v) => v.id === to);

  return (
    <SwitchContext.Provider value={switchTo}>
      <div className="min-h-dvh overflow-clip bg-black">
        <div
          className={to && phase ? (styles[`${phase}-${to}`] ?? "") : undefined}
          // Long pages scroll, so animate just the part that's on screen
          style={
            phase && phase !== "hold"
              ? {
                  transformOrigin: `50% calc(${scrollY}px + 50dvh)`,
                  clipPath:
                    phase === "leave"
                      ? `inset(${scrollY}px 0 calc(100% - ${scrollY}px - 100dvh) 0)`
                      : undefined,
                }
              : undefined
          }
        >
          {children}
        </div>
      </div>

      {target && phase && (
        <div
          className={`${styles.cover} ${styles[`cover-${to}`]} ${styles[phase]}`}
          style={
            {
              "--x": origin ? `${origin.x}px` : "50%",
              "--y": origin ? `${origin.y}px` : "100%",
            } as React.CSSProperties
          }
        >
          {to === "classic" && <div className={styles.burst} />}
          {to === "terminal" && (
            <div className={styles.rows} aria-hidden="true">
              {Array.from({ length: ROWS }, (_, i) => (
                <div
                  key={i}
                  className={styles.row}
                  style={{ animationDelay: `${((i * 7) % ROWS) * 24}ms` }}
                >
                  <span>
                    {`[${(i * 0.0137).toFixed(4)}] mounting /dev/portfolio${i} ... ok`}
                  </span>
                </div>
              ))}
            </div>
          )}
          {/* The CRT needs a clear view of the page collapsing and powering on */}
          {(to !== "bios" || phase === "hold") && (
            <div className={styles.label} role="status">
              <strong>{target.name}</strong>
              <small>
                {TAGLINES[target.id]}
                <span className={styles.caret}>_</span>
              </small>
            </div>
          )}
        </div>
      )}

      <VersionSwitcher current={to ?? current} busy={active} />
    </SwitchContext.Provider>
  );
};

export default VersionTransition;
