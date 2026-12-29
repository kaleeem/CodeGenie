import type { Monaco } from "@monaco-editor/react";

export const getEditorLanguage = (fileExtension: string): string => {
  const extension = fileExtension.toLowerCase();
  const languageMap: Record<string, string> = {
    // JavaScript/TypeScript
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    mjs: "javascript",
    cjs: "javascript",
    
    // Web languages
    json: "json",
    html: "html",
    htm: "html",
    css: "css",
    scss: "scss",
    sass: "scss",
    less: "less",
    
    // Markup/Documentation
    md: "markdown",
    markdown: "markdown",
    xml: "xml",
    yaml: "yaml",
    yml: "yaml",
    
    // Programming languages
    py: "python",
    python: "python",
    java: "java",
    c: "c",
    cpp: "cpp",
    cs: "csharp",
    php: "php",
    rb: "ruby",
    go: "go",
    rs: "rust",
    sh: "shell",
    bash: "shell",
    sql: "sql",
    
    // Config files
    toml: "ini",
    ini: "ini",
    conf: "ini",
    dockerfile: "dockerfile",
  };
  
  return languageMap[extension] || "plaintext";
};

export const configureMonaco = (monaco: Monaco, theme: "dark" | "light" = "dark") => {
  // Visual reference plum-obsidian dark theme
  monaco.editor.defineTheme("modern-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "877E94", fontStyle: "italic" },
      { token: "comment.line", foreground: "877E94", fontStyle: "italic" },
      { token: "comment.block", foreground: "877E94", fontStyle: "italic" },
      { token: "keyword", foreground: "C2A8E1", fontStyle: "bold" },
      { token: "keyword.control", foreground: "C2A8E1", fontStyle: "bold" },
      { token: "keyword.operator", foreground: "D1C9DA" },
      { token: "string", foreground: "D7C59B" },
      { token: "string.quoted", foreground: "D7C59B" },
      { token: "string.template", foreground: "D7C59B" },
      { token: "number", foreground: "D7C59B" },
      { token: "entity.name.function", foreground: "F3EFF5" },
      { token: "support.function", foreground: "F3EFF5" },
      { token: "variable", foreground: "D1C9DA" },
      { token: "entity.name.type", foreground: "9BC5B6" },
      { token: "support.type", foreground: "9BC5B6" },
      { token: "storage.type", foreground: "C2A8E1" },
      { token: "entity.name.class", foreground: "9BC5B6" },
      { token: "constant", foreground: "D7C59B" },
      { token: "tag", foreground: "9BC5B6" },
      { token: "attribute.name", foreground: "C2A8E1" },
      { token: "attribute.value", foreground: "D7C59B" },
      { token: "string.key", foreground: "C2A8E1" },
      { token: "string.value", foreground: "D7C59B" },
      { token: "invalid", foreground: "CB3B45", fontStyle: "underline" },
    ],
    colors: {
      "editor.background": "#121116",
      "editor.foreground": "#F7F4F8",
      "editorLineNumber.foreground": "#787183",
      "editorLineNumber.activeForeground": "#F7F4F8",
      "editorCursor.foreground": "#F7F4F8",
      "editor.selectionBackground": "#292334",
      "editor.selectionHighlightBackground": "#4A415955",
      "editor.inactiveSelectionBackground": "#25232D",
      "editor.lineHighlightBackground": "#19181F",
      "editor.lineHighlightBorder": "#25232D",
      "editorGutter.background": "#121116",
      "editorGutter.modifiedBackground": "#D7C59B88",
      "editorGutter.addedBackground": "#88C4AD88",
      "editorGutter.deletedBackground": "#CB3B4588",
      "scrollbarSlider.background": "#4A415966",
      "scrollbarSlider.hoverBackground": "#4A415999",
      "scrollbarSlider.activeBackground": "#787183BB",
      "minimap.background": "#121116",
      "minimap.selectionHighlight": "#292334",
      "editorIndentGuide.background": "#25232D",
      "editorIndentGuide.activeBackground": "#34313D",
      "editorRuler.foreground": "#25232D",
      "editorError.foreground": "#CB3B45",
      "editorWarning.foreground": "#D7C59B",
      "editorInfo.foreground": "#9BC5B6",
      "editorSuggestWidget.background": "#19181F",
      "editorSuggestWidget.border": "#34313D",
      "editorSuggestWidget.foreground": "#F7F4F8",
      "editorSuggestWidget.selectedBackground": "#25232D",
      "editorHoverWidget.background": "#19181F",
      "editorHoverWidget.border": "#34313D",
    },
  });

  // Visual reference plum-tinted light theme
  monaco.editor.defineTheme("modern-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "comment", foreground: "7E738B", fontStyle: "italic" },
      { token: "keyword", foreground: "7B4FA3", fontStyle: "bold" },
      { token: "string", foreground: "8A6218" },
      { token: "entity.name.type", foreground: "2B6E57" },
      { token: "tag", foreground: "2B6E57" },
      { token: "invalid", foreground: "CB3B45", fontStyle: "underline" },
    ],
    colors: {
      "editor.background": "#F7F5F9",
      "editor.foreground": "#211B29",
      "editorLineNumber.foreground": "#8B8196",
      "editorLineNumber.activeForeground": "#211B29",
      "editorCursor.foreground": "#211B29",
      "editor.selectionBackground": "#E7DFEE",
      "editor.lineHighlightBackground": "#EFEBF3",
      "editorGutter.background": "#F7F5F9",
      "minimap.background": "#F7F5F9",
      "editorIndentGuide.background": "#E7DFEE",
      "editorIndentGuide.activeBackground": "#D8D1DF",
      "editorRuler.foreground": "#E7DFEE",
      "editorSuggestWidget.background": "#FFFFFF",
      "editorSuggestWidget.border": "#D8D1DF",
      "editorSuggestWidget.foreground": "#211B29",
      "editorSuggestWidget.selectedBackground": "#EFEBF3",
      "editorHoverWidget.background": "#FFFFFF",
      "editorHoverWidget.border": "#D8D1DF",
    },
  });

  // Set the active theme
  monaco.editor.setTheme(theme === "light" ? "modern-light" : "modern-dark");
  
  // Keep syntax validation enabled while disabling cross-file semantic errors
  // since project node_modules types are installed inside WebContainers, not Monaco.
  monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: true,
    noSyntaxValidation: false,
  });

  monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: true,
    noSyntaxValidation: false,
  });

  // Set compiler options for better IntelliSense
  monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.Latest,
    allowNonTsExtensions: true,
    moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
    module: monaco.languages.typescript.ModuleKind.CommonJS,
    noEmit: true,
    esModuleInterop: true,
    jsx: monaco.languages.typescript.JsxEmit.React,
    reactNamespace: "React",
    allowJs: true,
    typeRoots: ["node_modules/@types"],
  });

  monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.Latest,
    allowNonTsExtensions: true,
    moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
    module: monaco.languages.typescript.ModuleKind.CommonJS,
    noEmit: true,
    esModuleInterop: true,
    allowSyntheticDefaultImports: true,
    jsx: monaco.languages.typescript.JsxEmit.React,
    reactNamespace: "React",
    allowJs: true,
    typeRoots: ["node_modules/@types"],
  });
};

export const defaultEditorOptions = {
  // Font settings
  fontSize: 13.5,
  fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
  fontLigatures: false,
  fontWeight: "400",
  
  // Layout
  minimap: { 
    enabled: true,
    size: "proportional",
    showSlider: "mouseover"
  },
  scrollBeyondLastLine: false,
  automaticLayout: true,
  padding: { top: 16, bottom: 16 },
  
  // Line settings
  lineNumbers: "on",
  lineHeight: 20,
  renderLineHighlight: "all",
  renderWhitespace: "selection",
  
  // Indentation
  tabSize: 2,
  insertSpaces: true,
  detectIndentation: true,
  
  // Word wrapping
  wordWrap: "on",
  wordWrapColumn: 120,
  wrappingIndent: "indent",
  
  // Code folding
  folding: true,
  foldingHighlight: true,
  foldingStrategy: "indentation",
  showFoldingControls: "mouseover",
  
  // Scrolling
  smoothScrolling: true,
  mouseWheelZoom: true,
  fastScrollSensitivity: 5,
  
  // Selection
  multiCursorModifier: "ctrlCmd",
  selectionHighlight: true,
  occurrencesHighlight: true,
  
  // Suggestions
  suggestOnTriggerCharacters: true,
  acceptSuggestionOnEnter: "on",
  tabCompletion: "on",
  wordBasedSuggestions: true,
  quickSuggestions: {
    other: true,
    comments: false,
    strings: false
  },
  
  // Formatting
  formatOnPaste: true,
  formatOnType: true,
  
  // Bracket matching
  matchBrackets: "always",
  bracketPairColorization: {
    enabled: true
  },
  
  // Guides
  renderIndentGuides: true,
  highlightActiveIndentGuide: true,
  rulers: [80, 120],
  
  // Performance
  disableLayerHinting: false,
  disableMonospaceOptimizations: false,
  
  // Accessibility
  accessibilitySupport: "auto",
  
  // Cursor
  cursorBlinking: "smooth",
  cursorSmoothCaretAnimation: true,
  cursorStyle: "line",
  cursorWidth: 2,
  
  // Find
  find: {
    addExtraSpaceOnTop: false,
    autoFindInSelection: "never",
    seedSearchStringFromSelection: "always"
  },
  
  // Hover
  hover: {
    enabled: true,
    delay: 300,
    sticky: true
  },
  
  // Semantic highlighting
  "semanticHighlighting.enabled": true,
  
  // Sticky scroll
  stickyScroll: {
    enabled: true
  }
};