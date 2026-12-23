import React from "react";
import { motion } from "framer-motion";
import { PageInfo } from "@/typings";
import { imageUrl } from "@/utils/imageUrl";

type Props = {
  pageInfo: PageInfo;
};

const About = ({ pageInfo }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.5 }}
      className="section max-w-7xl px-6 md:px-10"
    >
      <h3 className="sectionTitle">About</h3>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 pt-8 text-center md:text-left">
        <motion.img
          initial={{ x: -100, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2 }}
          src={imageUrl(pageInfo?.profilePic, 1000)}
          alt={`Portrait of ${pageInfo?.name}`}
          className="shrink-0 w-52 h-52 rounded-full object-cover md:rounded-lg md:w-64 md:h-96 xl:w-[420px] xl:h-[60vh] xl:max-h-[600px]"
        />

        <div className="space-y-6 md:space-y-10">
          <h4 className="text-3xl md:text-4xl font-semibold">
            Here is a{" "}
            <span className="underline decoration-[#2C6975]/50">
              little background
            </span>
          </h4>
          <p className="text-base md:text-lg text-left max-w-prose">
            {pageInfo?.backgroundInformation}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default About;
