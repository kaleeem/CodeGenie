import { GoogleGenAI, type Content } from "@google/genai";
import {
  AIProviderError,
  type AIChatParams,
  type AIChatResult,
  type AICompletionParams,
  type AICompletionResult,
  type AIProvider,
} from "./types";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const CHAT_TIMEOUT_MS = 25_000;
const COMPLETION_TIMEOUT_MS = 20_000;

function getGeminiConfig(): { apiKey: string; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AIProviderError(
      "Gemini API key is missing. Set GEMINI_API_KEY in .env to use AI features.",
      503,
      "MISSING_API_KEY"
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  return { apiKey, model };
}

function mapGeminiError(error: unknown, model: string): AIProviderError {
  if (error instanceof AIProviderError) {
    return error;
  }

  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return new AIProviderError(
      "Gemini request timed out. Please try again.",
      504,
      "UPSTREAM_TIMEOUT"
    );
  }

  const errObj = error as { status?: number; message?: string };
  const status = errObj?.status;
  const msg = errObj?.message || "";

  if (
    status === 401 ||
    status === 403 ||
    /api[_\s]?key/i.test(msg) ||
    /permission/i.test(msg)
  ) {
    return new AIProviderError(
      "Gemini rejected the API key. Check GEMINI_API_KEY in .env.",
      502,
      "INVALID_API_KEY"
    );
  }

  if (status === 429 || /resource_exhausted|quota|rate limit/i.test(msg)) {
    return new AIProviderError(
      "Gemini free-tier rate limit or quota reached. Please wait a moment and try again.",
      429,
      "UPSTREAM_RATE_LIMIT"
    );
  }

  if (status === 404 || /not found/i.test(msg)) {
    return new AIProviderError(
      `Gemini model "${model}" was not found. Check GEMINI_MODEL in .env.`,
      502,
      "MODEL_NOT_FOUND"
    );
  }

  if (status === 503 || /unavailable|overloaded|high demand/i.test(msg)) {
    return new AIProviderError(
      `Gemini model "${model}" is temporarily experiencing high demand. Please try again shortly.`,
      503,
      "UPSTREAM_UNAVAILABLE"
    );
  }

  return new AIProviderError(
    "Unable to complete Gemini API request right now. Please try again.",
    502,
    "UPSTREAM_ERROR"
  );
}

export const geminiProvider: AIProvider = {
  name: "gemini",

  async generateChat({
    systemPrompt,
    history,
    message,
  }: AIChatParams): Promise<AIChatResult> {
    const { apiKey, model } = getGeminiConfig();
    const ai = new GoogleGenAI({ apiKey });

    const contents: Content[] = [
      ...history.map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.content }],
      })),
      {
        role: "user",
        parts: [{ text: message }],
      },
    ];

    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
          maxOutputTokens: 1000,
          abortSignal: AbortSignal.timeout(CHAT_TIMEOUT_MS),
        },
      });

      const text = response.text?.trim();
      if (!text) {
        throw new AIProviderError(
          "Gemini returned an empty response.",
          502,
          "EMPTY_RESPONSE"
        );
      }

      return {
        text,
        model,
        tokens:
          response.usageMetadata?.candidatesTokenCount ??
          response.usageMetadata?.totalTokenCount,
      };
    } catch (error) {
      throw mapGeminiError(error, model);
    }
  },

  async generateCompletion({
    prompt,
  }: AICompletionParams): Promise<AICompletionResult> {
    const { apiKey, model } = getGeminiConfig();
    const ai = new GoogleGenAI({ apiKey });

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 0.2,
          maxOutputTokens: 300,
          abortSignal: AbortSignal.timeout(COMPLETION_TIMEOUT_MS),
        },
      });

      const text = response.text ?? "";
      return {
        text,
        model,
      };
    } catch (error) {
      throw mapGeminiError(error, model);
    }
  },
};

