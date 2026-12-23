import React from "react";
import { Technology } from "@/typings";

/** Technology names. References to deleted skills come back from Sanity as null. */
const Tags = ({ items }: { items: (Technology | null)[] }) => {
  const names = items.flatMap((item) => (item ? [item.title] : []));
  if (!names.length) return null;
  return (
    <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
      {names.map((name) => (
        <li
          key={name}
          className="label !text-accent border border-accent/50 px-2 py-0.5"
        >
          {name}
        </li>
      ))}
    </ul>
  );
};

export default Tags;
