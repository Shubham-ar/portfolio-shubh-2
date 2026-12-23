import React from "react";
import { Experience, Project, Skill } from "@/typings";
import { imageUrl } from "@/utils/imageUrl";
import Section from "./Section";

type Props = {
  skills: Skill[];
  experiences: Experience[];
  projects: Project[];
};

/** A parts list: each skill with the jobs and projects that are tagged with it. */
const Skills = ({ skills, experiences, projects }: Props) => {
  const usedIn = (skill: Skill) => [
    ...experiences
      .filter((e) => e.technologies.some((t) => t?._id === skill._id))
      .map((e) => e.company),
    ...projects
      .filter((p) => p.technologies.some((t) => t?._id === skill._id))
      .map((p) => p.title.trim()),
  ];

  // Parts with something to show for them come first
  const parts = skills
    .map((skill) => ({ skill, uses: usedIn(skill) }))
    .sort((a, b) => b.uses.length - a.uses.length);

  return (
    <Section
      id="skills"
      number="03"
      title="Skills"
      note="Parts list, with where each one was used"
    >
      <ul className="grid sm:grid-cols-2 gap-x-8 border-t border-ink/30">
        {parts.map(({ skill, uses }, i) => (
          <li
            key={skill._id}
            className="group flex items-center gap-4 py-3 border-b border-ink/30 hover:bg-accent/10 transition-colors"
          >
            <span
              aria-hidden="true"
              className="label w-6 shrink-0 tabular-nums"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            {skill.image && (
              <img
                src={imageUrl(skill.image, 96)}
                alt=""
                loading="lazy"
                className="h-9 w-9 shrink-0 object-contain"
              />
            )}
            <div className="min-w-0">
              <p className="text-lg font-bold leading-tight">{skill.title}</p>
              {uses.length > 0 && (
                <p className="text-sm text-ink/70">{uses.join(", ")}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
};

export default Skills;
