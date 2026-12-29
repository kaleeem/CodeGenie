"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Bot,
  MessageSquare,
  Loader2,
  Power,
  PowerOff,
  Sparkles,
} from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import {
  AIChatSidePanel,
  type ActiveChatFileContext,
} from "@/modules/ai-chat/components/ai-chat-sidebarpanel";

interface ToggleAIProps {
  isEnabled: boolean;
  onToggle: (value: boolean) => void;
  suggestionLoading: boolean;
  loadingProgress?: number;
  activeFeature?: string;
  activeFile?: ActiveChatFileContext | null;
}

const ToggleAI: React.FC<ToggleAIProps> = ({
  isEnabled,
  onToggle,
  suggestionLoading,
  loadingProgress = 0,
  activeFeature,
  activeFile,
}) => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className={cn(
              "relative gap-2 h-9 px-3 text-xs sm:text-sm font-semibold",
              isChatOpen && "bg-[var(--raised)]",
              suggestionLoading && "opacity-75"
            )}
            onClick={(e) => e.preventDefault()}
          >
            {suggestionLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">AI help</span>
            <span className="sm:hidden">AI</span>
            <span
              className={cn(
                "size-2 rounded-full",
                isEnabled
                  ? "bg-[var(--status-ready)]"
                  : "bg-[var(--brand)]"
              )}
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel className="flex items-center justify-between py-2">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-[var(--muted-ink)]" />
              <span className="text-sm font-semibold">AI Assistant</span>
            </div>
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                isEnabled
                  ? "border-[var(--status-ready)]/50 text-[var(--status-ready)]"
                  : "text-[var(--muted-ink)]"
              )}
            >
              {isEnabled ? "Active" : "Paused"}
            </Badge>
          </DropdownMenuLabel>

          {suggestionLoading && activeFeature && (
            <div className="px-3 pb-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[var(--muted-ink)]">
                  <span>{activeFeature}</span>
                  <span>{Math.round(loadingProgress)}%</span>
                </div>
                <Progress value={loadingProgress} className="h-1.5" />
              </div>
            </div>
          )}

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => onToggle(!isEnabled)}
            className="py-2.5 cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                {isEnabled ? (
                  <Power className="h-4 w-4 text-[var(--muted-ink)]" />
                ) : (
                  <PowerOff className="h-4 w-4 text-[var(--muted-ink)]" />
                )}
                <div>
                  <div className="text-sm font-medium">
                    {isEnabled ? "Disable" : "Enable"} Ctrl+Space completion
                  </div>
                  <div className="text-xs text-[var(--muted-ink)]">
                    Toggle inline code suggestions
                  </div>
                </div>
              </div>
              <div
                className={cn(
                  "w-8 h-4 rounded-full border transition-all duration-200 relative",
                  isEnabled
                    ? "bg-[var(--status-ready)] border-[var(--status-ready)]"
                    : "bg-[var(--raised)] border-[var(--line)]"
                )}
              >
                <div
                  className={cn(
                    "w-3 h-3 rounded-full bg-[var(--panel)] transition-all duration-200 absolute top-0.5",
                    isEnabled ? "left-4" : "left-0.5"
                  )}
                />
              </div>
            </div>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => setIsChatOpen(true)}
            className="py-2.5 cursor-pointer"
          >
            <div className="flex items-center gap-3 w-full">
              <MessageSquare className="h-4 w-4 text-[var(--muted-ink)]" />
              <div>
                <div className="text-sm font-medium">Open AI Chat</div>
                <div className="text-xs text-[var(--muted-ink)]">
                  Ask about the active file
                </div>
              </div>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AIChatSidePanel
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        activeFile={activeFile}
      />
    </>
  );
};

export default ToggleAI;
