import type { NextApiRequest, NextApiResponse } from "next";
import { fetchPageInfo } from "@/utils/fetchPageInfo";
import { PageInfo } from "@/typings";

type Data = {
  pageInfo: PageInfo;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  res.status(200).json({ pageInfo: await fetchPageInfo() });
}
