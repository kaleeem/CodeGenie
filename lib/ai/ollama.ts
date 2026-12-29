import {
  AIProviderError,
  type AIChatParams,
  type AIChatResult,
  type AICompletionParams,
  type AICompletionResult,
  type AIProvider,
} from "./types";

const DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434";
const DEFAULT_OLLAMA_MODEL = "codellama:latest";
const REQUEST_TIMEOUT_MS = 25_000;

interface OllamaChatApiResponse {
  model?: string;
  message?: {
    role?: string;
    content?: string;
  };
  eval_count?: number;
}

interface OllamaGenerateApiResponse {
  model?: string;
  response?: string;
}

function getOllamaConfig(): { baseUrl: string; model: string } {
  const baseUrl = (
    process.env.OLLAMA_BASE_URL?.trim() || DEFAULT_OLLAMA_BASE_URL
  ).replace(/\/+$/, "");
  const model = process.env.OLLAMA_MODEL?.trim() || DEFAULT_OLLAMA_MODEL;
  return { baseUrl, model };
}

async function postOllama<TResponse>(
  baseUrl: string,
  endpoint: "/api/chat" | "/api/generate",
  payload: Record<string, unknown>,
  model: string
): Promise<TResponse> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new AIProviderError(
        "Local Ollama request timed out. Please try again.",
        504,
        "UPSTREAM_TIMEOUT"
      );
    }
    throw new AIProviderError(
      `Local Ollama is unreachable at ${baseUrl}. Start Ollama or switch AI_PROVIDER=gemini in .env.`,
      503,
      "OLLAMA_UNREACHABLE"
    );
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new AIProviderError(
        `Ollama model "${model}" was not found locally. Check OLLAMA_MODEL in .env.`,
        502,
        "MODEL_NOT_FOUND"
      );
    }
    throw new AIProviderError(
      `Local Ollama returned an error (HTTP ${response.status}).`,
      502,
      "UPSTREAM_ERROR"
    );
  }

  return (await response.json()) as TResponse;
}

export const ollamaProvider: AIProvider = {
  name: "ollama",

  async generateChat({
    systemPrompt,
    history,
    message,
  }: AIChatParams): Promise<AIChatResult> {
    const { baseUrl, model } = getOllamaConfig();

    const data = await postOllama<OllamaChatApiResponse>(
      baseUrl,
      "/api/chat",
      {
        model,
        messages: [
          { role: "system", content: systemPrompt },
          ...history,
          { role: "user", content: message },
        ],
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 1000,
          top_p: 0.9,
        },
      },
      model
    );

    const text = data.message?.content?.trim();
    if (!text) {
      throw new AIProviderError(
        "Ollama returned an empty response.",
        502,
        "EMPTY_RESPONSE"
      );
    }

    return {
      text,
      model: data.model || model,
      tokens: data.eval_count,
    };
  },

  async generateCompletion({
    prompt,
  }: AICompletionParams): Promise<AICompletionResult> {
    const { baseUrl, model } = getOllamaConfig();

    const data = await postOllama<OllamaGenerateApiResponse>(
      baseUrl,
      "/api/generate",
      {
        model,
        prompt,
        stream: false,
        options: {
          temperature: 0.2,
          num_predict: 300,
        },
      },
      model
    );

    return {
      text: data.response ?? "",
      model: data.model || model,
    };
  },
};

