import React, { ReactNode, useEffect, useRef, useState } from "react";

const Tick = ({ vertical = false }: { vertical?: boolean }) => (
  <span className={vertical ? "h-px w-3 bg-accent" : "w-px h-3 bg-accent"} />
);

/** Draws CAD-style dimension lines around its content, showing its live size. */
const Dimensioned = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number }>();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setSize({ w: element.offsetWidth, h: element.offsetHeight })
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative w-fit max-w-full pt-7 sm:pr-14">
      <div
        aria-hidden="true"
        className="dimension-x absolute top-0 left-0 right-0 sm:right-14 h-4 flex items-center"
      >
        <Tick />
        <span className="h-px flex-1 bg-accent" />
        <span className="label px-2 text-accent tabular-nums">
          {size ? `${size.w} px` : "measuring"}
        </span>
        <span className="h-px flex-1 bg-accent" />
        <Tick />
      </div>
      <div ref={ref}>{children}</div>
      <div
        aria-hidden="true"
        className="dimension-y absolute right-0 top-7 bottom-0 w-10 hidden sm:flex flex-col items-center"
      >
        <Tick vertical />
        <span className="w-px flex-1 bg-accent" />
        <span className="label py-2 text-accent tabular-nums [writing-mode:vertical-rl]">
          {size ? `${size.h} px` : ""}
        </span>
        <span className="w-px flex-1 bg-accent" />
        <Tick vertical />
      </div>
    </div>
  );
};

export default Dimensioned;
