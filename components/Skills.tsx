import React from "react";
import { motion } from "framer-motion";
import Skill from "./Skill";
import { Skill as SkillType } from "@/typings";

type Props = {
  skills: SkillType[];
};

const Skills = ({ skills }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.5 }}
      className="section overflow-hidden px-6"
    >
      <h3 className="sectionTitle">Skills</h3>
      <p className="pt-4 uppercase tracking-[3px] text-center text-gray-500 text-xs md:text-sm">
        Hover over or tap a skill for current proficiency
      </p>

      <div className="flex-1 flex items-center pt-6">
        {/* The grid triggers the slide-in, not the icons: they start off-screen on
            phones, so they would never count as "in view" themselves. */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-4 gap-4 md:gap-5"
        >
          {skills?.map((skill, i) => (
            <Skill
              key={skill._id}
              skill={skill}
              directionLeft={i >= skills.length / 2}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Skills;
