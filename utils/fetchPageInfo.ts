import { groq } from "next-sanity";
import { SanityClient } from "@/sanity";
import { PageInfo } from "@/typings";

const query = groq`*[_type == "pageInfo"][0]`;

export const fetchPageInfo = (): Promise<PageInfo> => SanityClient.fetch(query);
