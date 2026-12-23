import type { NextApiRequest, NextApiResponse } from "next";
import { fetchExperiences } from "@/utils/fetchExperience";
import { Experience } from "@/typings";

type Data = {
  experiences: Experience[];
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  res.status(200).json({ experiences: await fetchExperiences() });
}
