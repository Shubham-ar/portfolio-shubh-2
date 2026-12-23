import React from "react";
import { motion } from "framer-motion";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { Project } from "@/typings";
import { imageUrl } from "@/utils/imageUrl";
import { realLink } from "@/utils/format";
import TechIcons from "./TechIcons";

type Props = {
  projects: Project[];
};

const Projects = ({ projects }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.5 }}
      className="section overflow-hidden"
    >
      <div className="absolute top-[30%] left-0 w-full h-[400px] bg-[#2C6975]/10 -skew-y-12" />

      <h3 className="sectionTitle relative">Projects</h3>

      <div className="relative flex-1 w-full flex items-center overflow-x-auto overflow-y-hidden snap-x snap-mandatory scrollbar-thin scrollbar-track-gray-400/20 scrollbar-thumb-[#2C6975]/80">
        {projects?.map((project, i) => {
          const link = realLink(project.linkToBuild);
          return (
            <div
              key={project._id}
              className="w-full shrink-0 snap-center flex flex-col items-center gap-5 px-6 md:px-20 py-6"
            >
              <motion.img
                initial={{ y: -40, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.2 }}
                viewport={{ once: true }}
                src={imageUrl(project.image, 1000)}
                alt={`Screenshot of ${project.title.trim()}`}
                className="w-full h-32 md:h-[32vh] md:max-h-80 object-contain"
              />
              <h4 className="text-lg md:text-2xl lg:text-3xl font-semibold text-center">
                <span className="underline decoration-[#2C6975]/50">
                  Project {i + 1} of {projects.length}:
                </span>{" "}
                {project.title}
              </h4>

              <TechIcons
                technologies={project.technologies}
                className="justify-center"
              />

              <p className="max-w-4xl text-sm md:text-base whitespace-pre-line">
                {project.summary?.trim().replace(/\n{2,}/g, "\n")}
              </p>

              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-[#2C6975] hover:underline"
                >
                  View project
                  <ArrowTopRightOnSquareIcon className="h-5 w-5" />
                </a>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default Projects;
