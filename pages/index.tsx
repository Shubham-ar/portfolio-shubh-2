import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import WorkExperience from "@/components/WorkExperience";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import ContactMe from "@/components/ContactMe";
import SiteHead from "@/components/SiteHead";
import VersionSwitcher from "@/components/VersionSwitcher";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import { HomeIcon } from "@heroicons/react/24/solid";
import { getPortfolioProps, PortfolioProps } from "@/utils/getPortfolioProps";

export default function Home({
  pageInfo,
  experiences,
  projects,
  skills,
  socials,
}: PortfolioProps) {
  return (
    <MotionConfig reducedMotion="user">
      <SiteHead pageInfo={pageInfo} />
      <Header socials={socials} />
      <main
        className="bg-[#F8F8F8] text-black h-dvh snap-y snap-proximity md:snap-mandatory motion-safe:scroll-smooth overflow-y-scroll overflow-x-hidden
        scrollbar-thin scrollbar-track-gray-400/20 scrollbar-thumb-[#2C6975]/80"
      >
        <section id="hero" className="snap-start">
          <Hero pageInfo={pageInfo} />
        </section>
        <section id="about" className="snap-start">
          <About pageInfo={pageInfo} />
        </section>
        <section id="experience" className="snap-start">
          <WorkExperience experiences={experiences} />
        </section>
        <section id="skills" className="snap-start">
          <Skills skills={skills} />
        </section>
        <section id="projects" className="snap-start">
          <Projects projects={projects} />
        </section>
        <section id="contact" className="snap-start">
          <ContactMe pageInfo={pageInfo} />
        </section>
      </main>

      <Link
        href="#hero"
        aria-label="Back to top"
        className="fixed bottom-4 right-4 md:right-0 md:left-0 md:mx-auto z-30 h-10 w-10 bg-[#2C6975]/80 hover:bg-[#2C6975] transition-colors rounded-full flex items-center justify-center"
      >
        <HomeIcon className="h-6 w-6 text-white motion-safe:animate-pulse" />
      </Link>
      <VersionSwitcher current="classic" />
    </MotionConfig>
  );
}

export const getStaticProps = getPortfolioProps;
