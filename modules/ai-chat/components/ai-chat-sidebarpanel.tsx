"use client";

import type React from "react";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Loader2,
  Send,
  User,
  Copy,
  X,
  Code,
  Sparkles,
  MessageSquare,
  RefreshCw,
  Settings,
  Zap,
  Search,
  Filter,
  Download,
  FileCode2,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import "katex/dist/katex.min.css";
import { toast } from "sonner";

export interface ActiveChatFileContext {
  fileName: string;
  content: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  id: string;
  timestamp: Date;
  type?: "chat" | "code_review" | "suggestion" | "error_fix" | "optimization";
  tokens?: number;
  model?: string;
}

interface AIChatSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeFile?: ActiveChatFileContext | null;
}

const MessageTypeIndicator: React.FC<{
  type?: string;
  model?: string;
  tokens?: number;
}> = ({ type, model, tokens }) => {
  const getTypeConfig = (type?: string) => {
    switch (type) {
      case "code_review":
        return { icon: Code, color: "text-[#75d7ee]", label: "Code Review" };
      case "suggestion":
        return {
          icon: Sparkles,
          color: "text-[#c4a6fd]",
          label: "Suggestion",
        };
      case "error_fix":
        return {
          icon: RefreshCw,
          color: "text-[var(--brand)]",
          label: "Error Fix",
        };
      case "optimization":
        return { icon: Zap, color: "text-[#ffb374]", label: "Optimization" };
      default:
        return {
          icon: MessageSquare,
          color: "text-[var(--muted-ink)]",
          label: "Chat",
        };
    }
  };

  const config = getTypeConfig(type);
  const Icon = config.icon;

  return (
    <div className="flex items-center justify-between mb-2 gap-4">
      <div className="flex items-center gap-1.5">
        <Icon className={cn("h-3 w-3", config.color)} />
        <span className={cn("text-xs font-medium", config.color)}>
          {config.label}
        </span>
      </div>
      <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--muted-ink)]">
        {model && <span>{model}</span>}
        {tokens && <span>{tokens} tok</span>}
      </div>
    </div>
  );
};

export const AIChatSidePanel: React.FC<AIChatSidePanelProps> = ({
  isOpen,
  onClose,
  activeFile,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatMode, setChatMode] = useState<
    "chat" | "review" | "fix" | "optimize"
  >("chat");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      scrollToBottom();
    }, 100);
    return () => clearTimeout(timeoutId);
  }, [messages, isLoading]);

  const getChatModePrompt = (mode: string, content: string) => {
    switch (mode) {
      case "review":
        return `Please review this code and provide detailed suggestions for improvement, including performance, security, and best practices:\n\n**Request:** ${content}`;
      case "fix":
        return `Please help fix issues in this code, including bugs, errors, and potential problems:\n\n**Problem:** ${content}`;
      case "optimize":
        return `Please analyze this code for performance optimizations and suggest improvements:\n\n**Code to optimize:** ${content}`;
      default:
        return content;
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const messageType =
      chatMode === "chat"
        ? "chat"
        : chatMode === "review"
        ? "code_review"
        : chatMode === "fix"
        ? "error_fix"
        : "optimization";

    const trimmedInput = input.trim();
    const newMessage: ChatMessage = {
      role: "user",
      content: trimmedInput,
      timestamp: new Date(),
      id: Date.now().toString(),
      type: messageType,
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setChatError(null);
    setIsLoading(true);

    try {
      const contextualMessage = getChatModePrompt(chatMode, trimmedInput);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: contextualMessage,
          history: messages.slice(-10).map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          fileContext: activeFile
            ? {
                fileName: activeFile.fileName,
                content: activeFile.content,
              }
            : undefined,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        response?: string;
        model?: string;
        tokens?: number;
        error?: string;
      };

      if (response.ok && data.response) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.response!,
            timestamp: new Date(),
            id: `${Date.now()}-assistant`,
            type: messageType,
            tokens: data.tokens,
            model: data.model || "AI Assistant",
          },
        ]);
      } else {
        const errorMessage =
          data.error || `AI request failed (HTTP ${response.status}).`;
        setChatError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage =
        "Unable to connect to the AI chat service. Please try again.";
      setChatError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const exportChat = () => {
    const chatData = {
      messages,
      timestamp: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(chatData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-chat-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredMessages = messages
    .filter((msg) => {
      if (filterType === "all") return true;
      return msg.type === filterType;
    })
    .filter((msg) => {
      if (!searchTerm) return true;
      return msg.content.toLowerCase().includes(searchTerm.toLowerCase());
    });

  return (
    <TooltipProvider>
      <>
        <div
          className={cn(
            "fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity duration-200",
            isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
          onClick={onClose}
        />

        <div
          className={cn(
            "fixed right-0 top-0 h-full w-full max-w-2xl bg-[var(--panel)] text-[var(--ink)] border-l border-[var(--line)] z-50 flex flex-col transition-transform duration-200 ease-out shadow-2xl",
            isOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          {/* Header */}
          <div className="shrink-0 border-b border-[var(--line)] bg-[var(--panel)]">
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-lg bg-[var(--ink)] text-[var(--base)]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-[var(--ink)]">
                    AI help
                  </h2>
                  <p className="text-xs text-[var(--muted-ink)]">
                    {messages.length} message{messages.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Chat options"
                      className="h-8 w-8"
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={exportChat}>
                      <Download className="h-4 w-4 mr-2" />
                      Export Chat
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        setMessages([]);
                        setChatError(null);
                      }}
                    >
                      Clear All Messages
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close AI help"
                  onClick={onClose}
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Mode & Filter Controls */}
            <Tabs
              value={chatMode}
              onValueChange={(value) => setChatMode(value as any)}
              className="px-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <TabsList className="grid grid-cols-4 bg-[var(--raised)]">
                  <TabsTrigger value="chat" className="text-xs gap-1">
                    <MessageSquare className="h-3 w-3" />
                    Chat
                  </TabsTrigger>
                  <TabsTrigger value="review" className="text-xs gap-1">
                    <Code className="h-3 w-3" />
                    Review
                  </TabsTrigger>
                  <TabsTrigger value="fix" className="text-xs gap-1">
                    <RefreshCw className="h-3 w-3" />
                    Fix
                  </TabsTrigger>
                  <TabsTrigger value="optimize" className="text-xs gap-1">
                    <Zap className="h-3 w-3" />
                    Optimize
                  </TabsTrigger>
                </TabsList>

                <div className="flex items-center gap-1.5">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--muted-ink)]" />
                    <Input
                      placeholder="Search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 h-8 w-36 text-xs bg-[var(--base)] border-[var(--line)]"
                    />
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Filter messages"
                        className="h-8 w-8"
                      >
                        <Filter className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setFilterType("all")}>
                        All Messages
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFilterType("chat")}>
                        Chat Only
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setFilterType("code_review")}
                      >
                        Code Reviews
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setFilterType("error_fix")}
                      >
                        Error Fixes
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setFilterType("optimization")}
                      >
                        Optimizations
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </Tabs>

            {/* Active file context indicator */}
            <div className="px-5 pb-3">
              {activeFile ? (
                <div className="flex items-center gap-2 text-xs text-[var(--ink)] bg-[var(--raised)] border border-[var(--line)] rounded-lg px-3 py-1.5">
                  <FileCode2 className="h-3.5 w-3.5 text-[var(--status-ready)] shrink-0" />
                  <span className="truncate">
                    Using{" "}
                    <strong className="font-mono">{activeFile.fileName}</strong>{" "}
                    <span className="text-[var(--muted-ink)]">
                      ({activeFile.content.length.toLocaleString()} chars)
                    </span>
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-[var(--muted-ink)] bg-[var(--base)] border border-[var(--line)] rounded-lg px-3 py-1.5">
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    No file currently open — open a file to send it as context.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto bg-[var(--base)]">
            <div className="p-5 space-y-5">
              {filteredMessages.length === 0 && !isLoading && (
                <div className="text-center text-[var(--muted-ink)] py-10">
                  <span className="grid size-12 place-items-center rounded-xl border border-[var(--line)] bg-[var(--panel)] mx-auto mb-4 text-[var(--ink)]">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-semibold mb-2 text-[var(--ink)]">
                    Get unstuck with AI
                  </h3>
                  <p className="text-sm text-[var(--muted-ink)] max-w-md mx-auto leading-relaxed mb-6">
                    Ask for explanations, reviews, bug fixes, or refactors.{" "}
                    {activeFile
                      ? `Your active file (${activeFile.fileName}) will be included automatically.`
                      : "Open any file to share it as context."}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg mx-auto">
                    {[
                      "Explain what this file does",
                      "Review this file for bugs or edge cases",
                      "Refactor this code for clarity",
                      "Add proper TypeScript types and error handling",
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setInput(suggestion)}
                        className="px-3 py-2.5 bg-[var(--panel)] hover:bg-[var(--raised)] border border-[var(--line)] rounded-lg text-xs text-[var(--ink)] transition-colors text-left"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredMessages.map((msg) => (
                <div key={msg.id} className="space-y-3">
                  <div
                    className={cn(
                      "flex items-start gap-3 group",
                      msg.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    {msg.role === "assistant" && (
                      <div className="grid size-8 shrink-0 place-items-center rounded-lg border border-[var(--line)] bg-[var(--panel)] text-[var(--ink)]">
                        <Sparkles className="h-4 w-4" />
                      </div>
                    )}

                    <div
                      className={cn(
                        "max-w-[85%] rounded-xl",
                        msg.role === "user"
                          ? "bg-[var(--raised)] text-[var(--ink)] border border-[var(--line)] p-3.5 rounded-br-sm"
                          : "bg-[var(--panel)] text-[var(--ink)] p-4 rounded-bl-sm border border-[var(--line)]"
                      )}
                    >
                      {msg.role === "assistant" && (
                        <MessageTypeIndicator
                          type={msg.type}
                          model={msg.model}
                          tokens={msg.tokens}
                        />
                      )}

                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                          components={{
                            code: ({ children, className }) => {
                              const inline = !className;
                              if (inline) {
                                return (
                                  <code className="bg-[var(--raised)] px-1 py-0.5 rounded font-mono text-xs">
                                    {children}
                                  </code>
                                );
                              }
                              return (
                                <div className="bg-[var(--base)] border border-[var(--line)] rounded-lg p-3 my-3">
                                  <pre className="text-xs font-mono text-[var(--ink)] overflow-x-auto">
                                    <code className={className}>
                                      {children}
                                    </code>
                                  </pre>
                                </div>
                              );
                            },
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-[var(--line)]">
                        <div className="text-[11px] text-[var(--muted-ink)]">
                          {msg.timestamp.toLocaleTimeString()}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Copy message"
                            onClick={() =>
                              navigator.clipboard.writeText(msg.content)
                            }
                            className="h-6 w-6"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Reuse prompt"
                            onClick={() => setInput(msg.content)}
                            className="h-6 w-6"
                          >
                            <RefreshCw className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    {msg.role === "user" && (
                      <Avatar className="h-8 w-8 border border-[var(--line)] bg-[var(--panel)] shrink-0">
                        <AvatarFallback className="bg-[var(--raised)] text-[var(--ink)]">
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-start gap-3 justify-start">
                  <div className="grid size-8 shrink-0 place-items-center rounded-lg border border-[var(--line)] bg-[var(--panel)] text-[var(--ink)]">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="bg-[var(--panel)] border border-[var(--line)] p-4 rounded-xl rounded-bl-sm flex items-center gap-2.5">
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--brand)]" />
                    <span className="text-sm text-[var(--muted-ink)]">
                      {chatMode === "review"
                        ? "Analyzing code structure and patterns..."
                        : chatMode === "fix"
                        ? "Identifying issues and solutions..."
                        : chatMode === "optimize"
                        ? "Analyzing performance bottlenecks..."
                        : "Thinking..."}
                    </span>
                  </div>
                </div>
              )}

              {chatError && (
                <div className="flex items-start justify-between gap-3 bg-[var(--panel)] border border-[var(--brand)]/60 text-[var(--ink)] rounded-lg p-3.5 text-sm">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 text-[var(--brand)] mt-0.5 shrink-0" />
                    <span>{chatError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChatError(null)}
                    className="text-[var(--muted-ink)] hover:text-[var(--ink)] text-xs font-medium"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} className="h-1" />
            </div>
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSendMessage}
            className="shrink-0 p-4 border-t border-[var(--line)] bg-[var(--panel)]"
          >
            <div className="flex items-end gap-2.5">
              <div className="flex-1 relative">
                <Textarea
                  placeholder={
                    chatMode === "chat"
                      ? "Ask about your open file..."
                      : chatMode === "review"
                      ? "Describe what you'd like reviewed..."
                      : chatMode === "fix"
                      ? "Describe the issue..."
                      : "Describe what you'd like optimized..."
                  }
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      handleSendMessage(e as any);
                    }
                  }}
                  disabled={isLoading}
                  className="min-h-[44px] max-h-32 bg-[var(--base)] border-[var(--line)] text-[var(--ink)] placeholder:text-[var(--muted-ink)] resize-none pr-16"
                  rows={1}
                />
                <div className="absolute right-3 bottom-3 flex items-center">
                  <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[11px] font-mono text-[var(--muted-ink)] bg-[var(--raised)] border border-[var(--line)] rounded">
                    ⌘↵
                  </kbd>
                </div>
              </div>
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="h-11 px-4"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </form>
        </div>
      </>
    </TooltipProvider>
  );
};
