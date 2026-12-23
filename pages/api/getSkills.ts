import type { NextApiRequest, NextApiResponse } from "next";
import { fetchSkills } from "@/utils/fetchSkills";
import { Skill } from "@/typings";

type Data = {
  skills: Skill[];
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  res.status(200).json({ skills: await fetchSkills() });
}
