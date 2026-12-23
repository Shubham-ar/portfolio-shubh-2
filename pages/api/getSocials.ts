import type { NextApiRequest, NextApiResponse } from "next";
import { fetchSocials } from "@/utils/fetchSocials";
import { Social } from "@/typings";

type Data = {
  socials: Social[];
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  res.status(200).json({ socials: await fetchSocials() });
}
