import React from "react";
import { Experience } from "@/typings";
import { imageUrl } from "@/utils/imageUrl";
import { formatMonth, stripBullet } from "@/utils/format";
import TechIcons from "./TechIcons";

type Props = {
  experience: Experience;
};

const ExperienceCard = ({ experience }: Props) => {
  return (
    <article className="shrink-0 w-[85%] md:w-[600px] xl:w-[700px] snap-start rounded-3xl drop-shadow-xl bg-white bg-gradient-to-tr from-white to-[#2C6975]/20 p-5 md:p-8">
      <div className="flex flex-col-reverse items-start sm:flex-row sm:justify-between gap-4">
        <div>
          <h4 className="text-xl md:text-3xl font-light">
            {experience.jobTitle}
          </h4>
          <p className="font-bold text-lg md:text-xl mt-1 text-[#2C6975]">
            {experience.company}
          </p>
          <p className="uppercase mt-2 text-gray-500 text-sm">
            {formatMonth(experience.dateStarted)} –{" "}
            {experience.isCurrentlyWorkingHere
              ? "Present"
              : formatMonth(experience.dateEnded)}
          </p>
        </div>
        {experience.companyImage && (
          <img
            className="shrink-0 h-16 w-28 md:h-20 md:w-36 rounded-xl bg-white object-contain p-2"
            src={imageUrl(experience.companyImage, 300)}
            alt={`${experience.company} logo`}
          />
        )}
      </div>

      <TechIcons technologies={experience.technologies} className="my-4" />

      <ul className="list-disc space-y-2 pl-5 text-sm md:text-base">
        {experience.points.map((point, i) => (
          <li key={i}>{stripBullet(point)}</li>
        ))}
      </ul>
    </article>
  );
};

export default ExperienceCard;
