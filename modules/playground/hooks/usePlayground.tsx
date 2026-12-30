import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";

import type { TemplateFolder } from "../lib/path-to-json";
import { getPlaygroundById, SaveUpdatedCode } from "../actions";

interface PlaygroundData {
  id: string;
  title?: string;
  [key: string]: unknown;
}

interface UsePlaygroundReturn {
  playgroundData: PlaygroundData | null;
  templateData: TemplateFolder | null;
  loadedPlaygroundId: string | null;
  isLoading: boolean;
  error: string | null;
  loadPlayground: () => Promise<void>;
  saveTemplateData: (
    data: TemplateFolder,
    expectedPlaygroundId?: string
  ) => Promise<void>;
}

export const usePlayground = (id: string): UsePlaygroundReturn => {
  const [playgroundData, setPlaygroundData] = useState<PlaygroundData | null>(
    null
  );
  const [templateData, setTemplateData] = useState<TemplateFolder | null>(null);
  const [loadedPlaygroundId, setLoadedPlaygroundId] = useState<string | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeIdRef = useRef<string>(id);
  const loadRequestRef = useRef(0);

  const loadPlayground = useCallback(async () => {
    if (!id) return;

    const requestedId = id;
    const requestId = ++loadRequestRef.current;
    const isStale = () =>
      activeIdRef.current !== requestedId ||
      loadRequestRef.current !== requestId;

    try {
      setIsLoading(true);
      setError(null);
      setPlaygroundData(null);
      setTemplateData(null);
      setLoadedPlaygroundId(null);

      const data = await getPlaygroundById(requestedId);
      if (isStale()) return;

      setPlaygroundData((data as PlaygroundData | null) ?? null);
      const rawContent = data?.templateFiles?.[0]?.content;

      if (typeof rawContent === "string") {
        const parsedContent = JSON.parse(rawContent) as TemplateFolder;
        setTemplateData(parsedContent);
        setLoadedPlaygroundId(requestedId);
        toast.success("playground loaded successfully");
        return;
      }

      // load template from api if not in saved content
      const res = await fetch(`/api/template/${requestedId}`);
      if (isStale()) return;

      if (!res.ok) throw new Error(`Failed to load template: ${res.status}`);

      const templateRes = await res.json();
      if (isStale()) return;

      if (templateRes.templateJson && Array.isArray(templateRes.templateJson)) {
        setTemplateData({
          folderName: "Root",
          items: templateRes.templateJson,
        });
      } else {
        setTemplateData(
          templateRes.templateJson || {
            folderName: "Root",
            items: [],
          }
        );
      }
      setLoadedPlaygroundId(requestedId);
      toast.success("Template loaded successfully");
    } catch (error) {
      if (isStale()) return;
      console.error("Error loading playground:", error);
      setError("Failed to load playground data");
      toast.error("Failed to load playground data");
    } finally {
      if (!isStale()) {
        setIsLoading(false);
      }
    }
  }, [id]);

  const saveTemplateData = useCallback(
    async (data: TemplateFolder, expectedPlaygroundId?: string) => {
      const targetId = id;
      if (!targetId || activeIdRef.current !== targetId) {
        return;
      }
      if (expectedPlaygroundId && expectedPlaygroundId !== targetId) {
        return;
      }
      try {
        await SaveUpdatedCode(targetId, data);
        if (activeIdRef.current !== targetId) return;
        setTemplateData(data);
        toast.success("Changes saved successfully");
      } catch (error) {
        if (activeIdRef.current !== targetId) return;
        console.error("Error saving template data:", error);
        toast.error("Failed to save changes");
        throw error;
      }
    },
    [id]
  );

  useEffect(() => {
    activeIdRef.current = id;
    loadPlayground();
    return () => {
      loadRequestRef.current += 1;
      activeIdRef.current = "";
    };
  }, [id, loadPlayground]);

  return {
    playgroundData,
    templateData,
    loadedPlaygroundId,
    isLoading,
    error,
    loadPlayground,
    saveTemplateData,
  };
};
