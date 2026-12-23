import React from "react";
import Head from "next/head";
import { PageInfo } from "@/typings";
import { VersionId, versions } from "@/utils/versions";

const SITE = "https://shubhamjhamb.vercel.app";

const SiteHead = ({
  pageInfo,
  version,
}: {
  pageInfo: PageInfo;
  version: VersionId;
}) => {
  const { name, role, address } = pageInfo;
  const { path } = versions.find((v) => v.id === version)!;
  const { title, description } = {
    classic: {
      title: `${name}, ${role} | My Overengineered Portfolio`,
      description: `${name} is a ${role} in ${address}. Experience, skills and projects, in a portfolio that also runs as a BIOS and an AI terminal.`,
    },
    bios: {
      title: `BIOS Setup Utility | ${name}`,
      description: `The portfolio of ${name}, ${role}, as a working BIOS. Boot it and look around with the arrow keys.`,
    },
    terminal: {
      title: `Terminal | ${name}`,
      description: `The portfolio of ${name}, ${role}, as an AI terminal. Run commands or just ask it questions.`,
    },
  }[version];
  const url = SITE + path;
  const image = `${SITE}/api/og?version=${version}`;

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <link rel="icon" href="/favicon.ico" sizes="32x32" />
      <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title} />
      <meta name="twitter:card" content="summary_large_image" />
    </Head>
  );
};

export default SiteHead;
