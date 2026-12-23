import { Archivo, JetBrains_Mono } from "next/font/google";
import { MotionConfig } from "framer-motion";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import WorkExperience from "@/components/WorkExperience";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import ContactMe from "@/components/ContactMe";
import BuildReport from "@/components/BuildReport";
import SiteHead from "@/components/SiteHead";
import { getPortfolioProps, PortfolioProps } from "@/utils/getPortfolioProps";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export default function Home(props: PortfolioProps) {
  const { pageInfo, experiences, projects, skills, socials } = props;
  return (
    <MotionConfig reducedMotion="user">
      <SiteHead pageInfo={pageInfo} version="classic" />
      <div
        className={`classic min-h-dvh bg-paper text-ink ${archivo.variable} ${mono.variable} ${archivo.className}`}
      >
        <Header name={pageInfo.name} />
        <main>
          <Hero
            pageInfo={pageInfo}
            experiences={experiences}
            socials={socials}
          />
          <About pageInfo={pageInfo} />
          <WorkExperience experiences={experiences} />
          <Skills
            skills={skills}
            experiences={experiences}
            projects={projects}
          />
          <Projects projects={projects} />
          <ContactMe pageInfo={pageInfo} socials={socials} />
        </main>
        <BuildReport {...props} />
      </div>
    </MotionConfig>
  );
}

export const getStaticProps = getPortfolioProps;
