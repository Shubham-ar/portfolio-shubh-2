import type { NextApiRequest, NextApiResponse } from "next";
import { fetchProjects } from "@/utils/fetchProjects";
import { Project } from "@/typings";

type Data = {
  projects: Project[];
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  res.status(200).json({ projects: await fetchProjects() });
}
