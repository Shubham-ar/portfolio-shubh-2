import type { GetStaticProps } from "next";
import { Experience, PageInfo, Project, Skill, Social } from "@/typings";
import { fetchPageInfo } from "./fetchPageInfo";
import { fetchExperiences } from "./fetchExperience";
import { fetchSkills } from "./fetchSkills";
import { fetchProjects } from "./fetchProjects";
import { fetchSocials } from "./fetchSocials";

export type PortfolioProps = {
  pageInfo: PageInfo;
  experiences: Experience[];
  skills: Skill[];
  projects: Project[];
  socials: Social[];
};

export const fetchPortfolio = async (): Promise<PortfolioProps> => {
  const [pageInfo, experiences, skills, projects, socials] = await Promise.all([
    fetchPageInfo(),
    fetchExperiences(),
    fetchSkills(),
    fetchProjects(),
    fetchSocials(),
  ]);
  return { pageInfo, experiences, skills, projects, socials };
};

/** Shared by every version, so they all show the same Sanity content. */
export const getPortfolioProps: GetStaticProps<PortfolioProps> = async () => ({
  props: await fetchPortfolio(),
  revalidate: 10,
});
