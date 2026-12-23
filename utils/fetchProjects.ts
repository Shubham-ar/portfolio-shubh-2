import { groq } from "next-sanity";
import { SanityClient } from "@/sanity";
import { Project } from "@/typings";

const query = groq`*[_type == "project"] {
  ...,
  "technologies": coalesce(technologies[]->, [])
}`;

export const fetchProjects = (): Promise<Project[]> => SanityClient.fetch(query);
