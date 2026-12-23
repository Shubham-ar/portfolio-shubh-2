import React, { ReactNode } from "react";
import { motion } from "framer-motion";
import { SectionId } from "@/utils/section";

/** One numbered sheet of the drawing: label on the left, content on the right. */
const Section = ({
  id,
  number,
  title,
  note,
  children,
}: {
  id: SectionId;
  number: string;
  title: string;
  note?: string;
  children: ReactNode;
}) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className="scroll-mt-12 border-t border-ink"
  >
    <div className="sheet grid lg:grid-cols-12 gap-x-8 gap-y-8 py-14 md:py-24">
      <header className="lg:col-span-4">
        <div className="lg:sticky lg:top-24">
          <p className="label text-accent">Sheet {number} / 05</p>
          <h2
            id={`${id}-title`}
            className="display mt-3 text-[clamp(2.25rem,4.2vw,4.5rem)] leading-[0.95]"
          >
            {title}
          </h2>
          {note && <p className="label mt-4 max-w-[26ch]">{note}</p>}
        </div>
      </header>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="lg:col-span-8 min-w-0"
      >
        {children}
      </motion.div>
    </div>
  </section>
);

export default Section;
