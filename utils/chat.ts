/** Limits shared by the terminal and the chat API. */
export const MAX_QUESTION = 500;
export const MAX_ANSWER = 2000;
export const MAX_MESSAGES = 7; // recent turns sent along for context, odd so it starts with a question

export type ChatMessage = { role: "user" | "assistant"; content: string };
