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
  selected,
  onSelect,
  onActivate,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  onActivate: () => void;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selected) ref.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  return (
    <button
      ref={ref}
      type="button"
      tabIndex={-1} // the arrow keys move between rows
      onMouseDown={(e) => e.preventDefault()} // keep focus off the row
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" && !selected) onSelect();
      }}
      // By touch, the first tap selects so the details can be read
      onClick={selected ? onActivate : onSelect}
      className={`flex w-full flex-wrap gap-x-3 px-2 py-0.5 text-left select-none ${
        selected
          ? "bg-bios-gray text-bios-blue [&_*]:!text-bios-blue"
          : "text-bios-gray"
      }`}
    >
      {children}
    </button>
  );
};
