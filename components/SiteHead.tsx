import React from "react";
import Head from "next/head";
import { PageInfo } from "@/typings";

const SiteHead = ({ pageInfo }: { pageInfo: PageInfo }) => {
  const title = `${pageInfo?.name} | My Overengineered Portfolio`;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={pageInfo?.backgroundInformation} />
      <meta property="og:title" content={title} />
      <meta
        property="og:description"
        content={pageInfo?.backgroundInformation}
      />
      <link
        rel="icon"
        href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>👨🏻‍💻</text></svg>"
      />
    </Head>
  );
};

export default SiteHead;
