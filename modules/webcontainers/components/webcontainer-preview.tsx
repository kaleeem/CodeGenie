"use client";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useTheme } from "next-themes";

import { transformToWebContainerFormat } from "../hooks/transformer";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Monitor,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import { WebContainer, type WebContainerProcess } from "@webcontainer/api";
import { TemplateFolder } from "@/modules/playground/lib/path-to-json";
import TerminalComponent from "./terminal";
import { cn } from "@/lib/utils";

interface StartScriptInfo {
  name: string;
  command: string;
}

const WATCHER_PATTERNS: RegExp[] = [
  /\bwatch\b/,
  /\bnodemon\b/,
  /\bvite\b/,
  /\bnext\s+dev\b/,
  /\breact-scripts\s+start\b/,
  /\bvue-cli-service\s+serve\b/,
  /\bng\s+serve\b/,
  /\bwebpack(-dev-server|\s+serve)\b/,
  /\bastro\s+dev\b/,
  /\bnuxt\s+dev\b/,
  /\bparcel\b/,
  /\b--hot\b/,
  /\bts-node-dev\b/,
  /\bchokidar\b/,
];

function resolveStartScript(scripts: Record<string, string>): StartScriptInfo {
  if (scripts.dev) return { name: "dev", command: scripts.dev };
  if (scripts.serve) return { name: "serve", command: scripts.serve };
  if (scripts.start) return { name: "start", command: scripts.start };
  return { name: "start", command: "" };
}

function hasFileWatcher(command: string): boolean {
  if (!command) return false;
  const normalized = command.toLowerCase();
  return WATCHER_PATTERNS.some((pattern) => pattern.test(normalized));
}

async function readStartScript(
  container: WebContainer
): Promise<StartScriptInfo> {
  try {
    const packageJsonRaw = await container.fs.readFile("package.json", "utf8");
    const pkg = JSON.parse(packageJsonRaw) as {
      scripts?: Record<string, string>;
    };
    return resolveStartScript(pkg.scripts ?? {});
  } catch {
    return { name: "start", command: "" };
  }
}

export interface WebContainerPreviewHandle {
  restartIfNoWatcher: () => Promise<void>;
}

interface WebContainerPreviewProps {
  templateData: TemplateFolder;
  serverUrl: string;
  isLoading: boolean;
  error: string | null;
  instance: WebContainer | null;
  writeFileSync: (path: string, content: string) => Promise<void>;
  forceResetup?: boolean;
  mobilePane?: "Code" | "Preview" | "Terminal";
}

const WebContainerPreview = forwardRef<
  WebContainerPreviewHandle,
  WebContainerPreviewProps
>(
  (
    {
      templateData,
      error,
      instance,
      isLoading,
      forceResetup = false,
      mobilePane = "Preview",
    },
    ref
  ) => {
    const { resolvedTheme } = useTheme();
    const terminalTheme = resolvedTheme === "light" ? "light" : "dark";

    const [previewUrl, setPreviewUrl] = useState<string>("");
    const [iframeKey, setIframeKey] = useState(0);
    const [currentStep, setCurrentStep] = useState(0);
    const totalSteps = 4;
    const [setupError, setSetupError] = useState<string | null>(null);
    const [isSetupComplete, setIsSetupComplete] = useState(false);
    const [isSetupInProgress, setIsSetupInProgress] = useState(false);

    const terminalRef = useRef<any>(null);
    const serverProcessRef = useRef<WebContainerProcess | null>(null);
    const startScriptRef = useRef<StartScriptInfo | null>(null);
    const serverReadyUnsubRef = useRef<(() => void) | null>(null);
    const isSetupCompleteRef = useRef(false);
    const isRestartingRef = useRef(false);
    const pendingRestartRef = useRef(false);
    const restartDoneResolveRef = useRef<(() => void) | null>(null);
    const mountedRef = useRef(true);

    useEffect(() => {
      isSetupCompleteRef.current = isSetupComplete;
    }, [isSetupComplete]);

    useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
        serverReadyUnsubRef.current?.();
        serverReadyUnsubRef.current = null;
        restartDoneResolveRef.current?.();
        restartDoneResolveRef.current = null;
        if (serverProcessRef.current) {
          serverProcessRef.current.kill();
          serverProcessRef.current = null;
        }
      };
    }, []);

    const pipeOutputToTerminal = useCallback((proc: WebContainerProcess) => {
      proc.output
        .pipeTo(
          new WritableStream({
            write(data) {
              if (terminalRef.current?.writeToTerminal) {
                terminalRef.current.writeToTerminal(data);
              }
            },
          })
        )
        .catch(() => undefined);
    }, []);

    const attachServerReadyListener = useCallback((container: WebContainer) => {
      serverReadyUnsubRef.current?.();
      serverReadyUnsubRef.current = container.on(
        "server-ready",
        (_port: number, url: string) => {
          if (!mountedRef.current) return;

          if (isRestartingRef.current) {
            if (terminalRef.current?.writeToTerminal) {
              terminalRef.current.writeToTerminal(
                `Server restarted at ${url}\r\n`
              );
            }
            setPreviewUrl(url);
            setIframeKey((k) => k + 1);
            isRestartingRef.current = false;
            restartDoneResolveRef.current?.();
            restartDoneResolveRef.current = null;
            return;
          }

          if (terminalRef.current?.writeToTerminal) {
            terminalRef.current.writeToTerminal(`Server ready at ${url}\r\n`);
          }
          setPreviewUrl(url);
          setIsSetupComplete(true);
          isSetupCompleteRef.current = true;
          setIsSetupInProgress(false);
        }
      );
    }, []);

    const restartIfNoWatcher = useCallback(async () => {
      if (!instance || !isSetupCompleteRef.current) return;

      const script = await readStartScript(instance);
      const effectiveScript = script.command ? script : startScriptRef.current;
      if (!effectiveScript || hasFileWatcher(effectiveScript.command)) {
        return;
      }
      startScriptRef.current = effectiveScript;

      if (isRestartingRef.current) {
        pendingRestartRef.current = true;
        return;
      }

      do {
        pendingRestartRef.current = false;
        const latestScript = await readStartScript(instance);
        const currentScript: StartScriptInfo | null = latestScript.command
          ? latestScript
          : startScriptRef.current;
        if (!currentScript || hasFileWatcher(currentScript.command)) {
          break;
        }
        startScriptRef.current = currentScript;

        isRestartingRef.current = true;
        if (terminalRef.current?.writeToTerminal) {
          terminalRef.current.writeToTerminal(
            `\r\nRestarting server (npm run ${currentScript.name})...\r\n`
          );
        }

        const oldProc = serverProcessRef.current;
        serverProcessRef.current = null;
        if (oldProc) {
          oldProc.kill();
          await Promise.race([
            oldProc.exit.catch(() => undefined),
            new Promise<void>((resolve) => {
              window.setTimeout(resolve, 2000);
            }),
          ]);
        }

        if (!mountedRef.current) {
          isRestartingRef.current = false;
          break;
        }

        try {
          const nextProc = await instance.spawn("npm", [
            "run",
            currentScript.name,
          ]);
          serverProcessRef.current = nextProc;
          pipeOutputToTerminal(nextProc);

          await new Promise<void>((resolve) => {
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              window.clearTimeout(timeoutId);
              if (restartDoneResolveRef.current === finish) {
                restartDoneResolveRef.current = null;
              }
              resolve();
            };

            const timeoutId = window.setTimeout(() => {
              isRestartingRef.current = false;
              finish();
            }, 15000);

            restartDoneResolveRef.current = finish;

            nextProc.exit
              .then((exitCode) => {
                if (!settled && isRestartingRef.current && mountedRef.current) {
                  isRestartingRef.current = false;
                  if (terminalRef.current?.writeToTerminal) {
                    terminalRef.current.writeToTerminal(
                      `Server exited with code ${exitCode}\r\n`
                    );
                  }
                }
                finish();
              })
              .catch(() => {
                isRestartingRef.current = false;
                finish();
              });
          });
        } catch (err) {
          isRestartingRef.current = false;
          const message = err instanceof Error ? err.message : String(err);
          if (terminalRef.current?.writeToTerminal) {
            terminalRef.current.writeToTerminal(
              `Failed to restart server: ${message}\r\n`
            );
          }
        }
      } while (pendingRestartRef.current && mountedRef.current);
    }, [instance, pipeOutputToTerminal]);

    useImperativeHandle(
      ref,
      () => ({
        restartIfNoWatcher,
      }),
      [restartIfNoWatcher]
    );

    useEffect(() => {
      if (forceResetup) {
        setIsSetupComplete(false);
        isSetupCompleteRef.current = false;
        setIsSetupInProgress(false);
        setPreviewUrl("");
        setCurrentStep(0);
      }
    }, [forceResetup]);

    useEffect(() => {
      async function setupContainer() {
        if (!instance || isSetupComplete || isSetupInProgress) return;

        try {
          setIsSetupInProgress(true);
          setSetupError(null);

          try {
            const packageJsonExists = await instance.fs.readFile(
              "package.json",
              "utf8"
            );

            if (packageJsonExists) {
              if (terminalRef.current?.writeToTerminal) {
                terminalRef.current.writeToTerminal(
                  "Reconnecting to existing WebContainer session...\r\n"
                );
              }

              startScriptRef.current = await readStartScript(instance);
              attachServerReadyListener(instance);

              setCurrentStep(4);
              setIsSetupComplete(true);
              isSetupCompleteRef.current = true;
              setIsSetupInProgress(false);
              return;
            }
          } catch {
            // Not yet mounted
          }

          // Step 1: transform data
          setCurrentStep(1);
          if (terminalRef.current?.writeToTerminal) {
            terminalRef.current.writeToTerminal(
              "Transforming template data...\r\n"
            );
          }

          // @ts-ignore
          const files = transformToWebContainerFormat(templateData);
          setCurrentStep(2);

          // Step 2: Mount files
          if (terminalRef.current?.writeToTerminal) {
            terminalRef.current.writeToTerminal(
              "Mounting files to WebContainer...\r\n"
            );
          }
          await instance.mount(files);

          if (terminalRef.current?.writeToTerminal) {
            terminalRef.current.writeToTerminal(
              "Files mounted successfully\r\n"
            );
          }
          setCurrentStep(3);

          // Step 3: Install dependencies
          if (terminalRef.current?.writeToTerminal) {
            terminalRef.current.writeToTerminal(
              "Installing dependencies...\r\n"
            );
          }

          const installProcess = await instance.spawn("npm", ["install"]);
          pipeOutputToTerminal(installProcess);

          const installExitCode = await installProcess.exit;

          if (installExitCode !== 0) {
            throw new Error(
              `Failed to install dependencies. Exit code: ${installExitCode}`
            );
          }

          if (terminalRef.current?.writeToTerminal) {
            terminalRef.current.writeToTerminal(
              "Dependencies installed successfully\r\n"
            );
          }
          setCurrentStep(4);

          // Step 4: Start the server with matching script
          const startScript = await readStartScript(instance);
          startScriptRef.current = startScript;

          if (terminalRef.current?.writeToTerminal) {
            terminalRef.current.writeToTerminal(
              `Starting development server (npm run ${startScript.name})...\r\n`
            );
          }

          attachServerReadyListener(instance);

          const startProcess = await instance.spawn("npm", [
            "run",
            startScript.name,
          ]);
          serverProcessRef.current = startProcess;
          pipeOutputToTerminal(startProcess);
        } catch (err) {
          console.error("Error setting up container:", err);
          const errorMessage = err instanceof Error ? err.message : String(err);
          if (terminalRef.current?.writeToTerminal) {
            terminalRef.current.writeToTerminal(`Error: ${errorMessage}\r\n`);
          }
          setSetupError(errorMessage);
          setIsSetupInProgress(false);
        }
      }

      setupContainer();
    }, [
      instance,
      templateData,
      isSetupComplete,
      isSetupInProgress,
      attachServerReadyListener,
      pipeOutputToTerminal,
    ]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-[var(--base)] p-6">
        <div className="text-center space-y-3 max-w-sm w-full p-6 rounded-xl border border-[var(--line)] bg-[var(--panel)]">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--brand)] mx-auto" />
          <h3 className="text-base font-semibold text-[var(--ink)]">
            Initializing WebContainer
          </h3>
          <p className="text-sm text-[var(--muted-ink)]">
            Setting up the browser runtime environment...
          </p>
        </div>
      </div>
    );
  }

  if (error || setupError) {
    return (
      <div className="h-full flex items-center justify-center bg-[var(--base)] p-6">
        <div className="border border-[var(--brand)]/50 bg-[var(--panel)] text-[var(--ink)] p-6 rounded-xl max-w-md w-full space-y-2">
          <div className="flex items-center gap-2 text-[var(--brand)]">
            <XCircle className="h-5 w-5" />
            <h3 className="font-semibold">Runtime Error</h3>
          </div>
          <p className="text-sm text-[var(--muted-ink)]">
            {error || setupError}
          </p>
        </div>
      </div>
    );
  }

  const getStepIcon = (stepIndex: number) => {
    if (stepIndex < currentStep) {
      return <CheckCircle2 className="h-4 w-4 text-[var(--status-ready)]" />;
    } else if (stepIndex === currentStep) {
      return <Loader2 className="h-4 w-4 animate-spin text-[var(--brand)]" />;
    } else {
      return (
        <span className="h-4 w-4 rounded-full border border-[var(--line)] bg-[var(--raised)]" />
      );
    }
  };

  const getStepText = (stepIndex: number, label: string) => {
    const isActive = stepIndex === currentStep;
    const isComplete = stepIndex < currentStep;

    return (
      <span
        className={cn(
          "text-sm",
          isComplete
            ? "text-[var(--status-ready)] font-medium"
            : isActive
            ? "text-[var(--ink)] font-medium"
            : "text-[var(--muted-ink)]"
        )}
      >
        {label}
      </span>
    );
  };

  if (!previewUrl) {
    return (
      <div className="h-full w-full flex flex-col bg-[var(--base)]">
        <div
          className={cn(
            "p-4 sm:p-5 flex-1 flex items-center justify-center",
            mobilePane === "Terminal" ? "hidden lg:flex" : "flex"
          )}
        >
          <div className="w-full max-w-md p-6 rounded-xl border border-[var(--line)] bg-[var(--panel)]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-ink)]">
                Setting up sandbox
              </span>
              <span className="font-mono text-xs text-[var(--muted-ink)]">
                {currentStep}/{totalSteps}
              </span>
            </div>
            <Progress
              value={(currentStep / totalSteps) * 100}
              className="h-1.5 mb-5"
            />
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {getStepIcon(1)}
                {getStepText(1, "Transforming template data")}
              </div>
              <div className="flex items-center gap-3">
                {getStepIcon(2)}
                {getStepText(2, "Mounting files")}
              </div>
              <div className="flex items-center gap-3">
                {getStepIcon(3)}
                {getStepText(3, "Installing dependencies")}
              </div>
              <div className="flex items-center gap-3">
                {getStepIcon(4)}
                {getStepText(4, "Starting development server")}
              </div>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "border-t border-[var(--line)]",
            mobilePane === "Preview" ? "hidden lg:block lg:h-64" : "flex-1 lg:h-64 lg:flex-none"
          )}
        >
          <TerminalComponent
            ref={terminalRef}
            webContainerInstance={instance}
            theme={terminalTheme}
            className="h-full"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col bg-[var(--base)]">
      {/* Desktop: vertical split between Live Preview and Terminal */}
      <div className="hidden lg:block h-full w-full">
        <ResizablePanelGroup direction="vertical" className="h-full">
          <ResizablePanel defaultSize={62} minSize={25}>
            <div className="h-full flex flex-col">
              <div className="flex h-10 shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--panel)] px-3">
                <div className="flex items-center gap-2">
                  <Monitor className="h-3.5 w-3.5 text-[var(--muted-ink)]" />
                  <span className="text-xs font-semibold text-[var(--ink)]">
                    Live preview
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Refresh preview"
                    onClick={() => setIframeKey((k) => k + 1)}
                    className="h-7 w-7"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Open preview in new tab"
                    asChild
                    className="h-7 w-7"
                  >
                    <a href={previewUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
              </div>
              <div className="flex-1 bg-white">
                <iframe
                  key={iframeKey}
                  src={previewUrl}
                  className="w-full h-full border-none"
                  title="WebContainer Preview"
                />
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle />

          <ResizablePanel defaultSize={38} minSize={20}>
            <TerminalComponent
              ref={terminalRef}
              webContainerInstance={instance}
              theme={terminalTheme}
              className="h-full"
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile: switch cleanly between Preview and Terminal */}
      <div className="lg:hidden flex flex-col h-full w-full">
        <div
          className={cn(
            "flex-1 flex flex-col min-h-0",
            mobilePane === "Preview" ? "flex" : "hidden"
          )}
        >
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--panel)] px-3">
            <div className="flex items-center gap-2">
              <Monitor className="h-3.5 w-3.5 text-[var(--muted-ink)]" />
              <span className="text-xs font-semibold text-[var(--ink)]">
                Live preview
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Refresh preview"
              onClick={() => setIframeKey((k) => k + 1)}
              className="h-7 w-7"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="flex-1 bg-white">
            <iframe
              key={iframeKey}
              src={previewUrl}
              className="w-full h-full border-none"
              title="WebContainer Preview Mobile"
            />
          </div>
        </div>

        <div
          className={cn(
            "flex-1 min-h-0",
            mobilePane === "Terminal" ? "flex flex-col" : "hidden"
          )}
        >
          <TerminalComponent
            webContainerInstance={instance}
            theme={terminalTheme}
            className="h-full"
          />
        </div>
      </div>
    </div>
  );
});

WebContainerPreview.displayName = "WebContainerPreview";

export default WebContainerPreview;
