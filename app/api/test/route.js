
import { createHash, timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";

const MODEL = "gemini-3.8-flash";
const MAX_PROMPT_LENGTH = 4000;
const TIMEOUT_MS = 30000;

function hash(value) {
  return createHash("sha256").update(value).digest();
}

function verifyPassword(input, expected) {
  if (!input || !expected) return false;

  const inputHash = hash(input);
  const expectedHash = hash(expected);

  return timingSafeEqual(inputHash, expectedHash);
}

export async function POST(request) {
  const startTime = Date.now();

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const accessPassword = process.env.TEST_ACCESS_PASSWORD;

    if (!apiKey || !accessPassword) {
      return Response.json(
        { error: "Server environment variables are missing." },
        { status: 500 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Invalid JSON request." },
        { status: 400 }
      );
    }

    const { prompt, password } = body ?? {};

    if (typeof password !== "string" ||
        !verifyPassword(password, accessPassword)) {
      return Response.json(
        { error: "Invalid access password." },
        { status: 401 }
      );
    }

    if (typeof prompt !== "string" || !prompt.trim()) {
      return Response.json(
        { error: "Please enter a prompt." },
        { status: 400 }
      );
    }

    if (prompt.length > MAX_PROMPT_LENGTH) {
      return Response.json(
        { error: "Prompt is too long. Maximum 4000 characters." },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      TIMEOUT_MS
    );

    let geminiResponse;

    try {
      geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt.trim() }]
              }
            ]
          }),
          signal: controller.signal
        }
      );
    } finally {
      clearTimeout(timeout);
    }

    const data = await geminiResponse.json();

    if (!geminiResponse.ok) {
      return Response.json(
        {
          error:
            data?.error?.message ||
            "Gemini API request failed.",
          status: geminiResponse.status,
          model: MODEL,
          responseTime: Date.now() - startTime
        },
        { status: 502 }
      );
    }

    const answer = data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!answer) {
      return Response.json(
        {
          error: "Gemini returned an empty response.",
          model: MODEL,
          responseTime: Date.now() - startTime
        },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      model: MODEL,
      response: answer,
      responseTime: Date.now() - startTime
    });

  } catch (error) {
    const isTimeout = error?.name === "AbortError";

    return Response.json(
      {
        error: isTimeout
          ? "Gemini API request timed out."
          : "Internal server error.",
        responseTime: Date.now() - startTime
      },
      { status: isTimeout ? 504 : 500 }
    );
  }
}
