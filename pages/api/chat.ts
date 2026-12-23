import type { NextApiRequest, NextApiResponse } from "next";
import {
  ChatMessage,
  MAX_ANSWER,
  MAX_MESSAGES,
  MAX_QUESTION,
} from "@/utils/chat";
import { buildSystemPrompt } from "@/utils/chatPrompt";
import { fetchPortfolio } from "@/utils/getPortfolioProps";
import { allow } from "@/utils/rateLimit";

export const config = {
  api: { bodyParser: { sizeLimit: "20kb" } },
  maxDuration: 30,
};

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

let cachedPrompt: { text: string; expires: number } | undefined;

const getSystemPrompt = async () => {
  if (!cachedPrompt || cachedPrompt.expires < Date.now()) {
    cachedPrompt = {
      text: buildSystemPrompt(await fetchPortfolio()),
      expires: Date.now() + 5 * MINUTE,
    };
  }
  return cachedPrompt.text;
};

/** Returns the recent conversation, or undefined if the request is malformed. */
const parseMessages = (input: unknown): ChatMessage[] | undefined => {
  if (!Array.isArray(input)) return;
  const messages = input.slice(-MAX_MESSAGES);
  const valid = messages.every(
    (m) =>
      (m?.role === "user" || m?.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.trim() &&
      m.content.length <= (m.role === "user" ? MAX_QUESTION : MAX_ANSWER)
  );
  if (!valid || messages[messages.length - 1]?.role !== "user") return;
  return messages.map(({ role, content }) => ({ role, content }));
};

const isSameSite = (req: NextApiRequest) => {
  try {
    return new URL(req.headers.origin ?? "").host === req.headers.host;
  } catch {
    return false;
  }
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const fail = (status: number, error: string) =>
    res.status(status).json({ error });

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(405, "method");
  }
  if (!isSameSite(req)) return fail(403, "origin");

  const messages = parseMessages(req.body?.messages);
  if (!messages) return fail(400, "invalid");

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return fail(503, "offline");

  const ip =
    String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() ||
    req.socket.remoteAddress ||
    "unknown";
  if (
    !allow(`minute:${ip}`, 8, MINUTE) ||
    !allow(`day:${ip}`, 50, DAY) ||
    !allow("everyone", 1000, DAY)
  ) {
    return fail(429, "rate");
  }

  // Stop paying for tokens as soon as the visitor interrupts or leaves
  const abort = new AbortController();
  res.on("close", () => abort.abort());
  const timeout = setTimeout(() => abort.abort(), 25_000);

  try {
    const baseUrl = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      signal: abort.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL || "deepseek-flash",
        messages: [
          { role: "system", content: await getSystemPrompt() },
          ...messages,
        ],
        thinking: { type: "disabled" }, // on by default; slower and costlier
        max_tokens: 400,
        temperature: 0.5,
        stream: true,
      }),
    });

    if (!upstream.ok || !upstream.body) {
      // 402 is an empty balance, 401 a bad key
      console.error("DeepSeek error", upstream.status, await upstream.text());
      return fail(502, "upstream");
    }

    res.writeHead(200, {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform", // no-transform keeps it streaming
    });

    const decoder = new TextDecoder();
    const reader = upstream.body.getReader();
    let buffer = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const data = line.startsWith("data:") ? line.slice(5).trim() : "";
        if (!data || data === "[DONE]") continue;
        const text = JSON.parse(data).choices?.[0]?.delta?.content;
        if (text) res.write(text);
      }
    }
    res.end();
  } catch (error) {
    if (!abort.signal.aborted) console.error("Chat failed", error);
    if (res.headersSent) res.destroy(); // tells the client the reply was cut off
    else fail(502, "upstream");
  } finally {
    clearTimeout(timeout);
  }
}
