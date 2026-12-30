"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import LoadingStep from "@/modules/playground/components/loader";
import { PlaygroundEditor } from "@/modules/playground/components/playground-editor";
import { TemplateFileTree } from "@/modules/playground/components/playground-explorer";
import ToggleAI from "@/modules/playground/components/toggle-ai";
import { useAISuggestions } from "@/modules/playground/hooks/useAISuggestion";
import { useFileExplorer } from "@/modules/playground/hooks/useFileExplorer";
import { usePlayground } from "@/modules/playground/hooks/usePlayground";
import { updateFileContentByPath } from "@/modules/playground/lib";
import {
  TemplateFile,
  TemplateFolder,
} from "@/modules/playground/lib/path-to-json";
import WebContainerPreview, {
  type WebContainerPreviewHandle,
} from "@/modules/webcontainers/components/webcontainer-preview";
import { useWebContainer } from "@/modules/webcontainers/hooks/useWebContainer";
import {
  AlertCircle,
  ArrowLeft,
  Code2,
  FileText,
  FolderOpen,
  Monitor,
  MoreHorizontal,
  PanelLeft,
  Save,
  X,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const MainPlaygroundPage = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [isPreviewVisible, setIsPreviewVisible] = useState(true);
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const [mobileExplorerOpen, setMobileExplorerOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<"Code" | "Preview" | "Terminal">(
    "Code"
  );
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

  const {
    playgroundData,
    templateData,
    loadedPlaygroundId,
    isLoading,
    error,
    saveTemplateData,
  } = usePlayground(id);

  const aiSuggestions = useAISuggestions();

  const {
    setTemplateData,
    setActiveFileId,
    setPlaygroundId,
    setOpenFiles,
    activeFileId,
    closeAllFiles,
    closeFile,
    resetExplorer,
    openFile,
    openFiles,
    handleAddFile,
    handleAddFolder,
    handleDeleteFile,
    handleDeleteFolder,
    handleRenameFile,
    handleRenameFolder,
    updateFileContent,
  } = useFileExplorer();

  const {
    serverUrl,
    isLoading: containerLoading,
    error: containerError,
    instance,
    writeFileSync,
  } = useWebContainer({ templateData });

  const lastSyncedContent = useRef<Map<string, string>>(new Map());
  const previewRef = useRef<WebContainerPreviewHandle | null>(null);
  const pendingLeaveActionRef = useRef<(() => void) | null>(null);
  const hasUnsavedChangesRef = useRef(false);
  const guardPushedRef = useRef(false);
  const allowNavigationRef = useRef(false);

  useEffect(() => {
    const syncedContent = lastSyncedContent.current;
    resetExplorer();
    setPlaygroundId(id);
    syncedContent.clear();
    guardPushedRef.current = false;
    allowNavigationRef.current = false;
    pendingLeaveActionRef.current = null;
    setLeaveDialogOpen(false);

    return () => {
      resetExplorer();
      syncedContent.clear();
    };
  }, [id, resetExplorer, setPlaygroundId]);

  useEffect(() => {
    if (!templateData || loadedPlaygroundId !== id) return;
    const state = useFileExplorer.getState();
    if (state.playgroundId !== id) return;
    if (!state.templateData) {
      setTemplateData(templateData);
    }
  }, [templateData, loadedPlaygroundId, id, setTemplateData]);

  const saveForCurrentPlayground = useCallback(
    (data: TemplateFolder) => saveTemplateData(data, id),
    [saveTemplateData, id]
  );

  const wrappedHandleAddFile = useCallback(
    (newFile: TemplateFile, parentPath: string) => {
      if (useFileExplorer.getState().playgroundId !== id) return Promise.resolve();
      return handleAddFile(
        newFile,
        parentPath,
        writeFileSync!,
        instance,
        saveForCurrentPlayground
      );
    },
    [id, handleAddFile, writeFileSync, instance, saveForCurrentPlayground]
  );

  const wrappedHandleAddFolder = useCallback(
    (newFolder: TemplateFolder, parentPath: string) => {
      if (useFileExplorer.getState().playgroundId !== id) return Promise.resolve();
      return handleAddFolder(
        newFolder,
        parentPath,
        instance,
        saveForCurrentPlayground
      );
    },
    [id, handleAddFolder, instance, saveForCurrentPlayground]
  );

  const wrappedHandleDeleteFile = useCallback(
    (file: TemplateFile, parentPath: string) => {
      if (useFileExplorer.getState().playgroundId !== id) return Promise.resolve();
      return handleDeleteFile(
        file,
        parentPath,
        saveForCurrentPlayground,
        instance
      );
    },
    [id, handleDeleteFile, saveForCurrentPlayground, instance]
  );

  const wrappedHandleDeleteFolder = useCallback(
    (folder: TemplateFolder, parentPath: string) => {
      if (useFileExplorer.getState().playgroundId !== id) return Promise.resolve();
      return handleDeleteFolder(
        folder,
        parentPath,
        saveForCurrentPlayground,
        instance
      );
    },
    [id, handleDeleteFolder, saveForCurrentPlayground, instance]
  );

  const wrappedHandleRenameFile = useCallback(
    (
      file: TemplateFile,
      newFilename: string,
      newExtension: string,
      parentPath: string
    ) => {
      if (useFileExplorer.getState().playgroundId !== id) return Promise.resolve();
      return handleRenameFile(
        file,
        newFilename,
        newExtension,
        parentPath,
        saveForCurrentPlayground,
        instance
      );
    },
    [id, handleRenameFile, saveForCurrentPlayground, instance]
  );

  const wrappedHandleRenameFolder = useCallback(
    (folder: TemplateFolder, newFolderName: string, parentPath: string) => {
      if (useFileExplorer.getState().playgroundId !== id) return Promise.resolve();
      return handleRenameFolder(
        folder,
        newFolderName,
        parentPath,
        saveForCurrentPlayground,
        instance
      );
    },
    [id, handleRenameFolder, saveForCurrentPlayground, instance]
  );

  const activeFile = openFiles.find((file) => file.id === activeFileId);
  const unsavedCount = openFiles.filter((file) => file.hasUnsavedChanges).length;
  const hasUnsavedChanges = unsavedCount > 0;
  hasUnsavedChangesRef.current = hasUnsavedChanges;

  const requestLeave = useCallback((action: () => void) => {
    pendingLeaveActionRef.current = action;
    setLeaveDialogOpen(true);
  }, []);

  const confirmLeave = useCallback(() => {
    const action = pendingLeaveActionRef.current;
    pendingLeaveActionRef.current = null;
    setLeaveDialogOpen(false);
    if (action) action();
  }, []);

  const cancelLeave = useCallback(() => {
    pendingLeaveActionRef.current = null;
    setLeaveDialogOpen(false);
  }, []);

  // Warn on tab close / reload when there are unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Warn on in-app link clicks when there are unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleDocumentClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const anchor = (e.target as Element | null)?.closest("a[href]");
      if (!anchor || !(anchor instanceof HTMLAnchorElement)) return;
      if (
        anchor.getAttribute("target") === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#")) return;

      const nextUrl = new URL(anchor.href, window.location.href);
      if (nextUrl.origin !== window.location.origin) return;
      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search &&
        nextUrl.hash === window.location.hash
      ) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      requestLeave(() => {
        allowNavigationRef.current = true;
        guardPushedRef.current = false;
        router.push(`${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
      });
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () => document.removeEventListener("click", handleDocumentClick, true);
  }, [hasUnsavedChanges, requestLeave, router]);

  // Push one history guard entry when edits become unsaved
  useEffect(() => {
    if (hasUnsavedChanges && !guardPushedRef.current) {
      window.history.pushState(
        { ...(window.history.state ?? {}), __cgUnsavedGuard: id },
        "",
        window.location.href
      );
      guardPushedRef.current = true;
    }
  }, [hasUnsavedChanges, id]);

  // Warn on browser Back/Forward while edits are unsaved
  useEffect(() => {
    const handlePopState = () => {
      if (allowNavigationRef.current) {
        allowNavigationRef.current = false;
        return;
      }

      if (hasUnsavedChangesRef.current) {
        window.history.pushState(
          { ...(window.history.state ?? {}), __cgUnsavedGuard: id },
          "",
          window.location.href
        );
        guardPushedRef.current = true;
        requestLeave(() => {
          allowNavigationRef.current = true;
          guardPushedRef.current = false;
          window.history.go(-2);
        });
        return;
      }

      if (guardPushedRef.current) {
        guardPushedRef.current = false;
        allowNavigationRef.current = true;
        window.history.back();
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [id, requestLeave]);

  const handleFileSelect = (file: TemplateFile, parentPath?: string) => {
    openFile(file, parentPath);
    setMobileExplorerOpen(false);
    setMobilePane("Code");
  };

  const handleSave = useCallback(
    async (
      fileId?: string,
      options?: { skipRestart?: boolean }
    ): Promise<boolean> => {
      const targetPlaygroundId = id;
      const initialState = useFileExplorer.getState();
      if (initialState.playgroundId !== targetPlaygroundId) return false;

      const targetFileId = fileId || initialState.activeFileId;
      if (!targetFileId) return false;

      const fileToSave = initialState.openFiles.find(
        (f) => f.id === targetFileId
      );

      if (!fileToSave) return false;

      const latestTemplateData = initialState.templateData;
      if (!latestTemplateData) return false;

      try {
        const filePath = fileToSave.id;
        const { updated: updatedTemplateData, found } = updateFileContentByPath(
          latestTemplateData,
          filePath,
          fileToSave.content
        );

        if (!found) {
          toast.error(`Could not find path for file: ${filePath}`);
          return false;
        }

        if (instance && writeFileSync) {
          if (useFileExplorer.getState().playgroundId !== targetPlaygroundId) {
            return false;
          }
          await writeFileSync(filePath, fileToSave.content);
          if (useFileExplorer.getState().playgroundId !== targetPlaygroundId) {
            return false;
          }
          lastSyncedContent.current.set(fileToSave.id, fileToSave.content);
        }

        if (useFileExplorer.getState().playgroundId !== targetPlaygroundId) {
          return false;
        }
        await saveTemplateData(updatedTemplateData, targetPlaygroundId);
        if (useFileExplorer.getState().playgroundId !== targetPlaygroundId) {
          return false;
        }
        setTemplateData(updatedTemplateData);

        const updatedOpenFiles = useFileExplorer
          .getState()
          .openFiles.map((f) =>
            f.id === targetFileId
              ? {
                  ...f,
                  content: fileToSave.content,
                  originalContent: fileToSave.content,
                  hasUnsavedChanges: false,
                }
              : f
          );
        setOpenFiles(updatedOpenFiles);

        toast.success(
          `Saved ${fileToSave.filename}${fileToSave.fileExtension ? `.${fileToSave.fileExtension}` : ""}`
        );

        if (!options?.skipRestart) {
          void previewRef.current?.restartIfNoWatcher();
        }
        return true;
      } catch (err) {
        if (useFileExplorer.getState().playgroundId !== targetPlaygroundId) {
          return false;
        }
        console.error("Error saving file:", err);
        toast.error(
          `Failed to save ${fileToSave.filename}${fileToSave.fileExtension ? `.${fileToSave.fileExtension}` : ""}`
        );
        throw err;
      }
    },
    [id, writeFileSync, instance, saveTemplateData, setTemplateData, setOpenFiles]
  );

  const handleSaveAll = async () => {
    const targetPlaygroundId = id;
    const unsavedFiles = useFileExplorer
      .getState()
      .openFiles.filter((f) => f.hasUnsavedChanges);

    if (unsavedFiles.length === 0) {
      toast.info("No unsaved changes");
      return;
    }

    let savedCount = 0;
    try {
      for (const file of unsavedFiles) {
        const saved = await handleSave(file.id, { skipRestart: true });
        if (saved) savedCount += 1;
      }
      if (savedCount > 0) {
        toast.success(`Saved ${savedCount} file(s)`);
      }
    } catch {
      toast.error("Failed to save some files");
    } finally {
      if (
        savedCount > 0 &&
        useFileExplorer.getState().playgroundId === targetPlaygroundId
      ) {
        void previewRef.current?.restartIfNoWatcher();
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--base)] p-4">
        <div className="max-w-md w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-[var(--brand)] mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[var(--ink)]">
              Something went wrong
            </h2>
            <p className="text-sm text-[var(--muted-ink)]">{error}</p>
          </div>
          <div className="flex justify-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard">Back to projects</Link>
            </Button>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading || (!error && templateData && loadedPlaygroundId !== id)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--base)] p-4">
        <div className="w-full max-w-md p-6 rounded-xl border border-[var(--line)] bg-[var(--panel)]">
          <h2 className="text-lg font-semibold mb-4 text-[var(--ink)]">
            Loading playground
          </h2>
          <LoadingStep
            currentStep={1}
            step={1}
            label="Loading playground data"
          />
          <LoadingStep
            currentStep={2}
            step={2}
            label="Setting up environment"
          />
          <LoadingStep currentStep={3} step={3} label="Ready to code" />
        </div>
      </div>
    );
  }

  if (!templateData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--base)] p-4">
        <div className="max-w-md w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 text-center space-y-4">
          <FolderOpen className="h-10 w-10 text-[var(--muted-ink)] mx-auto" />
          <h2 className="text-lg font-semibold text-[var(--ink)]">
            No template data available
          </h2>
          <Button onClick={() => window.location.reload()} variant="outline">
            Reload Template
          </Button>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="flex h-dvh flex-col bg-[var(--base)] text-[var(--ink)] overflow-hidden">
        {/* Single full-width header bar */}
        <header className="flex h-15 shrink-0 items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--panel)] px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="h-9 shrink-0 gap-1.5 px-2.5 text-xs sm:text-sm"
            >
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4" />
                <span>Projects</span>
              </Link>
            </Button>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Toggle file explorer"
                  onClick={() => {
                    setIsExplorerOpen((prev) => !prev);
                    setMobileExplorerOpen((prev) => !prev);
                  }}
                  className="hidden lg:inline-flex"
                >
                  <PanelLeft className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Toggle explorer</TooltipContent>
            </Tooltip>

            <div className="min-w-0 pl-1">
              <h1 className="truncate text-sm sm:text-base font-semibold tracking-tight text-[var(--ink)]">
                {playgroundData?.title || "Code Playground"}
              </h1>
              <p
                role="status"
                className="truncate text-xs text-[var(--muted-ink)]"
              >
                {openFiles.length} file{openFiles.length === 1 ? "" : "s"} open
                {" · "}
                {hasUnsavedChanges ? "Unsaved changes" : "Saved"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle />

            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-pressed={isPreviewVisible}
              onClick={() => setIsPreviewVisible((prev) => !prev)}
              className="hidden lg:inline-flex h-9 px-3 text-xs sm:text-sm"
            >
              <Monitor className="h-4 w-4" />
              <span>{isPreviewVisible ? "Hide preview" : "Preview"}</span>
            </Button>

            <ToggleAI
              isEnabled={aiSuggestions.isEnabled}
              onToggle={aiSuggestions.toggleEnabled}
              suggestionLoading={aiSuggestions.isLoading}
              activeFile={
                activeFile
                  ? { fileName: activeFile.id, content: activeFile.content }
                  : null
              }
            />

            {unsavedCount > 1 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleSaveAll}
                    className="h-9 px-3 text-xs sm:text-sm"
                  >
                    <Save className="h-4 w-4" />
                    <span className="hidden sm:inline">Save all</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Save all unsaved files</TooltipContent>
              </Tooltip>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleSave()}
                  disabled={!activeFile || !activeFile.hasUnsavedChanges}
                  className="h-9 px-3.5 text-xs sm:text-sm"
                >
                  <Save className="h-4 w-4" />
                  <span className="hidden sm:inline">Save</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Save active file (Ctrl+S)</TooltipContent>
            </Tooltip>

            {openFiles.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Workspace actions"
                    className="h-9 w-9"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={closeAllFiles}>
                    Close All Files
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </header>

        {/* Mobile pane switcher */}
        <div
          className="grid grid-cols-3 gap-1 border-b border-[var(--line)] bg-[var(--panel)] p-1.5 lg:hidden"
          aria-label="Workspace views"
        >
          {(["Code", "Preview", "Terminal"] as const).map((item) => (
            <Button
              key={item}
              type="button"
              size="sm"
              variant="ghost"
              aria-pressed={mobilePane === item}
              onClick={() => setMobilePane(item)}
              className={cn(
                "h-8 text-xs",
                mobilePane === item &&
                  "bg-[var(--raised)] text-[var(--ink)]"
              )}
            >
              {item}
            </Button>
          ))}
        </div>

        {/* Main framed IDE container */}
        <div className="flex-1 min-h-0 p-2 sm:p-3">
          <div className="flex h-full min-h-0 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--panel)]">
            {/* Desktop File Explorer */}
            {isExplorerOpen && (
              <div className="hidden lg:block w-56 shrink-0 h-full min-h-0">
                <TemplateFileTree
                  data={templateData}
                  onFileSelect={handleFileSelect}
                  selectedFile={activeFile}
                  title="Explorer"
                  onAddFile={wrappedHandleAddFile}
                  onAddFolder={wrappedHandleAddFolder}
                  onDeleteFile={wrappedHandleDeleteFile}
                  onDeleteFolder={wrappedHandleDeleteFolder}
                  onRenameFile={wrappedHandleRenameFile}
                  onRenameFolder={wrappedHandleRenameFolder}
                />
              </div>
            )}

            {/* Mobile File Explorer drawer */}
            {mobileExplorerOpen && mobilePane === "Code" && (
              <div className="lg:hidden w-56 shrink-0 h-full min-h-0 border-r border-[var(--line)]">
                <TemplateFileTree
                  data={templateData}
                  onFileSelect={handleFileSelect}
                  selectedFile={activeFile}
                  title="Explorer"
                  onAddFile={wrappedHandleAddFile}
                  onAddFolder={wrappedHandleAddFolder}
                  onDeleteFile={wrappedHandleDeleteFile}
                  onDeleteFolder={wrappedHandleDeleteFolder}
                  onRenameFile={wrappedHandleRenameFile}
                  onRenameFolder={wrappedHandleRenameFolder}
                />
              </div>
            )}

            {/* Code + Preview/Terminal Split */}
            <div className="flex-1 min-w-0 h-full">
              <ResizablePanelGroup direction="horizontal" className="h-full">
                <ResizablePanel
                  defaultSize={isPreviewVisible ? 52 : 100}
                  minSize={25}
                  className={cn(
                    mobilePane === "Code" ? "block" : "hidden lg:block"
                  )}
                >
                  <div className="flex h-full flex-col min-w-0">
                    {/* Editor tab strip */}
                    <div className="flex h-10 shrink-0 items-center border-b border-[var(--line)] bg-[var(--panel)]">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Toggle explorer"
                        aria-expanded={mobileExplorerOpen}
                        onClick={() => setMobileExplorerOpen((prev) => !prev)}
                        className="lg:hidden h-10 w-10 rounded-none border-r border-[var(--line)] shrink-0"
                      >
                        <PanelLeft className="h-4 w-4" />
                      </Button>

                      <div className="flex flex-1 min-w-0 overflow-x-auto h-full">
                        {openFiles.map((file) => {
                          const isActive = file.id === activeFileId;
                          return (
                            <div
                              key={file.id}
                              role="tab"
                              aria-selected={isActive}
                              onClick={() => setActiveFileId(file.id)}
                              className={cn(
                                "group flex h-full shrink-0 cursor-pointer items-center gap-2 border-r border-[var(--line)] px-3 font-mono text-xs transition-colors",
                                isActive
                                  ? "bg-[var(--raised)] text-[var(--ink)]"
                                  : "text-[var(--muted-ink)] hover:bg-[var(--raised)]/50 hover:text-[var(--ink)]"
                              )}
                            >
                              <Code2 className="h-3.5 w-3.5 shrink-0 opacity-75" />
                              <span>
                                {file.filename}
                                {file.fileExtension
                                  ? `.${file.fileExtension}`
                                  : ""}
                              </span>
                              {file.hasUnsavedChanges && (
                                <span
                                  className="size-1.5 rounded-full bg-[var(--brand)]"
                                  title="Unsaved changes"
                                />
                              )}
                              <button
                                type="button"
                                aria-label={`Close ${file.filename}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  closeFile(file.id);
                                }}
                                className="ml-1 rounded p-0.5 text-[var(--muted-ink)] opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[var(--panel)] hover:text-[var(--ink)] transition-opacity"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {openFiles.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={closeAllFiles}
                          className="hidden sm:inline-flex h-7 mr-2 px-2 text-xs shrink-0"
                        >
                          Close all
                        </Button>
                      )}
                    </div>

                    {/* Monaco Editor or empty file state */}
                    <div className="flex-1 min-h-0">
                      {openFiles.length > 0 ? (
                        <PlaygroundEditor
                          activeFile={activeFile}
                          content={activeFile?.content || ""}
                          onContentChange={(value) =>
                            activeFileId &&
                            updateFileContent(activeFileId, value)
                          }
                          suggestion={aiSuggestions.suggestion}
                          suggestionLoading={aiSuggestions.isLoading}
                          suggestionPosition={aiSuggestions.position}
                          suggestionError={aiSuggestions.error}
                          onDismissSuggestionError={aiSuggestions.clearError}
                          onAcceptSuggestion={(editor, monaco) =>
                            aiSuggestions.acceptSuggestion(editor, monaco)
                          }
                          onRejectSuggestion={(editor) =>
                            aiSuggestions.rejectSuggestion(editor)
                          }
                          onTriggerSuggestion={(type, editor) =>
                            aiSuggestions.fetchSuggestion(
                              type,
                              editor,
                              activeFile?.id
                            )
                          }
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-3 bg-[var(--base)] p-6 text-center text-[var(--muted-ink)]">
                          <span className="grid size-12 place-items-center rounded-xl border border-[var(--line)] bg-[var(--panel)]">
                            <FileText className="h-5 w-5" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[var(--ink)]">
                              No files open
                            </p>
                            <p className="mt-1 text-xs text-[var(--muted-ink)]">
                              Select a file from the explorer to start editing.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </ResizablePanel>

                {isPreviewVisible && (
                  <>
                    <ResizableHandle className="hidden lg:flex" />
                    <ResizablePanel
                      defaultSize={48}
                      minSize={25}
                      className={cn(
                        mobilePane !== "Code" ? "block" : "hidden lg:block"
                      )}
                    >
                      <WebContainerPreview
                        key={id}
                        ref={previewRef}
                        templateData={templateData}
                        instance={instance}
                        writeFileSync={writeFileSync}
                        isLoading={containerLoading}
                        error={containerError}
                        serverUrl={serverUrl!}
                        forceResetup={false}
                        mobilePane={mobilePane}
                      />
                    </ResizablePanel>
                  </>
                )}
              </ResizablePanelGroup>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog
        open={leaveDialogOpen}
        onOpenChange={(open) => {
          if (!open) cancelLeave();
        }}
      >
        <AlertDialogContent className="rounded-2xl border-[var(--line)] bg-[var(--panel)] text-[var(--ink)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Leave with unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription className="text-[var(--muted-ink)]">
              You have {unsavedCount} unsaved file{unsavedCount === 1 ? "" : "s"}
              . If you leave now, your unsaved changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={cancelLeave}
              className="border-[var(--line)] bg-[var(--panel)] text-[var(--ink)] hover:bg-[var(--raised)]"
            >
              Stay
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmLeave}
              className="bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]"
            >
              Leave without saving
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  );
};

export default MainPlaygroundPage;
