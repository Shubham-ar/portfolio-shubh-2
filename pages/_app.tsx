import "@/styles/globals.css";
import type { AppProps } from "next/app";
import VersionTransition from "@/components/VersionTransition";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <VersionTransition>
      <Component {...pageProps} />
    </VersionTransition>
  );
}
