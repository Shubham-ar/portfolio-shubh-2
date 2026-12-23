/** Sections every version has, kept in the URL hash so switching keeps your place. */
export const SECTIONS = [
  "about",
  "experience",
  "skills",
  "projects",
  "contact",
] as const;

export type SectionId = (typeof SECTIONS)[number];

export const isSection = (id: string): id is SectionId =>
  (SECTIONS as readonly string[]).includes(id);

export const readSection = (): SectionId | undefined => {
  const id = window.location.hash.slice(1);
  return isSection(id) ? id : undefined;
};

/** Updates the hash without scrolling or adding a history entry. */
export const writeSection = (id?: SectionId) => {
  if (readSection() === id) return;
  const url = window.location.pathname + (id ? `#${id}` : "");
  // Next.js keeps its own data in history.state, so carry it over
  window.history.replaceState(
    { ...window.history.state, url, as: url },
    "",
    url
  );
};
