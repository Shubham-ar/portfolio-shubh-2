import type { NextApiRequest, NextApiResponse } from "next";
import { ImageResponse } from "next/og";
import { fetchPageInfo } from "@/utils/fetchPageInfo";

const THEMES = {
  classic: {
    background: "#f6f7f5",
    text: "#13201f",
    accent: "#2c6975",
    note: "My overengineered portfolio",
  },
  bios: {
    background: "#0000a8",
    text: "#ffffff",
    accent: "#ffff55",
    note: "Press DEL to enter SETUP",
  },
  terminal: {
    background: "#161718",
    text: "#ffffff",
    accent: "#7cc4d4",
    note: "> ask me anything, or type /",
  },
};

/** Link preview image, one per version: /api/og?version=bios */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const version = String(req.query.version ?? "");
  const theme = THEMES[version as keyof typeof THEMES] ?? THEMES.classic;
  const { name, role, address } = await fetchPageInfo();

  const image = new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        padding: 48,
        display: "flex",
        background: theme.background,
        color: theme.text,
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 48,
          border: `3px solid ${theme.accent}`,
        }}
      >
        <div style={{ display: "flex", fontSize: 34, color: theme.accent }}>
          {theme.note}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 128,
            lineHeight: 1.05,
            letterSpacing: -5,
          }}
        >
          {name.split(" ").map((word) => (
            <span key={word}>{word}</span>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 38 }}>
          {`${role}, ${address}`}
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 }
  );
  const png = Buffer.from(await image.arrayBuffer());

  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
  res.send(png);
}
