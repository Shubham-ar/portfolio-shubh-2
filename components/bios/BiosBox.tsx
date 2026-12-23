import React, { ReactNode, useEffect, useRef } from "react";

/** Double-line frame with a title set into the top border. */
export const BiosBox = ({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={`relative mt-2 p-3 border-[3px] border-double border-bios-gray ${className}`}
  >
    <div className="absolute -top-[0.7em] left-3 max-w-[90%] truncate px-2 bg-bios-blue text-bios-yellow leading-tight">
      {title}
    </div>
    {children}
  </div>
);

/** Selectable row; the selected one gets the inverse highlight bar. */
export const BiosRow = ({
  id,
  selected,
  onClick,
  children,
}: {
  id: string;
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected) ref.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  return (
    <div
      ref={ref}
      id={id}
      role="option"
      aria-selected={selected}
      onClick={onClick}
      className={`flex w-full flex-wrap gap-x-3 px-2 py-0.5 text-left select-none cursor-pointer ${
        selected
          ? "bg-bios-gray text-bios-blue [&_*]:!text-bios-blue"
          : "text-bios-gray hover:bg-white/15"
      }`}
    >
      {children}
    </div>
  );
};
