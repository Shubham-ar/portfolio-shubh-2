import React, { useEffect, useState } from "react";
import { PortfolioProps } from "@/utils/getPortfolioProps";

const REPO = "https://github.com/Shubham-ar/portfolio-shubh-2";

const measure = () => {
  const nav = performance.getEntriesByType("navigation")[0] as
    PerformanceNavigationTiming | undefined;
  const scripts = performance
    .getEntriesByType("resource")
    .filter((r) => r.name.includes("/_next/static/") && r.name.endsWith(".js"))
    .reduce(
      (sum, r) => sum + (r as PerformanceResourceTiming).encodedBodySize,
      0
    );
  return {
    load: nav?.loadEventEnd ? `${Math.round(nav.loadEventEnd)} ms` : "n/a",
    scripts: scripts ? `${Math.round(scripts / 1024)} KB` : "n/a",
    nodes: document.querySelectorAll("*").length.toLocaleString("en-CA"),
  };
};

/** Real numbers about this very page, for anyone who doubts the name. */
const BuildReport = (props: PortfolioProps) => {
  const [stats, setStats] = useState<ReturnType<typeof measure>>();

  useEffect(() => {
    const timer = setTimeout(() => setStats(measure()), 1500);
    return () => clearTimeout(timer);
  }, []);

  const documents = [
    props.pageInfo,
    ...props.experiences,
    ...props.skills,
    ...props.projects,
    ...props.socials,
  ];
  const updated = documents
    .map((d) => d._updatedAt)
    .sort()
    .pop();
  const commit = process.env.NEXT_PUBLIC_COMMIT;

  const rows: [string, React.ReactNode][] = [
    ["Page loaded in", stats?.load ?? "measuring"],
    ["JavaScript", stats?.scripts ?? "measuring"],
    ["DOM elements", stats?.nodes ?? "measuring"],
    ["CMS records", documents.length],
    ["Content updated", updated?.slice(0, 10)],
    [
      "Revision",
      <a
        key="rev"
        className="link"
        href={commit ? `${REPO}/commit/${commit}` : REPO}
        target="_blank"
        rel="noopener noreferrer"
      >
        {commit?.slice(0, 7) || "source"}
      </a>,
    ],
  ];

  return (
    <footer className="border-t border-ink">
      <div className="sheet pt-10 pb-24">
        <h2 className="label text-accent">Overengineering report</h2>
        <dl className="mt-3 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 border-t border-l border-ink">
          {rows.map(([term, value]) => (
            <div key={term} className="px-3 py-2 border-r border-b border-ink">
              <dt className="label">{term}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </footer>
  );
};

export default BuildReport;
