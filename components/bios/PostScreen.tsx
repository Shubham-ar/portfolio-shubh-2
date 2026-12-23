import React, { useEffect, useState } from "react";
import { PortfolioProps } from "@/utils/getPortfolioProps";
import styles from "./Bios.module.css";

const MEMORY_TOTAL = 65536; // 64MB in KB

type Props = PortfolioProps & { onComplete: () => void };

/** Animated power-on self test. Any key or click skips to setup. */
const PostScreen = ({
  pageInfo,
  experiences,
  skills,
  projects,
  onComplete,
}: Props) => {
  const [visible, setVisible] = useState(0);
  const [memory, setMemory] = useState(0);

  const year = new Date().getFullYear();
  const lines = [
    "ShubhamBIOS Modular v6.00PG, An Overengineered Ally",
    `Copyright (C) 1984-${year}, ${pageInfo.name}`,
    "",
    `Main Processor : ${pageInfo.name}, ${pageInfo.role}`,
    `Memory Testing : ${memory}K${memory === MEMORY_TOTAL ? " OK" : ""}`,
    "",
    "Detecting IDE drives ...",
    `  Primary Master   : EXPERIENCE-HDD  ${experiences
      .map((e) => e.company)
      .join(" / ")}`,
    `  Primary Slave    : SKILLS-SSD  ${skills.length} entries`,
    `  Secondary Master : PROJECTS-CDROM  ${projects.length} titles`,
    `  Secondary Slave  : CONTACT-MODEM  ${pageInfo.address}`,
    "",
    "CMOS checksum ............ OK",
    "Portfolio firmware ....... LOADED",
  ];
  const memoryLine = 4;
  const finished = visible > lines.length;

  // Skip the animation, not the content
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMemory(MEMORY_TOTAL);
    setVisible(lines.length + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (finished) return;
    const delay =
      visible === memoryLine + 1 ? 700 : lines[visible] === "" ? 60 : 140;
    const timer = setTimeout(() => setVisible((v) => v + 1), delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, finished]);

  useEffect(() => {
    if (visible <= memoryLine || memory >= MEMORY_TOTAL) return;
    const timer = setTimeout(
      () => setMemory((m) => Math.min(MEMORY_TOTAL, m + 4096)),
      18
    );
    return () => clearTimeout(timer);
  }, [visible, memory]);

  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(onComplete, 2600);
    return () => clearTimeout(timer);
  }, [finished, onComplete]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Leave browser shortcuts such as Cmd+R and F5 alone
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^(Tab|Shift|F\d+)$/.test(e.key)) return;
      // Enter on the version switcher belongs to the switcher
      if ((e.target as HTMLElement).closest?.("button, a")) return;
      e.preventDefault();
      onComplete();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      className={`h-full bg-black text-bios-gray p-[1em] overflow-hidden leading-[1.15] text-[clamp(16px,min(2.3vw,3.7vh),52px)] ${styles.glow}`}
    >
      {lines.slice(0, visible).map((line, i) => (
        <div key={i} className="whitespace-pre-wrap min-h-[1.15em]">
          {line}
        </div>
      ))}
      {finished && (
        <div className="mt-4 text-bios-white">
          Press <span className="text-bios-yellow">DEL</span> or tap to enter
          SETUP<span className={styles.blink}> _</span>
        </div>
      )}
    </div>
  );
};

export default PostScreen;
