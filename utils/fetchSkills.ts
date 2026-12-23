import { groq } from "next-sanity";
import { SanityClient } from "@/sanity";
import { Skill } from "@/typings";

const query = groq`*[_type == "skill"]`;

export const fetchSkills = (): Promise<Skill[]> => SanityClient.fetch(query);
