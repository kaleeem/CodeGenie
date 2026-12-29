import { useState, useCallback, useRef } from "react";
import { toast } from "sonner";

interface AISuggestionsState {
  suggestion: string | null;
  isLoading: boolean;
  position: { line: number; column: number } | null;
  decoration: string[];
  isEnabled: boolean;
  error: string | null;
}

interface UseAISuggestionsReturn extends AISuggestionsState {
  toggleEnabled: () => void;
  fetchSuggestion: (
    type: string,
    editor: any,
    fileName?: string
  ) => Promise<void>;
  acceptSuggestion: (editor: any, monaco: any) => void;
  rejectSuggestion: (editor: any) => void;
  clearSuggestion: (editor: any) => void;
  clearError: () => void;
}

export const useAISuggestions = (): UseAISuggestionsReturn => {
  const [state, setState] = useState<AISuggestionsState>({
    suggestion: null,
    isLoading: false,
    position: null,
    decoration: [],
    isEnabled: true,
    error: null,
  });

  const isEnabledRef = useRef(true);
  isEnabledRef.current = state.isEnabled;

  const toggleEnabled = useCallback(() => {
    setState((prev) => {
      const nextEnabled = !prev.isEnabled;
      isEnabledRef.current = nextEnabled;
      return {
        ...prev,
        isEnabled: nextEnabled,
        error: null,
        suggestion: nextEnabled ? prev.suggestion : null,
        position: nextEnabled ? prev.position : null,
      };
    });
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const fetchSuggestion = useCallback(
    async (type: string, editor: any, fileName?: string) => {
      if (!isEnabledRef.current) {
        toast.info("AI completion is disabled. Enable AI from the toolbar.");
        return;
      }

      if (!editor) return;

      const model = editor.getModel();
      const cursorPosition = editor.getPosition();

      if (!model || !cursorPosition) return;

      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));

      try {
        const payload = {
          fileContent: model.getValue(),
          cursorLine: cursorPosition.lineNumber - 1,
          cursorColumn: cursorPosition.column - 1,
          suggestionType: type,
          fileName,
        };

        const response = await fetch("/api/code-completion", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = (await response.json().catch(() => ({}))) as {
          suggestion?: string;
          error?: string;
        };

        if (!response.ok) {
          const message =
            data.error || `AI completion failed (HTTP ${response.status}).`;
          toast.error(message);
          setState((prev) => ({
            ...prev,
            suggestion: null,
            position: null,
            isLoading: false,
            error: message,
          }));
          return;
        }

        if (data.suggestion && data.suggestion.trim()) {
          const suggestionText = data.suggestion
            .trim()
            .replace(/^\d+:\s*/gm, "");
          setState((prev) => ({
            ...prev,
            suggestion: suggestionText,
            position: {
              line: cursorPosition.lineNumber,
              column: cursorPosition.column,
            },
            isLoading: false,
            error: null,
          }));
        } else {
          setState((prev) => ({
            ...prev,
            suggestion: null,
            position: null,
            isLoading: false,
          }));
        }
      } catch (error) {
        console.error("Error fetching code suggestion:", error);
        const message = "Unable to reach the code completion service.";
        toast.error(message);
        setState((prev) => ({
          ...prev,
          suggestion: null,
          position: null,
          isLoading: false,
          error: message,
        }));
      }
    },
    []
  );

  const acceptSuggestion = useCallback((editor: any, _monaco: any) => {
    setState((currentState) => {
      if (editor && currentState.decoration.length > 0) {
        editor.deltaDecorations(currentState.decoration, []);
      }

      return {
        ...currentState,
        suggestion: null,
        position: null,
        decoration: [],
        error: null,
      };
    });
  }, []);

  const rejectSuggestion = useCallback((editor: any) => {
    setState((currentState) => {
      if (editor && currentState.decoration.length > 0) {
        editor.deltaDecorations(currentState.decoration, []);
      }

      return {
        ...currentState,
        suggestion: null,
        position: null,
        decoration: [],
      };
    });
  }, []);

  const clearSuggestion = useCallback((editor: any) => {
    setState((currentState) => {
      if (editor && currentState.decoration.length > 0) {
        editor.deltaDecorations(currentState.decoration, []);
      }
      return {
        ...currentState,
        suggestion: null,
        position: null,
        decoration: [],
      };
    });
  }, []);

  return {
    ...state,
    toggleEnabled,
    fetchSuggestion,
    acceptSuggestion,
    rejectSuggestion,
    clearSuggestion,
    clearError,
  };
};
