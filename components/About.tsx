import React from "react";
import { PageInfo } from "@/typings";
import { imageUrl } from "@/utils/imageUrl";
import Figure from "./Figure";
import Section from "./Section";

const About = ({ pageInfo }: { pageInfo: PageInfo }) => (
  <Section id="about" number="01" title="About">
    <div className="grid sm:grid-cols-5 gap-8 items-start">
      <p className="sm:col-span-3 text-xl md:text-2xl xl:text-3xl leading-relaxed xl:leading-relaxed">
        {pageInfo.backgroundInformation}
      </p>
      <div className="sm:col-span-2">
        <Figure
          src={imageUrl(pageInfo.profilePic, 900)}
          alt={`${pageInfo.name} sitting by the water`}
          caption="Fig. 2: author, off duty"
          className="aspect-[4/5] object-cover"
        />
      </div>
    </div>
  </Section>
);

export default About;
