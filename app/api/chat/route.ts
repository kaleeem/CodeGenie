import { auth } from "@/auth";
import {
  AIProviderError,
  checkUserRateLimit,
  getAIProvider,
  type AIChatMessage,
} from "@/lib/ai";
import { NextRequest, NextResponse } from "next/server";

const MAX_MESSAGE_CHARS = 8_000;
const MAX_HISTORY_ITEMS = 10;
const MAX_HISTORY_ITEM_CHARS = 8_000;
const MAX_FILE_CONTEXT_CHARS = 20_000;
const MAX_FILE_NAME_CHARS = 260;

interface FileContextInput {
  fileName?: string;
  content?: string;
}

interface ChatRequest {
  message: string;
  history?: AIChatMessage[];
  fileContext?: FileContextInput;
}

function buildSystemPrompt(fileContext?: {
  fileName: string;
  content: string;
}): string {
  const basePrompt = `You are a helpful AI coding assistant in CodeGenie. You help developers with:
- Code explanations and debugging
- Best practices and architecture advice
- Writing clean, efficient code
- Troubleshooting errors
- Code reviews and optimizations

Always provide clear, practical answers. Use proper code formatting when showing examples.`;

  if (!fileContext) {
    return basePrompt;
  }

  return `${basePrompt}

The developer currently has the following file open in the editor (${fileContext.fileName}):
\`\`\`
${fileContext.content}
\`\`\`
Use this file as primary context when answering their request.`;
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rateLimit = checkUserRateLimit(session.user.id);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit reached. Please wait ${rateLimit.retryAfterSeconds}s before sending another AI request.`,
          code: "RATE_LIMIT_EXCEEDED",
          retryAfter: rateLimit.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        }
      );
    }

    const provider = getAIProvider();

    const body = (await req.json()) as ChatRequest;
    const { message, history = [], fileContext } = body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required and must be a non-empty string." },
        { status: 400 }
      );
    }

    if (message.length > MAX_MESSAGE_CHARS) {
      return NextResponse.json(
        {
          error: `Message is too long (maximum ${MAX_MESSAGE_CHARS} characters).`,
        },
        { status: 400 }
      );
    }

    const validHistory: AIChatMessage[] = Array.isArray(history)
      ? history
          .filter(
            (msg): msg is AIChatMessage =>
              Boolean(msg) &&
              typeof msg === "object" &&
              (msg.role === "user" || msg.role === "assistant") &&
              typeof msg.content === "string" &&
              msg.content.trim().length > 0
          )
          .slice(-MAX_HISTORY_ITEMS)
          .map((msg) => ({
            role: msg.role,
            content: msg.content.slice(0, MAX_HISTORY_ITEM_CHARS),
          }))
      : [];

    let normalizedFileContext: { fileName: string; content: string } | undefined;
    if (fileContext && typeof fileContext === "object") {
      if (typeof fileContext.content === "string") {
        if (fileContext.content.length > MAX_FILE_CONTEXT_CHARS * 5) {
          return NextResponse.json(
            { error: "Attached file is too large to send as chat context." },
            { status: 400 }
          );
        }
        const safeName =
          typeof fileContext.fileName === "string" && fileContext.fileName.trim()
            ? fileContext.fileName.trim().slice(0, MAX_FILE_NAME_CHARS)
            : "untitled";
        const wasTruncated = fileContext.content.length > MAX_FILE_CONTEXT_CHARS;
        const truncatedContent = wasTruncated
          ? `${fileContext.content.slice(0, MAX_FILE_CONTEXT_CHARS)}\n/* ...truncated... */`
          : fileContext.content;

        normalizedFileContext = {
          fileName: safeName,
          content: truncatedContent,
        };
      }
    }

    const result = await provider.generateChat({
      systemPrompt: buildSystemPrompt(normalizedFileContext),
      history: validHistory,
      message: message.trim(),
    });

    return NextResponse.json({
      response: result.text,
      model: result.model,
      tokens: result.tokens,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof AIProviderError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status }
      );
    }

    console.error("Chat API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to generate AI response.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
