import { Html, Head, Main, NextScript } from "next/document";
import { shuffleScript } from "@/utils/versions";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: shuffleScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
