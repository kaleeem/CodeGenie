export type AIProviderName = "gemini" | "ollama";

export interface AIChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AIChatParams {
  systemPrompt: string;
  history: AIChatMessage[];
  message: string;
}

export interface AIChatResult {
  text: string;
  model: string;
  tokens?: number;
}

export interface AICompletionParams {
  prompt: string;
}

export interface AICompletionResult {
  text: string;
  model: string;
}

export interface AIProvider {
  readonly name: AIProviderName;
  generateChat(params: AIChatParams): Promise<AIChatResult>;
  generateCompletion(params: AICompletionParams): Promise<AICompletionResult>;
}

export class AIProviderError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "AIProviderError";
    this.status = status;
    this.code = code;
  }
}

