import React from "react";
import { motion } from "framer-motion";
import { Skill as SkillType } from "@/typings";
import { imageUrl } from "@/utils/imageUrl";

type Props = {
  skill: SkillType;
  directionLeft?: boolean;
};

const Skill = ({ skill, directionLeft }: Props) => {
  return (
    <motion.button
      type="button"
      variants={{
        hidden: { x: directionLeft ? -200 : 200, opacity: 0 },
        visible: { x: 0, opacity: 1 },
      }}
      transition={{ duration: 1 }}
      aria-label={`${skill.title}: ${skill.progress}%`}
      className="group relative w-16 h-16 md:w-20 md:h-20 2xl:w-28 2xl:h-28 rounded-full overflow-hidden border-2 border-gray-500 bg-white outline-offset-2 outline-[#2C6975]"
    >
      <img
        className="w-full h-full object-contain p-2.5 2xl:p-4"
        src={imageUrl(skill.image, 200)}
        alt=""
      />
      <span className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300">
        <span className="text-lg md:text-2xl font-bold leading-none">
          {skill.progress}%
        </span>
        <span className="mt-1 text-[9px] md:text-[11px] leading-none text-gray-600">
          {skill.title}
        </span>
      </span>
    </motion.button>
  );
};

export default Skill;
