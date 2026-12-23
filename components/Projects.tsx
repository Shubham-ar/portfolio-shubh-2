import React from "react";
import { Project } from "@/typings";
import { realLink } from "@/utils/format";
import { imageUrl } from "@/utils/imageUrl";
import Figure from "./Figure";
import Section from "./Section";
import Tags from "./Tags";

const Projects = ({ projects }: { projects: Project[] }) => (
  <Section id="projects" number="04" title="Projects">
    <div className="space-y-16 md:space-y-24">
      {projects.map((project, i) => {
        const link = realLink(project.linkToBuild);
        const [intro, ...points] = (project.summary ?? "")
          .trim()
          .split(/\s*\n\s*/);
        return (
          <article key={project._id}>
            <Figure
              src={imageUrl(project.image, 1400)}
              alt={`${project.title.trim()} shown on a phone, laptop and tablet`}
              caption={`Fig. ${i + 3}: ${project.title.trim()}`}
              className="project-image h-48 sm:h-72 xl:h-96 object-contain p-4 md:p-8"
            />
            <div className="mt-6 px-2 grid md:grid-cols-5 gap-x-8 gap-y-4">
              <div className="md:col-span-2">
                <h3 className="text-2xl md:text-3xl font-bold leading-tight break-words">
                  {project.title}
                </h3>
                <Tags items={project.technologies} />
                {link && (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button-line mt-5"
                  >
                    View project
                  </a>
                )}
              </div>
              <div className="md:col-span-3">
                <p>{intro}</p>
                {points.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {points.map((point, j) => (
                      <li key={j} className="spec-item">
                        {point}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  </Section>
);

export default Projects;
