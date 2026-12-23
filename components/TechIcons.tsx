import React from "react";
import { Technology } from "@/typings";
import { imageUrl } from "@/utils/imageUrl";

type Props = {
  technologies: (Technology | null)[];
  className?: string;
};

const TechIcons = ({ technologies, className = "" }: Props) => (
  <div className={`flex flex-wrap gap-2 ${className}`}>
    {/* A reference to a deleted skill comes back as null */}
    {technologies.map(
      (technology) =>
        technology && (
          <img
            key={technology._id}
            className="h-10 w-10 object-contain"
            src={imageUrl(technology.image, 80)}
            alt={technology.title}
            title={technology.title}
          />
        )
    )}
  </div>
);

export default TechIcons;
