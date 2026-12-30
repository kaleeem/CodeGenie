"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import type { Terminal as XTermTerminal } from "xterm";
import type { FitAddon as XTermFitAddon } from "xterm-addon-fit";
import type { SearchAddon as XTermSearchAddon } from "xterm-addon-search";
import "xterm/css/xterm.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Copy,
  Trash2,
  Download,
  Terminal as TerminalIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TerminalProps {
  webcontainerUrl?: string;
  className?: string;
  theme?: "dark" | "light";
  webContainerInstance?: any;
}

export interface TerminalRef {
  writeToTerminal: (data: string) => void;
  clearTerminal: () => void;
  focusTerminal: () => void;
}

const terminalThemes = {
  dark: {
    background: "#121116",
    foreground: "#F7F4F8",
    cursor: "#F7F4F8",
    cursorAccent: "#121116",
    selection: "#292334",
    black: "#19181F",
    red: "#CB3B45",
    green: "#88C4AD",
    yellow: "#D7C59B",
    blue: "#75D7EE",
    magenta: "#C4A6FD",
    cyan: "#9BC5B6",
    white: "#F7F4F8",
    brightBlack: "#4A4159",
    brightRed: "#E05A63",
    brightGreen: "#A7D4C1",
    brightYellow: "#E6D7B4",
    brightBlue: "#9AE2F3",
    brightMagenta: "#D5BDFD",
    brightCyan: "#B5DACD",
    brightWhite: "#FFFFFF",
  },
  light: {
    background: "#F7F5F9",
    foreground: "#211B29",
    cursor: "#211B29",
    cursorAccent: "#F7F5F9",
    selection: "#E7DFEE",
    black: "#211B29",
    red: "#CB3B45",
    green: "#2F8567",
    yellow: "#8A6218",
    blue: "#2563EB",
    magenta: "#7B4FA3",
    cyan: "#2B6E57",
    white: "#F7F5F9",
    brightBlack: "#5E5568",
    brightRed: "#B8303A",
    brightGreen: "#2F8567",
    brightYellow: "#8A6218",
    brightBlue: "#1D4ED8",
    brightMagenta: "#645571",
    brightCyan: "#2B6E57",
    brightWhite: "#FFFFFF",
  },
};

const TerminalComponent = forwardRef<TerminalRef, TerminalProps>(
  ({ className, theme = "dark", webContainerInstance }, ref) => {
    const terminalRef = useRef<HTMLDivElement>(null);
    const term = useRef<XTermTerminal | null>(null);
    const fitAddon = useRef<XTermFitAddon | null>(null);
    const searchAddon = useRef<XTermSearchAddon | null>(null);
    const fitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const resizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isDisposedRef = useRef(true);
    const themeRef = useRef(theme);
    themeRef.current = theme;
    const pendingWrites = useRef<string[]>([]);
    const [isTerminalReady, setIsTerminalReady] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [showSearch, setShowSearch] = useState(false);

    const currentLine = useRef<string>("");
    const cursorPosition = useRef<number>(0);
    const commandHistory = useRef<string[]>([]);
    const historyIndex = useRef<number>(-1);
    const currentProcess = useRef<any>(null);
    const shellProcess = useRef<any>(null);

    const writePrompt = useCallback(() => {
      if (term.current) {
        term.current.write("\r\n$ ");
        currentLine.current = "";
        cursorPosition.current = 0;
      }
    }, []);

    const clearTerminal = useCallback(() => {
      if (term.current) {
        term.current.clear();
        term.current.writeln("CodeGenie WebContainer Terminal");
        writePrompt();
      }
    }, [writePrompt]);

    const safeFit = useCallback(() => {
      const container = terminalRef.current;
      const terminal = term.current;
      const addon = fitAddon.current;
      if (!container || !terminal || !addon || isDisposedRef.current) return;
      if (
        !container.isConnected ||
        container.clientWidth === 0 ||
        container.clientHeight === 0
      ) {
        return;
      }
      try {
        addon.fit();
      } catch {
        // Ignore transient layout races during unmount/teardown
      }
    }, []);

    useImperativeHandle(ref, () => ({
      writeToTerminal: (data: string) => {
        if (isDisposedRef.current) return;
        if (term.current) {
          term.current.write(data);
        } else {
          pendingWrites.current.push(data);
        }
      },
      clearTerminal: () => {
        if (!isDisposedRef.current) {
          clearTerminal();
        }
      },
      focusTerminal: () => {
        if (!isDisposedRef.current && term.current) {
          term.current.focus();
        }
      },
    }));

    const executeCommand = useCallback(
      async (command: string) => {
        if (!webContainerInstance || !term.current) return;

        if (
          command.trim() &&
          commandHistory.current[commandHistory.current.length - 1] !== command
        ) {
          commandHistory.current.push(command);
        }
        historyIndex.current = -1;

        try {
          if (command.trim() === "clear") {
            term.current.clear();
            writePrompt();
            return;
          }

          if (command.trim() === "history") {
            commandHistory.current.forEach((cmd, index) => {
              term.current!.writeln(`  ${index + 1}  ${cmd}`);
            });
            writePrompt();
            return;
          }

          if (command.trim() === "") {
            writePrompt();
            return;
          }

          const parts = command.trim().split(" ");
          const cmd = parts[0];
          const args = parts.slice(1);

          term.current.writeln("");
          const process = await webContainerInstance.spawn(cmd, args, {
            terminal: {
              cols: term.current.cols,
              rows: term.current.rows,
            },
          });

          currentProcess.current = process;

          process.output
            .pipeTo(
              new WritableStream({
                write(data) {
                  if (!isDisposedRef.current && term.current) {
                    term.current.write(data);
                  }
                },
              })
            )
            .catch(() => undefined);

          await process.exit;
          currentProcess.current = null;
          if (!isDisposedRef.current && term.current) {
            writePrompt();
          }
        } catch {
          if (!isDisposedRef.current && term.current) {
            term.current.writeln(`\r\nCommand not found: ${command}`);
            writePrompt();
          }
          currentProcess.current = null;
        }
      },
      [webContainerInstance, writePrompt]
    );

    const handleTerminalInput = useCallback(
      (data: string) => {
        if (!term.current) return;

        switch (data) {
          case "\r":
            executeCommand(currentLine.current);
            break;

          case "\u007F":
            if (cursorPosition.current > 0) {
              currentLine.current =
                currentLine.current.slice(0, cursorPosition.current - 1) +
                currentLine.current.slice(cursorPosition.current);
              cursorPosition.current--;
              term.current.write("\b \b");
            }
            break;

          case "\u0003":
            if (currentProcess.current) {
              currentProcess.current.kill();
              currentProcess.current = null;
            }
            term.current.writeln("^C");
            writePrompt();
            break;

          case "\u001b[A":
            if (commandHistory.current.length > 0) {
              if (historyIndex.current === -1) {
                historyIndex.current = commandHistory.current.length - 1;
              } else if (historyIndex.current > 0) {
                historyIndex.current--;
              }

              const historyCommand =
                commandHistory.current[historyIndex.current];
              term.current.write(
                "\r$ " + " ".repeat(currentLine.current.length) + "\r$ "
              );
              term.current.write(historyCommand);
              currentLine.current = historyCommand;
              cursorPosition.current = historyCommand.length;
            }
            break;

          case "\u001b[B":
            if (historyIndex.current !== -1) {
              if (historyIndex.current < commandHistory.current.length - 1) {
                historyIndex.current++;
                const historyCommand =
                  commandHistory.current[historyIndex.current];
                term.current.write(
                  "\r$ " + " ".repeat(currentLine.current.length) + "\r$ "
                );
                term.current.write(historyCommand);
                currentLine.current = historyCommand;
                cursorPosition.current = historyCommand.length;
              } else {
                historyIndex.current = -1;
                term.current.write(
                  "\r$ " + " ".repeat(currentLine.current.length) + "\r$ "
                );
                currentLine.current = "";
                cursorPosition.current = 0;
              }
            }
            break;

          default:
            if (data >= " " || data === "\t") {
              currentLine.current =
                currentLine.current.slice(0, cursorPosition.current) +
                data +
                currentLine.current.slice(cursorPosition.current);
              cursorPosition.current++;
              term.current.write(data);
            }
            break;
        }
      },
      [executeCommand, writePrompt]
    );

    const initializeTerminal = useCallback(async (isCancelled: () => boolean) => {
      if (!terminalRef.current || term.current) return;

      const [
        { Terminal },
        { FitAddon },
        { WebLinksAddon },
        { SearchAddon },
      ] = await Promise.all([
        import("xterm"),
        import("xterm-addon-fit"),
        import("xterm-addon-web-links"),
        import("xterm-addon-search"),
      ]);

      if (isCancelled() || isDisposedRef.current || !terminalRef.current || term.current) return;

      const terminal = new Terminal({
        cursorBlink: true,
        fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
        fontSize: 13,
        lineHeight: 1.35,
        letterSpacing: 0,
        theme: terminalThemes[themeRef.current],
        allowTransparency: false,
        convertEol: true,
        scrollback: 1000,
        tabStopWidth: 4,
      });

      const fitAddonInstance = new FitAddon();
      const webLinksAddon = new WebLinksAddon();
      const searchAddonInstance = new SearchAddon();

      terminal.loadAddon(fitAddonInstance);
      terminal.loadAddon(webLinksAddon);
      terminal.loadAddon(searchAddonInstance);

      terminal.open(terminalRef.current);

      fitAddon.current = fitAddonInstance;
      searchAddon.current = searchAddonInstance;
      term.current = terminal;
      setIsTerminalReady(true);

      terminal.onData(handleTerminalInput);

      if (fitTimerRef.current !== null) {
        clearTimeout(fitTimerRef.current);
      }
      fitTimerRef.current = setTimeout(() => {
        fitTimerRef.current = null;
        if (!isCancelled() && !isDisposedRef.current) {
          safeFit();
        }
      }, 100);

      terminal.writeln("CodeGenie WebContainer Terminal");
      terminal.writeln("Type 'help' or run npm commands.");
      if (pendingWrites.current.length > 0) {
        for (const chunk of pendingWrites.current) {
          terminal.write(chunk);
        }
        pendingWrites.current = [];
      }
      writePrompt();

      return terminal;
    }, [handleTerminalInput, safeFit, writePrompt]);

    const connectToWebContainer = useCallback(async () => {
      if (!webContainerInstance || !term.current) return;

      try {
        setIsConnected(true);
        term.current.writeln("Connected to WebContainer");
        writePrompt();
      } catch (error) {
        setIsConnected(false);
        term.current.writeln("Failed to connect to WebContainer");
        console.error("WebContainer connection error:", error);
      }
    }, [webContainerInstance, writePrompt]);

    const copyTerminalContent = useCallback(async () => {
      if (term.current) {
        const content = term.current.getSelection();
        if (content) {
          try {
            await navigator.clipboard.writeText(content);
          } catch (error) {
            console.error("Failed to copy to clipboard:", error);
          }
        }
      }
    }, []);

    const downloadTerminalLog = useCallback(() => {
      if (term.current) {
        const buffer = term.current.buffer.active;
        let content = "";

        for (let i = 0; i < buffer.length; i++) {
          const line = buffer.getLine(i);
          if (line) {
            content += line.translateToString(true) + "\n";
          }
        }

        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `terminal-log-${new Date().toISOString().slice(0, 19)}.txt`;
        a.click();
        URL.revokeObjectURL(url);
      }
    }, []);

    const searchInTerminal = useCallback((value: string) => {
      if (searchAddon.current && value) {
        searchAddon.current.findNext(value);
      }
    }, []);

    useEffect(() => {
      let cancelled = false;
      isDisposedRef.current = false;
      const container = terminalRef.current;

      void initializeTerminal(() => cancelled);

      const resizeObserver = new ResizeObserver(() => {
        if (isDisposedRef.current || !fitAddon.current) return;
        if (resizeTimerRef.current !== null) {
          clearTimeout(resizeTimerRef.current);
        }
        resizeTimerRef.current = setTimeout(() => {
          resizeTimerRef.current = null;
          if (!cancelled && !isDisposedRef.current) {
            safeFit();
          }
        }, 100);
      });

      if (container) {
        resizeObserver.observe(container);
      }

      return () => {
        cancelled = true;
        isDisposedRef.current = true;
        if (fitTimerRef.current !== null) {
          clearTimeout(fitTimerRef.current);
          fitTimerRef.current = null;
        }
        if (resizeTimerRef.current !== null) {
          clearTimeout(resizeTimerRef.current);
          resizeTimerRef.current = null;
        }
        resizeObserver.disconnect();
        if (currentProcess.current) {
          currentProcess.current.kill();
          currentProcess.current = null;
        }
        if (shellProcess.current) {
          shellProcess.current.kill();
          shellProcess.current = null;
        }
        fitAddon.current = null;
        searchAddon.current = null;
        pendingWrites.current = [];
        if (term.current) {
          term.current.dispose();
          term.current = null;
          setIsTerminalReady(false);
          setIsConnected(false);
        }
      };
    }, [initializeTerminal, safeFit]);

    useEffect(() => {
      if (term.current) {
        term.current.options.theme = terminalThemes[theme];
      }
    }, [theme]);

    useEffect(() => {
      if (webContainerInstance && isTerminalReady && term.current && !isConnected) {
        connectToWebContainer();
      }
    }, [webContainerInstance, isTerminalReady, connectToWebContainer, isConnected]);

    return (
      <div
        className={cn(
          "flex flex-col h-full bg-[var(--base)] overflow-hidden",
          className
        )}
      >
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--panel)] px-3">
          <div className="flex items-center gap-2">
            <TerminalIcon className="h-3.5 w-3.5 text-[var(--muted-ink)]" />
            <span className="text-xs font-semibold text-[var(--ink)]">
              Terminal
            </span>
            {isConnected && (
              <div className="flex items-center gap-1.5 ml-1">
                <span className="size-1.5 rounded-full bg-[var(--status-ready)] animate-pulse" />
                <span className="text-[11px] text-[var(--muted-ink)]">
                  Connected
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {showSearch && (
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  searchInTerminal(e.target.value);
                }}
                className="h-7 w-32 text-xs bg-[var(--base)] border-[var(--line)]"
              />
            )}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Search terminal"
              onClick={() => setShowSearch(!showSearch)}
              className="h-7 w-7"
            >
              <Search className="h-3.5 w-3.5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Copy selection"
              onClick={copyTerminalContent}
              className="h-7 w-7"
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Download terminal log"
              onClick={downloadTerminalLog}
              className="h-7 w-7"
            >
              <Download className="h-3.5 w-3.5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear terminal"
              onClick={clearTerminal}
              className="h-7 w-7"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 relative">
          <div
            ref={terminalRef}
            className="absolute inset-0 p-2"
            style={{
              background: terminalThemes[theme].background,
            }}
          />
        </div>
      </div>
    );
  }
);

TerminalComponent.displayName = "TerminalComponent";

export default TerminalComponent;
