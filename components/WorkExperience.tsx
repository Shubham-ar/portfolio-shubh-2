import React from "react";
import { motion } from "framer-motion";
import ExperienceCard from "./ExperienceCard";
import { Experience } from "@/typings";

type Props = {
  experiences: Experience[];
};

const WorkExperience = ({ experiences }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.5 }}
      className="section"
    >
      <h3 className="sectionTitle">Experience</h3>

      <div className="flex-1 w-full flex items-center pt-6">
        <div className="w-full flex items-start gap-5 overflow-x-auto px-6 md:px-10 pt-2 pb-8 snap-x snap-mandatory scroll-px-6 md:scroll-px-10 scrollbar-thin scrollbar-track-gray-400/20 scrollbar-thumb-[#2C6975]/80">
          {experiences?.map((experience) => (
            <ExperienceCard key={experience._id} experience={experience} />
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default WorkExperience;
