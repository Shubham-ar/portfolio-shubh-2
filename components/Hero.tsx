import React from "react";
import { Cursor, useTypewriter } from "react-simple-typewriter";
import BackgroundCircles from "./BackgroundCircles";
import Link from "next/link";
import { PageInfo } from "@/typings";
import { imageUrl } from "@/utils/imageUrl";

type Props = {
  pageInfo: PageInfo;
};

const Hero = ({ pageInfo }: Props) => {
  const [text] = useTypewriter({
    words: [
      `Hi, The Name's ${pageInfo?.name}`,
      "Guy-who-loves-Coffee.jsx",
      "<ButLovesToCodeMore/>",
    ],
    loop: true,
    delaySpeed: 2000,
  });
  return (
    <div className="relative h-svh flex flex-col space-y-8 items-center justify-center text-center overflow-hidden">
      <BackgroundCircles />
      <img
        className="relative rounded-full h-32 w-32 mx-auto object-cover"
        src={imageUrl(pageInfo?.heroImage, 256, 256)}
        alt={pageInfo?.name}
      />
      <div className="z-20">
        <h2 className="text-sm uppercase text-gray-500 pb-2 tracking-[6px] md:tracking-[15px]">
          {pageInfo?.role}
        </h2>
        <h1 className="text-xl sm:text-2xl md:text-5xl lg:text-6xl font-semibold px-4">
          {/* The typed text starts empty, so give screen readers and crawlers the name */}
          <span className="sr-only">{pageInfo?.name}</span>
          <span aria-hidden="true">
            <span className="mr-1 md:mr-3">{text}</span>
            <Cursor cursorColor="#2C6975" />
          </span>
        </h1>

        <nav className="pt-5">
          {["About", "Experience", "Skills", "Projects"].map((section) => (
            <Link
              key={section}
              href={`#${section.toLowerCase()}`}
              className="heroButton"
            >
              {section}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default Hero;
