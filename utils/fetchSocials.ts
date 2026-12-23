import { groq } from "next-sanity";
import { SanityClient } from "@/sanity";
import { Social } from "@/typings";

const query = groq`*[_type == "social"]`;

export const fetchSocials = (): Promise<Social[]> => SanityClient.fetch(query);
