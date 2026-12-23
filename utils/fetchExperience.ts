import { groq } from "next-sanity";
import { SanityClient } from "@/sanity";
import { Experience } from "@/typings";

const query = groq`*[_type == "experience"] | order(dateStarted desc) {
  ...,
  "points": coalesce(points, []),
  "technologies": coalesce(technologies[]->, [])
}`;

export const fetchExperiences = (): Promise<Experience[]> => SanityClient.fetch(query);
