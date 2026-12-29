import { geminiProvider } from "./gemini";
import { ollamaProvider } from "./ollama";
import { AIProviderError, type AIProvider } from "./types";

export { checkUserRateLimit } from "./rate-limit";
export {
  AIProviderError,
  type AIChatMessage,
  type AIChatParams,
  type AIChatResult,
  type AICompletionParams,
  type AICompletionResult,
  type AIProvider,
  type AIProviderName,
} from "./types";

/**
 * Selects the configured AI provider (`gemini` by default, or `ollama` for local dev).
 */
export function getAIProvider(): AIProvider {
  const configured = (process.env.AI_PROVIDER?.trim() || "gemini").toLowerCase();

  if (configured === "gemini") {
    return geminiProvider;
  }

  if (configured === "ollama") {
    return ollamaProvider;
  }

  throw new AIProviderError(
    `Unsupported AI_PROVIDER "${configured}". Expected "gemini" or "ollama".`,
    500,
    "INVALID_AI_PROVIDER"
  );
}

