import React from "react";
import { Experience } from "@/typings";
import { formatMonth, stripBullet } from "@/utils/format";
import { imageUrl } from "@/utils/imageUrl";
import Section from "./Section";
import Tags from "./Tags";

const WorkExperience = ({ experiences }: { experiences: Experience[] }) => (
  <Section id="experience" number="02" title="Experience" note="Newest first">
    <ol className="space-y-12 md:space-y-16">
      {experiences.map((job) => (
        <li
          key={job._id}
          className="relative grid md:grid-cols-[11rem_1fr] gap-x-8 gap-y-4 pl-6 border-l border-ink/30"
        >
          <span
            aria-hidden="true"
            className={`absolute -left-[7px] top-1.5 h-[13px] w-[13px] border border-accent ${
              job.isCurrentlyWorkingHere ? "bg-accent" : "bg-paper"
            }`}
          />
          <div>
            <p className="label !text-ink">
              {formatMonth(job.dateStarted)} –{" "}
              {job.isCurrentlyWorkingHere
                ? "Present"
                : formatMonth(job.dateEnded)}
            </p>
            {job.companyImage && (
              <img
                src={imageUrl(job.companyImage, 280)}
                alt=""
                loading="lazy"
                className="mt-3 h-14 w-28 object-contain bg-white border border-ink/20 p-2"
              />
            )}
          </div>
          <div>
            <h3 className="text-2xl md:text-3xl font-bold leading-tight">
              {job.jobTitle}
            </h3>
            <p className="mt-1 text-lg text-accent font-semibold">
              {job.company}
            </p>
            <ul className="mt-4 space-y-2 max-w-[70ch]">
              {job.points.map((point, i) => (
                <li key={i} className="spec-item">
                  {stripBullet(point)}
                </li>
              ))}
            </ul>
            <Tags items={job.technologies} />
          </div>
        </li>
      ))}
    </ol>
  </Section>
);

export default WorkExperience;
