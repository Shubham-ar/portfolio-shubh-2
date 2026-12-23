import React, { useCallback, useMemo, useState } from "react";
import { IBM_Plex_Mono, VT323 } from "next/font/google";
import { PortfolioProps } from "@/utils/getPortfolioProps";
import PostScreen from "./PostScreen";
import SetupUtility from "./SetupUtility";
import { buildTabs } from "./tabs";
import styles from "./Bios.module.css";

const plexMono = IBM_Plex_Mono({ weight: ["400", "700"], subsets: ["latin"] });
const vt323 = VT323({ weight: "400", subsets: ["latin"] });

/** The portfolio as an Award/Phoenix-style BIOS: boot screen, then setup. */
const Bios = (props: PortfolioProps) => {
  const [booting, setBooting] = useState(true);
  const enterSetup = useCallback(() => setBooting(false), []);
  const reboot = useCallback(() => setBooting(true), []);
  const tabs = useMemo(() => buildTabs(props), [props]);

  return (
    <main className="h-dvh w-full overflow-hidden p-2 sm:p-3 pb-16 sm:pb-16 bg-gradient-to-b from-[#2b2b2e] to-[#111113]">
      {/* The boot screen starts out blank, so state who this is up front */}
      <h1 className="sr-only">
        {props.pageInfo.name}, {props.pageInfo.role}
      </h1>
      <div
        className={`relative w-full h-full bg-black rounded-xl overflow-hidden ring-2 ring-black shadow-[0_0_40px_rgba(0,0,168,0.35)] ${styles.crt}`}
      >
        <div className={`h-full ${styles.flicker}`}>
          {booting ? (
            <div className={`h-full ${vt323.className}`}>
              <PostScreen {...props} onComplete={enterSetup} />
            </div>
          ) : (
            <div className={`h-full ${plexMono.className}`}>
              <SetupUtility
                name={props.pageInfo.name}
                tabs={tabs}
                onReboot={reboot}
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Bios;
