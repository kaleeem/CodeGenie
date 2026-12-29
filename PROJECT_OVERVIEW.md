# CodeGenie (VibeCode Editor) — Complete Project Overview & Redesign Brief

> **Evidence Key (used throughout this document):**
> - **[Run]** — Directly observed by executing commands (`npm install`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx prisma db push`, `npm run dev`, HTTP `POST /api/chat`, `Invoke-RestMethod` to Ollama) or in live `npm run dev` server logs.
> - **[Screenshot]** — Directly seen in the 4 desktop dark-mode browser screenshots provided by the user (`/`, `/dashboard`, `/playground/[id]` with React template, `/auth/sign-in`).
> - **[Code]** — Observed by reading source files in the repository; not visually verified or executed at runtime unless paired with `[Run]` or `[Screenshot]`.
>
> *No secrets, `.env` values, connection strings, or private tokens are included in this document.*

---

## 1. Purpose

### What the Product Does
**CodeGenie** (branded across the UI and package as **VibeCode Editor** / `chai-vibe-editor`) is a browser-based full-stack AI code editor and cloud sandbox IDE. Signed-in users create workspaces ("playgrounds") from starter templates, manage files and folders in an explorer tree, edit code in Monaco Editor, boot and run full Node.js/frontend dev servers directly inside the browser via **WebContainers**, interact with an embedded **xterm.js** terminal, and request inline code completions or chat assistance backed by a local **Ollama** LLM. `[Code, Run, Screenshot]`

### Target Audience
- Web developers, learners, and "vibe coders" who want instant browser-based React, Next.js, Vue, Angular, Express, or Hono sandboxes without local Node toolchain setup, paired with local/offline AI assistance. `[Code]`

### What the `README.md` Promises vs. Reality
`README.md` promises the following features `[Code]`:
1. **OAuth Login with NextAuth (Google & GitHub)** — GitHub OAuth sign-in is **Working** `[Run, Screenshot]`; Google OAuth is wired in code `[Code]` and rendered on `/auth/sign-in` `[Screenshot]` but **Untested** live.
2. **Modern UI (TailwindCSS & ShadCN UI)** — Implemented across pages `[Code, Screenshot]`, though several layout, contrast, clipping, and unfinished-link issues exist `[Screenshot, Code]`.
3. **Dark/Light Mode Toggle** — Implemented via `next-themes` (`ThemeProvider` + `ThemeToggle`) `[Code]`. Dark mode was seen on `/` `[Screenshot]`; light mode and theme switching on `/dashboard` and `/playground/[id]` (which have no `ThemeToggle` rendered!) are **Not working / Missing toggle** `[Code, Screenshot]`.
4. **6 Project Templates (React, Next.js, Express, Hono, Vue, Angular)** — All 6 exist on disk under `vibecode-starters/` `[Code]`. Only **React** (`react-ts`) was run and verified in a screenshot `[Run, Screenshot]`; the other 5 are **Untested** at runtime `[Code]`.
5. **Custom File Explorer (Create, Rename, Delete)** — Implemented in `TemplateFileTree` + `useFileExplorer` `[Code]`, file opening verified `[Screenshot]`, mutations **Untested** at runtime.
6. **Enhanced Monaco Editor + AI Suggestions (`Ctrl + Space` or double `Enter`, accept with `Tab`)** — Monaco renders and edits `[Screenshot]`. However, `double Enter` does **not** exist in code; instead suggestions auto-trigger on **every cursor move** (300ms debounce) and on punctuation (`\n`, `{`, `.`, `=`, `(`, `,`, `:`, `;`) `[Code]`. Suggestions failed at runtime because Ollama (`localhost:11434`) is not running `[Run]`.
7. **WebContainers Integration + xterm.js Terminal** — **Working** for the React starter: `npm install` + `npm run start` booted `react-scripts` inside the browser, rendered `"Hello StackBlitz!"` in the preview iframe, and showed live connected output in `WebContainer Terminal` `[Screenshot]`.
8. **AI Chat Assistant ("Share files with the AI and get help, refactors, or explanations")** — **Partly working / Incomplete**: the slide-over chat drawer exists in code `[Code]`, but it accepts **no** file/editor props (cannot share open files), its model picker (`gpt-6`, `codellama`, `llama2`), streaming toggle, and auto-save toggle are ignored by `/api/chat`, and `/api/chat` hardcodes `http://localhost:11434/api/generate` with `codellama:latest` `[Code]`.
9. **Command Palette (`/`)** — Listed in `README.md` as `"Open Command Palette (if implemented)"`; **not implemented** anywhere `[Code]`.

---

## 2. Architecture

### Tech Stack (Exact Versions from `package.json`) `[Code, Run]`
| Layer | Package / Tool | Version | Notes |
|---|---|---|---|
| Framework | `next` | `^15.5.29` (installed `15.5.29`) | App Router, Turbopack in dev (`next dev --turbopack`) |
| UI Runtime | `react`, `react-dom` | `19.1.0` | React 19 |
| Language | `typescript` | `^5` (`5.8.3` installed) | `strict: true` in `tsconfig.json` |
| Styling | `tailwindcss`, `@tailwindcss/postcss`, `tw-animate-css` | `^4` (`4.1.11`), `^1.3.6` | Tailwind v4 `@theme inline` + OKLCH tokens |
| UI Primitives | ShadCN UI + `@radix-ui/*`, `lucide-react` | `lucide-react ^0.534.0` | 30+ Radix primitives |
| Auth | `next-auth`, `@auth/prisma-adapter` | `^5.0.0-beta.32`, `^2.11.3` | JWT session strategy + Prisma MongoDB adapter |
| Database / ORM | `prisma`, `@prisma/client` | `^6.19.2` (pinned/aligned) | MongoDB provider |
| Code Editor | `@monaco-editor/react`, `monaco-editor` | `^4.7.0`, `^0.52.2` | Note: `monacopilot ^1.2.7` is installed in `package.json` but unused `[Code]` |
| Browser Sandbox | `@webcontainer/api` | `^1.6.1` | Requires COOP/COEP headers (`next.config.ts`) |
| Terminal | `xterm` (`5.3.0`), `xterm-addon-*`, `@xterm/xterm` | `^5.5.0` + deprecated unscoped `xterm` | `terminal.tsx` imports deprecated `xterm` / `xterm-addon-*` `[Code]` |
| State | `zustand` | `^5.0.7` | Used for `useFileExplorer` store |
| Markdown / Math | `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex` | `^10.1.0` | Used in AI chat message rendering |
| Layout / Notifications | `react-resizable-panels`, `sonner`, `next-themes`, `date-fns` | `^3.0.4`, `^2.0.6`, `^0.4.6`, `^4.1.0` | Split panes, toast notifications, dark/light theme |

### Folder Structure `[Code]`
```text
d:\DOCUMENTS\codegenie-restored\
├── app/
│   ├── layout.tsx                      # Root layout: Geist fonts, SessionProvider, ThemeProvider, Toaster
│   ├── globals.css                     # Tailwind v4 imports & OKLCH CSS variables
│   ├── (root)/
│   │   ├── layout.tsx                  # Header + grid background + Footer
│   │   └── page.tsx                    # Landing hero page ("/")
│   ├── (auth)/auth/
│   │   ├── layout.tsx                  # Centered dark bg-zinc-900 auth shell
│   │   └── sign-in/page.tsx            # Sign-in page ("/auth/sign-in")
│   ├── dashboard/
│   │   ├── layout.tsx                  # Server layout: loads playgrounds -> DashboardSidebar
│   │   └── page.tsx                    # Dashboard page ("/dashboard")
│   ├── playground/[id]/
│   │   ├── layout.tsx                  # SidebarProvider wrapper
│   │   └── page.tsx                    # Full IDE workspace ("/playground/[id]")
│   └── api/
│       ├── auth/[...nextauth]/route.ts # NextAuth GET/POST handler
│       ├── chat/route.ts               # POST AI chat -> Ollama
│       ├── code-completion/route.ts    # POST inline completion -> Ollama
│       └── template/[id]/route.ts      # GET starter template JSON from disk
├── components/
│   ├── providers/theme-providers.tsx   # next-themes wrapper
│   └── ui/                             # ShadCN UI primitives + theme-toggle.tsx
├── hooks/use-mobile.ts                 # Breakpoint < 768px helper
├── lib/
│   ├── db.ts                           # PrismaClient singleton
│   ├── template.ts                     # Enum -> vibecode-starters folder map
│   └── utils.ts                        # cn() classnames helper
├── modules/
│   ├── auth/                           # Server actions, types, SignInFormClient, UserButton, LogoutButton
│   ├── home/                           # Header, Footer
│   ├── dashboard/                      # CRUD server actions, AddNew, AddRepo, ProjectTable, TemplateSelectionModal, Sidebar, EmptyState, MarkedToggle
│   ├── playground/                     # Actions, Explorer, Editor, ToggleAI, Loader, Dialogs, Hooks (usePlayground, useFileExplorer, useAISuggestion), Libs
│   ├── webcontainers/                  # WebContainerPreview, TerminalComponent, useWebContainer, transformer
│   └── ai-chat/                        # AIChatSidePanel
├── prisma/schema.prisma                # MongoDB models
├── public/                             # SVGs (logo, hero, login, add-new, empty-state, github, template icons)
├── vibecode-starters/                  # 6 starter codebases (angular, express-simple, hono-nodejs-starter, nextjs-new, react-ts, vue)
├── auth.ts / auth.config.ts            # NextAuth v5 config & callbacks
├── middleware.ts / routes.ts           # Route protection middleware
└── next.config.ts                      # COOP/COEP headers + image remotePatterns + outputFileTracingIncludes
```

### Database Models (`prisma/schema.prisma`, MongoDB) `[Code, Run]`
Pushed to MongoDB Atlas database `codegenie` (`npx prisma db push` succeeded `[Run]`):
- **`User`**: `id` (cuid `_id`), `name?`, `email` (unique), `image?`, `role` (`ADMIN` | `USER` | `PREMIUM_USER`, default `USER`), relations `myPlaground` (`Playground[]`), `staredPlayground` (`StarMark[]`), `chatMessages` (`ChatMessage[]`), `createdAt`, `updatedAt`.
- **`Account`**: `id`, `userId` (`user_id`), `type`, `provider`, `providerAccountId`, OAuth token fields (`refresh_token`, `access_token`, `expires_at`, `token_type`, `scope`, `id_token`, `session_state`). Unique `[provider, providerAccountId]`.
- **`Playground`**: `id`, `title`, `description?`, `template` (`Templates` enum: `REACT` | `NEXTJS` | `EXPRESS` | `VUE` | `HONO` | `ANGULAR`, default `REACT`), `userId`, `Starmark[]`, `templateFiles[]`, `createdAt`, `updatedAt`.
- **`StarMark`**: `id`, `userId`, `playgroundId`, `isMarked` (`Boolean`), `createdAt`. Unique `[userId, playgroundId]`.
- **`TemplateFile`**: `id`, `content` (`Json` — stored via `JSON.stringify(TemplateFolder)`), `playgroundId` (unique, 1-to-1 with `Playground`), `createdAt`, `updatedAt`.
- **`ChatMessage`**: `id`, `userId`, `role` (`"user"` or `"assitant"`), `content`, `createdAt`. *(Note: model exists in DB schema, but `/api/chat` never reads or writes `ChatMessage` `[Code]`.)*

### Authentication & Middleware (`auth.ts`, `auth.config.ts`, `middleware.ts`, `routes.ts`) `[Code, Run]`
- **Providers**: GitHub & Google OAuth (`auth.config.ts`).
- **Session**: `PrismaAdapter(db)` + `session: { strategy: "jwt" }`.
- **Callbacks (`auth.ts`)**:
  - `signIn`: looks up user by `email`; creates `User` + nested `Account` if missing, or links a new `Account` if missing.
  - `jwt`: queries `getUserById(token.sub)` and `getAccountByUserId` on every JWT evaluation, copying `name`, `email`, `role` onto the token.
  - `session`: copies `token.sub` -> `session.user.id` and `token.role` -> `session.user.role`.
- **Middleware (`middleware.ts` + `routes.ts`)**:
  - `publicRoutes = []` (even `/` requires login!), `authRoutes = ["/auth/sign-in"]`, `apiAuthPrefix = "/api/auth"`.
  - Unauthenticated requests to `/api/*` (except `/api/auth/*`) return **`401` JSON** (`{"error":"Unauthorized"}`) `[Run, Code]`.
  - Unauthenticated page requests redirect (`307`) to `/auth/sign-in` `[Code]`.
  - Authenticated requests to `/auth/sign-in` redirect to `DEFAULT_LOGIN_REDIRECT` (`"/"`) `[Code]`.
- **Server Actions (`modules/auth/actions/index.ts`, `modules/dashboard/actions/index.ts`, `modules/playground/actions/index.ts`)**:
  - `currentUser()`, `getUserById`, `getAccountByUserId`
  - Dashboard: `getAllPlaygroundForUser`, `createPlayground`, `deleteProjectById`, `editProjectById`, `duplicateProjectById`, `toggleStarMarked` (all verify `currentUser()` and `userId` ownership `[Code]`).
  - Playground: `getPlaygroundById`, `SaveUpdatedCode` (both verify `currentUser()` and `userId` ownership `[Code]`).

### API Routes `[Code, Run]`
| Endpoint | Auth & Checks | Purpose & Behavior |
|---|---|---|
| `GET/POST /api/auth/[...nextauth]` | Public (`/api/auth`) | NextAuth OAuth & session endpoints `[Run]` |
| `GET /api/template/[id]` | `401` if unauth, `403` if not owner, `404` if missing `[Code]` | Scans `vibecode-starters/<template>` via `scanTemplateDirectory`, writes temp JSON to `/tmp/<KEY>.json`, reads it back, deletes temp file, returns `{ success: true, templateJson }` `[Code, Run]` |
| `POST /api/chat` | `401` if unauth `[Run]` | Accepts `{ message, history }`, builds prompt with system instructions + last 10 messages, calls hardcoded `http://localhost:11434/api/generate` (`codellama:latest`, `stream: false`) `[Code]` |
| `POST /api/code-completion` | `401` if unauth `[Code]` | Accepts `{ fileContent, cursorLine, cursorColumn, suggestionType, fileName? }`, extracts ±10 lines context & heuristics, calls hardcoded `http://localhost:11434/api/generate` (`codellama:latest`), returns `{ suggestion, context, metadata }`; returns `"// AI suggestion unavailable"` on failure `[Code, Run]` |

### How WebContainers, Monaco, Terminal, and AI Fit Together `[Code, Run, Screenshot]`
1. **Load**: `usePlayground(id)` calls `getPlaygroundById(id)`. If `templateFiles[0]?.content` exists in MongoDB, it parses that JSON tree; otherwise it fetches `GET /api/template/[id]` to scan the starter folder on disk `[Code, Run]`.
2. **State**: `MainPlaygroundPage` hydrates Zustand store `useFileExplorer` (`templateData`, `openFiles`, `activeFileId`). File selection passes `(file, parentPath)` and assigns `id` = relative path (e.g. `src/App.tsx`) `[Code, Screenshot]`.
3. **WebContainer Boot & Run**: `useWebContainer` boots `WebContainer.boot()` once on mount (enabled by `COOP: same-origin` & `COEP: require-corp` in `next.config.ts`). `WebContainerPreview` transforms `TemplateFolder` -> WebContainer file tree (`transformToWebContainerFormat`), calls `instance.mount(files)`, runs `npm install`, reads `package.json` to pick `dev` -> `serve` -> `start`, spawns `npm run <script>`, streams stdout/stderr to `TerminalComponent` (`xterm`), and renders the URL from `instance.on("server-ready")` inside an `<iframe>` `[Code, Screenshot]`.
4. **Edit & Save**: Monaco (`PlaygroundEditor`) updates `openFiles` via `updateFileContent`. Saving (`Ctrl+S`, Save button, or sequential Save All) writes the file to WebContainer `instance.fs` and persists the full `TemplateFolder` JSON string to MongoDB via `SaveUpdatedCode` `[Code, Run]`.
5. **AI**: `PlaygroundEditor` registers a Monaco inline completion provider (`useAISuggestions`) calling `/api/code-completion` -> Ollama, and `ToggleAI` opens `AIChatSidePanel` calling `/api/chat` -> Ollama `[Code]`.

---

## 3. Every Page, Route, Sidebar, Modal & Dialog

### 3.1 Home / Landing Page — `/` `[Code, Screenshot, Run]`
- **Files**: `app/layout.tsx`, `app/(root)/layout.tsx`, `app/(root)/page.tsx`, `modules/home/header.tsx`, `modules/home/footer.tsx`, `modules/auth/components/user-button.tsx`, `modules/auth/components/logout-button.tsx`, `components/ui/theme-toggle.tsx`.
- **What's on it (seen in Screenshot 1)**:
  - **Sticky Floating Pill Header** (`rounded-b-[28px]`, max-w `1200px`):
    - Left: Red monkey/robot logo (`/logo.svg`) + **"VibeCode Editor"** text -> links to `/`.
    - Divider `|`, **Docs** link -> `/docs/components/background-paths` *(404 — page does not exist `[Code]`)*, **API** link with green `New` badge -> external `https://codesnippetui.pro/templates?...` (`target="_blank"`) `[Code]`. *(Mobile header uses different broken links: `/docs/components/action-search-bar` and `/pricing` `[Code]`.)*
    - Right: `|`, `ThemeToggle` (Sun/Moon icon), `UserButton` (circular user avatar).
  - **UserButton Dropdown** `[Code]`: Clicking avatar opens menu showing `user.email` (non-action item) and **LogOut** -> calls `signOut()` + `router.refresh()` `[Run]`.
  - **Background**: `40px × 40px` CSS grid lines with radial vignette fade `[Code, Screenshot]`.
  - **Main Hero**: `/hero.svg` (500×500 developer at laptop), gradient heading **"Vibe Code With with Intelligence"** *(visible typo "With with" `[Screenshot]`)*, subtitle paragraph, and red `#E93F3F` **"Get Started ↗"** button -> links to `/dashboard` `[Code, Screenshot]`.
  - **Footer** `[Code, not visible in Screenshot 1 fold]`: GitHub icon link (`href="#"` — dead link) + copyright `"© <year> Codesnippet. All rights reserved."`.

### 3.2 Sign-In Page — `/auth/sign-in` `[Code, Screenshot, Run]`
- **Files**: `app/(auth)/auth/layout.tsx`, `app/(auth)/auth/sign-in/page.tsx`, `modules/auth/components/sign-in-form-client.tsx`.
- **What's on it (seen in Screenshot 4)**:
  - Full-height `bg-zinc-900` centered column (`h-screen flex-col`).
  - Top: `/login.svg` (300×300 illustration of person unlocking a phone) — **clipped at the top edge of the viewport in Screenshot 4**.
  - Card (`max-w-md`): Title **"Sign In"**, subtitle **"Choose your preferred sign-in method"**.
  - **"Sign in with google"** button (Chrome icon, lowercase `"google"`) -> Server Action `signIn("google")` `[Code, Screenshot]`.
  - **"Sign in with github"** button (GitHub icon, lowercase `"github"`) -> Server Action `signIn("github")` `[Code, Screenshot, Run]`.
  - Card footer `[Code, clipped off bottom in Screenshot 4]`: `"Terms of Service"` and `"Privacy Policy"` links (`href="#"` — dead links).

### 3.3 Dashboard — `/dashboard` `[Code, Screenshot, Run]`
- **Files**: `app/dashboard/layout.tsx`, `app/dashboard/page.tsx`, `modules/dashboard/components/dashboard-sidebar.tsx`, `add-new.tsx`, `add-repo.tsx`, `empty-state.tsx`, `project-table.tsx`, `marked-toggle.tsx`, `template-selecting-modal.tsx`.
- **Left Sidebar (`DashboardSidebar`)** `[Code, Screenshot]`:
  - Header: Centered `/logo.svg` (60×60).
  - Nav items: **Home** (`/`), **Dashboard** (`/dashboard`, highlighted active).
  - **Starred** group: Header with `+` `SidebarGroupAction` button *(dead button, no `onClick` `[Code]`)*. Lists starred playgrounds linking to `/playground/[id]`, or `"Create your playground"` when both starred & recent are empty `[Code]`.
  - **Recent** group: Header with folder+ `SidebarGroupAction` button *(dead button, no `onClick` `[Code]`)*. Lists all playgrounds with template icon (`Zap`, `Lightbulb`, `Database`, `Compass`, `FlameIcon`, `Terminal`) linking to `/playground/[id]`, followed by **"View all playgrounds"** -> `/playgrounds` *(404 — route does not exist `[Code]`)*. Note: active-state check on Recent items misses leading `/` (`pathname === "playground/${id}"`) `[Code]`.
  - Footer: **Settings** -> `/settings` *(404 — route does not exist `[Code]`)*.
- **Main Content** `[Code, Screenshot]`:
  - Top 2-column grid:
    - **Add New** card (`add-new.tsx`, `/add-new.svg`): Opens `TemplateSelectionModal` `[Code, Run]`.
    - **Open Github Repository** card (`add-repo.tsx`, `/github.svg`): **Dead card/button** — no `onClick` handler or modal `[Code, Screenshot]`.
  - Below cards:
    - If `0` projects: `EmptyState` (`/empty-state.svg`, `"No projects found"`, `"Create a new project to get started!"`) `[Code]`.
    - If `>= 1` projects: `ProjectTable` with columns `Project` (title links to `/playground/[id]` + 1-line description), `Template` (red outline badge), `Created` (`MMM dd, yyyy`), `User` (avatar + name), `Actions` (`...` menu) `[Code, Screenshot]`.
  - **Row `Actions` Dropdown (`project-table.tsx`)** `[Code]`:
    - **Add to Favorite / Remove Favorite** (`MarkedToggleButton`) -> calls `toggleStarMarked` server action.
    - **Open Project** -> `<Link href="/playground/[id]">`.
    - **Open in New Tab** -> `<Link href="/playground/[id]" target="_blank">`.
    - **Edit Project** -> opens **Edit Project Dialog** (Title input, Description textarea, Cancel, Save Changes -> `editProjectById`).
    - **Duplicate** -> calls `duplicateProjectById`.
    - **Copy URL** -> copies `${origin}/playground/${id}` to clipboard + toast.
    - **Delete Project** -> opens **Delete Confirmation AlertDialog** (Cancel, Delete Project -> `deleteProjectById`).
- **Template Selection Modal (`template-selecting-modal.tsx`)** `[Code]`:
  - **Step 1 (`Select a Template`)**: Search bar, category tabs (`All`, `Frontend`, `Backend`, `Fullstack`), 2-column radio card grid of 6 templates (`React`, `Next.js`, `Express`, `Vue.js`, `Hono`, `Angular` with star ratings, category icons, tags — *note Angular card erroneously lists tags `["React", "Fullstack", "JavaScript"]` and features `"Virtual DOM"` `[Code]`*), footer showing `"Estimated setup time: 2-5 minutes"`, `Cancel`, `Continue` `[Code]`.
  - **Step 2 (`Configure Your Project`)**: `Project Name` input, `Selected Template Features` box, `Back`, `Create Project` -> calls `createPlayground` and routes to `/playground/[id]` `[Code, Run]`.

### 3.4 Playground IDE — `/playground/[id]` `[Code, Screenshot, Run]`
- **Files**: `app/playground/[id]/layout.tsx`, `app/playground/[id]/page.tsx`, `modules/playground/components/*`, `modules/webcontainers/components/*`, `modules/ai-chat/components/ai-chat-sidebarpanel.tsx`.
- **States**:
  - **Loading state** `[Code]`: 3-step `LoadingStep` list (*Loading playground data*, *Setting up environment*, *Ready to code*). *(Note: each `LoadingStep` has `h-screen`, which causes vertical overflow `[Code]`.)*
  - **Error / No template state** `[Code]`: Alert icon + `"Try Again"` / `"Reload Template"` (`window.location.reload()`).
  - **No files open state** `[Code]`: Centered file icon + `"No files open"` / `"Select a file from the sidebar to start editing"`.
- **Left Sidebar (`TemplateFileTree`)** `[Code, Screenshot]`:
  - Header `"File Explorer"` + `+` dropdown (`New File` -> `NewFileDialog`, `New Folder` -> `NewFolderDialog`).
  - Collapsible folder tree (depth < 2 expanded by default). Hovering any folder reveals `...` menu (`New File`, `New Folder`, `Rename` -> `RenameFolderDialog`, `Delete` -> `DeleteDialog`). Hovering any file reveals `...` menu (`Rename` -> `RenameFileDialog`, `Delete` -> `DeleteDialog`). Clicking a file opens/focuses its tab `[Code, Screenshot]`.
- **Top Workspace Header** (`h-16`) `[Code, Screenshot]`:
  - `SidebarTrigger` (collapse/expand explorer), playground title (`demo`) + open file count (`2 File(s) Open` + `• Unsaved changes` when dirty).
  - Action buttons:
    - **Save** icon button (`Ctrl+S`) -> saves active file (disabled when clean).
    - **Save All** button (`Save All`) -> sequentially saves all dirty open files (disabled when clean).
    - **AI** dropdown button (`ToggleAI`) -> `Enable/Disable AI` switch + `Open Chat` (opens `AIChatSidePanel`).
    - **Settings** gear dropdown -> `Hide/Show Preview` toggle, `Close All Files`.
- **Main Split Workspace (`ResizablePanelGroup` horizontal, 50/50)** `[Code, Screenshot]`:
  - **Tab Bar**: Open file tabs with file icon, `filename.ext`, orange dot when unsaved, hover `X` close button, and `Close All` button when >1 file open.
  - **Left Panel — `PlaygroundEditor` (Monaco)**: `#0D1117` (`modern-dark` theme), minimap, 80/120 column rulers, bracket colorization, inline AI suggestion overlay + `"AI thinking..."` / `"Press Tab to accept"` top-right pill `[Code, Screenshot]`.
  - **Right Panel — `WebContainerPreview`**:
    - Before server ready: 4-step progress card (*Transforming template data*, *Mounting files*, *Installing dependencies*, *Starting development server*) above `TerminalComponent` `[Code]`.
    - Once ready (Screenshot 3): top live `<iframe>` preview + bottom `h-64` `TerminalComponent` (`WebContainer Terminal`, status badge `Connected`, search toggle, copy selection, download `.txt` log, clear trash) `[Code, Screenshot]`.
- **AI Chat Slide-Over (`AIChatSidePanel`, `max-w-6xl`, `z-50`)** `[Code]`:
  - Opened via `AI` -> `Open Chat`. Backdrop + right drawer (`bg-zinc-950`).
  - Header: `/logo.svg`, `"Enhanced AI Assistant"`, message count, Settings menu (`Auto-save conversations`, `Stream responses`, `Export Chat` JSON, `Clear All Messages`), `X` close.
  - Mode tabs: `Chat`, `Review`, `Fix`, `Optimize` (prepends prompt wrapper).
  - Controls: Model `<select>` (`gpt-6` [default], `codellama`, `llama2`), message search input, filter dropdown (`All`, `Chat Only`, `Code Reviews`, `Error Fixes`, `Optimizations`).
  - Body: 6 clickable starter prompt chips when empty; Markdown + KaTeX message bubbles with Copy and Reuse-in-input buttons.
  - Footer: `Textarea` (`⌘↵` hint) + Send button.
- *(Note: `ConfirmationDialog` exists in `modules/playground/components/dialogs/confirmation-dialog.tsx` but is unused `[Code]`.)*

---

## 4. Every Feature — Step-by-Step & Status

| Feature | How It Works (Step-by-Step) | Status | Evidence |
|---|---|---|---|
| **GitHub OAuth Sign-In** | User clicks `Sign in with github` -> `signIn("github")` -> OAuth callback -> `auth.ts` creates/links `User` & `Account` in MongoDB -> issues JWT cookie -> redirects to `/`. | **Working** | `[Run, Screenshot]` (`GET /api/auth/callback/github 302`, user avatar/name rendered on `/` and `/dashboard`) |
| **Google OAuth Sign-In** | User clicks `Sign in with google` -> `signIn("google")` -> same Prisma + JWT flow. | **Untested** | `[Code, Screenshot]` (button rendered on `/auth/sign-in`; not clicked in logs) |
| **Sign Out** | `UserButton` -> `LogOut` -> `next-auth/react` `signOut()` (`POST /api/auth/signout 200`) -> redirects to `/auth/sign-in`. | **Working** | `[Run, Screenshot]` (observed in `task-328.log` + Screenshot 4) |
| **Middleware & Route Guards** | `middleware.ts` checks JWT session; `/api/*` returns `401` JSON when unauth; pages redirect to `/auth/sign-in`. Ownership verified in actions & `/api/template/[id]`. | **Working** | `[Run, Code]` (`POST /api/chat` returned `401`; `403`/ownership read in code) |
| **Theme Toggle (Dark/Light)** | `ThemeToggle` switches `next-themes` between `light` and `dark`. | **Partly working** | `[Code, Screenshot]` (toggle present only in `/` header; absent on `/dashboard` and `/playground/[id]`; triggers hydration mismatch warning) |
| **Create Project (React)** | `Add New` card -> 2-step `TemplateSelectionModal` -> `createPlayground` inserts `Playground` in MongoDB -> navigates to `/playground/[id]` -> `GET /api/template/[id]` scans `vibecode-starters/react-ts`. | **Working** | `[Run, Screenshot]` (`demo` React project created and loaded in Screenshot 2 & 3) |
| **Create/Run Other 5 Templates (Next.js, Express, Hono, Vue, Angular)** | Same creation flow; `WebContainerPreview` reads `package.json` and spawns `dev` (`nextjs-new`, `hono`), `serve` (`vue`), or `start` (`express`, `angular`). | **Untested** | `[Code]` (files and script-selector code exist; not run at runtime) |
| **Open GitHub Repository** | Static card `AddRepo` in dashboard with no `onClick` handler or backend integration. | **Placeholder** | `[Code, Screenshot]` |
| **Edit, Rename, Duplicate, Delete, Star Project** | `ProjectTable` actions call `editProjectById`, `duplicateProjectById`, `deleteProjectById`, `toggleStarMarked`. | **Untested** | `[Code]` (`demo` visible in table; actions not triggered in logs) |
| **Monaco Code Editor & Syntax/Save** | `PlaygroundEditor` edits `openFiles` in Zustand; `Save` / `Ctrl+S` / sequential `Save All` writes to `instance.fs` and saves full tree JSON to MongoDB via `SaveUpdatedCode`. | **Working** | `[Run, Screenshot, Code]` (`POST /playground/[id] 200` observed; editor rendered in Screenshot 3; sequential Save All verified in code) |
| **File Explorer CRUD** | `TemplateFileTree` dialogs call `useFileExplorer` (`handleAddFile`, `handleAddFolder`, `handleDelete*`, `handleRename*`) and save tree to DB. Note: delete/rename do **not** delete/rename inside `WebContainer` `instance.fs`. | **Partly working / Untested** | `[Code, Screenshot]` (file selection works in Screenshot 3; mutations read in code only) |
| **WebContainer Live Preview (React)** | `useWebContainer` boots sandbox -> mounts files -> `npm install` -> `npm run start` -> `server-ready` URL rendered in `<iframe>`. | **Working (React)** | `[Run, Screenshot]` (`Hello StackBlitz!` live preview rendered in Screenshot 3) |
| **WebContainer Terminal (`xterm.js`)** | Streams install/server logs; accepts commands (`clear`, `history`, `webContainerInstance.spawn(cmd, args)`), search, copy, download `.txt`. Note: simple `split(' ')` parser (no `cd`, pipes, or quoted args). | **Partly working** | `[Run, Screenshot, Code]` (connected output visible in Screenshot 3; interactive command typing untested) |
| **AI Inline Code Completion** | `PlaygroundEditor` triggers `/api/code-completion` on `Ctrl+Space`, cursor moves (300ms debounce), and punctuation -> calls `http://localhost:11434/api/generate`. `Tab` inserts once via `acceptCurrentSuggestion`. | **Not working (without local Ollama)** | `[Run, Code]` (`task-328.log` shows repeated `ECONNREFUSED 127.0.0.1:11434` on `/api/code-completion`) |
| **AI Chat Assistant** | `AIChatSidePanel` posts to `/api/chat` -> hardcoded `codellama:latest` at `http://localhost:11434/api/generate`. Model select (`gpt-6`), streaming, auto-save, and file sharing are not wired. | **Not working (without Ollama) / Placeholder controls** | `[Code]` (never called in logs; hardcoded localhost Ollama unreachable) |
| **Sidebar Extra Routes (`View all playgrounds`, `Settings`, Header `Docs`)** | Links point to `/playgrounds`, `/settings`, `/docs/components/...`, `/pricing`. | **Not working (404)** | `[Code, Screenshot]` (links rendered; routes do not exist in `app/`) |

---

## 5. Visual Design, Layout & States

### Typography, Colours & Tokens `[Code, Screenshot]`
- **Fonts**: `Geist` (`--font-geist-sans`) and `Geist_Mono` (`--font-geist-mono`) via `next/font/google` (`app/layout.tsx`); Monaco & xterm use `'JetBrains Mono', 'Fira Code', Consolas, monospace`.
- **Palette (`app/globals.css`, OKLCH)**:
  - **Light (`:root`)**: background `#fff` (`oklch(1 0 0)`), foreground dark zinc (`oklch(0.141 0.005 285.823)`), muted `#f4f4f5`, border `#e4e4e7`, sidebar `#fafafa`.
  - **Dark (`.dark`)**: background `#09090b`-like (`oklch(0.141 0.005 285.823)`), card/sidebar `#18181b`-like (`oklch(0.21 0.006 285.885)`), border `oklch(1 0 0 / 10%)`.
  - **Brand Accent**: Hardcoded `#E93F3F` / `#e93f3f` (crimson-red) on buttons, headings, active hover borders, and template modal highlights; gradient text on `/` hero (`from-rose-500 via-red-500 to-pink-500`).
  - **Editor & Terminal**: Hardcoded `#0D1117` (GitHub Dark) in Monaco (`configureMonaco`) and `#09090B` (dark) / `#FFFFFF` (light) in xterm (`terminal.tsx`).
- **Spacing & Layout**:
  - `/` uses a floating `rounded-b-[28px]` header and centered single-column hero over a `40px` grid `[Screenshot 1]`.
  - `/dashboard` uses an inset collapsible sidebar (`16rem` expanded, `3rem` icon rail) + `max-w-7xl` content area with 2-column action cards and a bordered table `[Screenshot 2]`.
  - `/playground/[id]` uses a full-height (`100vh`) IDE layout: file-explorer sidebar + `h-16` header + file tab strip + 50/50 horizontal split (`ResizablePanelGroup`) with vertical split on the right (preview iframe over `h-64` terminal) `[Screenshot 3]`.

### Light Mode, Mobile & States `[Code, Screenshot]`
- **Dark Mode**: Verified on all 4 screenshots (`/`, `/dashboard`, `/playground/[id]`, `/auth/sign-in`). Visually cohesive dark zinc surfaces except the preview iframe, which renders a bright white page (`Hello StackBlitz!`) directly above the dark terminal `[Screenshot 3]`.
- **Light Mode**: Only read in code (`globals.css`, `theme-toggle.tsx`); **not seen in screenshots**. Note that `/auth/sign-in` hardcodes `bg-zinc-900`, `AIChatSidePanel` hardcodes `bg-zinc-950`, Monaco hardcodes `modern-dark` (`#0D1117`), and `TerminalComponent` in `WebContainerPreview` hardcodes `theme="dark"`, so light mode only affects `/` and `/dashboard` partially `[Code]`.
- **Mobile Behaviour**: Only read in code (`hooks/use-mobile.ts` at `768px`, ShadCN `Sidebar` renders a `18rem` slide-out `Sheet` on mobile); **not seen in screenshots**. Potential mobile issues from code:
  - `Header` desktop block uses `sm:min-w-[800px]`, which overflows viewports between `640px` and `799px` (`sm` breakpoint is `640px`) `[Code]`.
  - `/playground/[id]` uses a horizontal `ResizablePanelGroup` (50/50 side-by-side) with no mobile stacking `[Code]`.
  - `/dashboard` `ProjectTable` has no responsive card layout `[Code]`.
- **Loading, Empty & Error States**:
  - **Loading**: `LoadingStep` in `/playground/[id]` has `h-screen` on **each** step row (`modules/playground/components/loader.tsx`), stacking 3 `100vh` elements `[Code]`. `WebContainerPreview` shows a centered card with `Progress` bar + 4 step rows + terminal `[Code]`.
  - **Empty**: Dashboard `EmptyState` shows `/empty-state.svg` + message `[Code]`. Playground `"No files open"` shows centered icon + prompt `[Code]`.
  - **Error**: Playground error page shows red alert + `"Try Again"` button (`reload()`); `WebContainerPreview` shows a red card with `error || setupError` `[Code]`.
- **Visual Inconsistencies Observed in Screenshots & Code**:
  1. **Brand identity split**: `README.md` says **CodeGenie** & **Vibecode Editor**; UI header says **VibeCode Editor** (`Screenshot 1`); footer says **Codesnippet** `[Code]`; `package.json` says **chai-vibe-editor** `[Code]`; React preview says **Hello StackBlitz!** (`Screenshot 3`).
  2. **Sign-in page clipping (`Screenshot 4`)**: `/login.svg` (`300×300` + `m-6`) + `Sign In` card inside `h-screen` clips the top of the illustration and pushes the footer off-screen.
  3. **Button casing inconsistency (`Screenshot 4`)**: `"Sign in with google"` and `"Sign in with github"` are lowercase.
  4. **Card asset inconsistency (`Screenshot 2`)**: `Open Github Repository` uses an overlapping GitHub icon + bright magenta loop circle on a harsh black circle, visually clashing with `Add New`'s flat vector style.
  5. **Monaco red squiggles (`Screenshot 3`)**: `import { FC } from 'react'` shows red error squiggles in `App.tsx` because Monaco's TypeScript language service has no `node_modules/@types` mounted in-browser.
  6. **Missing ThemeToggle on `/dashboard` and `/playground/[id]`** `[Screenshot 2, 3, Code]`.
  7. **Next.js DevTools `1 Issue` badge** visible on `/`, `/dashboard`, and `/auth/sign-in` `[Screenshot 1, 2, 4]`.

---

## 6. Incomplete Features, Stubs & Broken Flows

- **Dead UI controls**:
  - `Open Github Repository` card (`modules/dashboard/components/add-repo.tsx`) has no `onClick` handler `[Code, Screenshot 2]`.
  - `DashboardSidebar` `+` (*Add starred playground*) and folder+ (*Create new playground*) buttons have no `onClick` handlers `[Code, Screenshot 2]`.
  - `Footer` GitHub icon and `/auth/sign-in` `Terms of Service` / `Privacy Policy` links all point to `href="#"` `[Code]`.
  - `handleMarkasFavorite` in `project-table.tsx` is an empty stub function `[Code]`.
  - `ConfirmationDialog` (`modules/playground/components/dialogs/confirmation-dialog.tsx`) is unused `[Code]`.
- **Missing pages (404 targets)**:
  - `/playgrounds` (linked from sidebar `View all playgrounds`) `[Code, Screenshot 2]`
  - `/settings` (linked from sidebar `Settings`) `[Code]`
  - `/docs/components/background-paths` (desktop header `Docs`), `/docs/components/action-search-bar` (mobile header `Docs`), `/pricing` (mobile header `API`) `[Code, Screenshot 1]`
- **Copy / Dummy Data Bugs**:
  - Hero heading reads **"Vibe Code With with Intelligence"** (duplicate `"with"`) `[Screenshot 1, Code]`.
  - `TemplateSelectionModal` Angular entry has tags `["React", "Fullstack", "JavaScript"]` and feature `"Virtual DOM"` (copy-pasted from React) `[Code]`.
  - `AIChatSidePanel` defaults model `<select>` to `"gpt-6"` (non-existent model) `[Code]`.
  - React starter renders `"Hello StackBlitz!"` `[Screenshot 3, Code]`.
- **Unfinished Backend/Frontend Flows**:
  - `AIChatSidePanel` cannot see open editor files; `ChatMessage` Prisma model is unused; streaming & auto-save toggles do nothing; `/api/chat` and `/api/code-completion` hardcode `http://localhost:11434/api/generate` (`codellama:latest`) `[Code]`.
  - `useFileExplorer` file delete/rename/folder delete/rename update DB JSON but do **not** sync removals/renames to the running WebContainer filesystem `[Code]`.
  - `useWebContainer` unmount cleanup closes over stale `instance === null`, so WebContainer never tears down on route exit `[Code]`.
  - `/api/template/[id]/route.ts` writes temp JSON to `/tmp/${templateKey}.json` (non-atomic under concurrent requests for the same template; ignores `os.tmpdir()`) `[Code]`.
  - `next build` emits Edge Runtime warnings because `next-auth` pulls `jose` (`CompressionStream`/`DecompressionStream`) into `middleware.ts` `[Run]`.

---

## 7. Errors & Warnings Observed

### Build, Typecheck & Lint (`[Run]`)
- `npx tsc --noEmit`: **Passed** (`exit 0`) after Step 1–4 fixes.
- `npm run lint`: **Passed** (`exit 0`) with **4 warnings** (`@typescript-eslint/no-unused-vars`):
  - `app/(root)/page.tsx:2` (`cn`)
  - `app/playground/[id]/page.tsx:40` (`Bot`), `:51` (`useReducer`)
  - `components/ui/theme-toggle.tsx:5` (`SunMoon`)
- `npm run build`: **Passed** (`exit 0`), with Edge Runtime warnings in `middleware.ts` (`node_modules/jose/dist/webapi/lib/deflate.js`: `CompressionStream` / `DecompressionStream` not supported in Edge Runtime) and the 4 lint warnings above.
- `npm install` / `npm audit`: **29 vulnerabilities** (4 low, 5 moderate, 18 high, 2 critical, including `tar`, `cross-spawn`, `postcss`/`next`, `zod`, `prisma`/`effect`, `sharp`, `lodash`, `js-yaml`) + deprecation warnings for `xterm@5.3.0` and `xterm-addon-*`.

### Runtime Server Logs (`npm run dev` — `task-328.log` `[Run]`)
- **AI Code Completion `ECONNREFUSED`** (repeated on cursor movement in `/playground/[id]`):
  ```text
  AI generation error: TypeError: fetch failed
    at async generateSuggestion (app\api\code-completion\route.ts:148:22)
    [cause]: [AggregateError: ] { code: 'ECONNREFUSED' }
  POST /api/code-completion 200 in 1757ms
  ```
  *(Caused by Ollama not running at `http://localhost:11434`, amplified by `PlaygroundEditor` firing completion requests on every cursor move.)*
- **Frequent `GET /api/auth/session` calls**: Multiple consecutive `GET /api/auth/session 200` requests appear during navigation between `/`, `/dashboard`, and `/playground/[id]`.
- **Verbose server logging**: `app/dashboard/layout.tsx` and `app/dashboard/page.tsx` log full `User` + `Playground` objects (including user email & avatar URL) to stdout on every `/dashboard` load.

### Browser / UI Issues Seen in Screenshots (`[Screenshot]`)
- **Next.js DevTools `1 Issue` pill** appears in the bottom-left of Screenshots 1, 2, and 4 (matches `<html lang="en">` missing `suppressHydrationWarning` with `next-themes` `[Code]`, and `TooltipTrigger` wrapping `<Button>` without `asChild` in `app/playground/[id]/page.tsx` `[Code]`).
- **`/auth/sign-in` vertical overflow/clipping** (`Screenshot 4`): top of `/login.svg` clipped by viewport edge.
- **Monaco false type errors** (`Screenshot 3`): red squiggly under `FC<{ name: string }>` in `src/App.tsx`.

---

## 8. Prioritised Action List (No Implementation Performed)

### Must Fix
1. **Fix `1 Issue` React hydration/DOM warnings**: Add `suppressHydrationWarning` to `<html>` in `app/layout.tsx` and `asChild` to the Save button's `<TooltipTrigger>` in `app/playground/[id]/page.tsx`.
2. **Fix `/auth/sign-in` layout clipping & button casing**: Replace `h-screen` with `min-h-screen py-8` (and scale `/login.svg`), fix `"Sign in with Google"` / `"Sign in with GitHub"` capitalization, and wire or remove `#` Terms/Privacy links.
3. **Configure AI endpoint via env & stop spamming `/api/code-completion`**: Replace hardcoded `http://localhost:11434` and `codellama:latest` with env vars (`OLLAMA_BASE_URL`, `OLLAMA_MODEL`), remove cursor-move auto-triggering in `PlaygroundEditor` (keep explicit `Ctrl+Space` / double-`Enter` or idle debounce), and surface a clean disabled/offline state instead of failing silently.
4. **Verify & fix remaining 5 starter templates in WebContainers**: Live-test `NEXTJS`, `EXPRESS`, `VUE`, `HONO`, and `ANGULAR` (especially Angular `ng serve` memory/ESM, Vue CLI in WebContainer, and Next.js Turbopack/SWC compatibility).
5. **Fix `LoadingStep` `h-screen` bug & `/api/template/[id]` temp-file race**: Remove `h-screen` from `LoadingStep` rows (`modules/playground/components/loader.tsx`), and return `scanTemplateDirectory()` directly in memory instead of writing/deleting `/tmp/${templateKey}.json`.
6. **Remove PII console logs**: Delete `console.log("playgroundData", ...)` and `console.log("Playgrounds:", ...)` from `app/dashboard/layout.tsx` and `app/dashboard/page.tsx`.

### Should Fix
7. **Unify brand identity & fix copy typos**: Standardize on **CodeGenie** across header, page `<title>` metadata (`app/layout.tsx`, `app/(root)/layout.tsx`), hero copy (fix `"With with"`), footer (replace `"Codesnippet"`), Angular modal metadata, and `react-ts` (`"Hello CodeGenie!"` instead of `"Hello StackBlitz!"`).
8. **Resolve dead links & stub UI in Dashboard / Header**: Either implement `/playgrounds`, `/settings`, `/docs`, and `Open Github Repository`, or remove/disable them cleanly before shipping; wire sidebar `+` and folder+ buttons to `TemplateSelectionModal`.
9. **Sync file explorer delete/rename with WebContainer `instance.fs` & fix teardown**: Call `instance.fs.rm` / rename when deleting/renaming files/folders, and fix `useWebContainer` unmount cleanup using a ref.
10. **Clean up AI Chat Side Panel**: Either wire `AIChatSidePanel` to active file context, `ChatMessage` DB persistence, real model selection, and streaming, or remove the non-functional `gpt-6` / streaming / auto-save UI controls.
11. **Improve mobile responsiveness & theme consistency**: Fix `sm:min-w-[800px]` in `Header`, add `ThemeToggle` to `/dashboard` and `/playground/[id]` headers, add mobile tab/stack switching for Editor vs Preview/Terminal in `/playground/[id]`, and sync Monaco/xterm/Auth backgrounds with Light/Dark theme.
12. **Eliminate Monaco false `Cannot find module 'react'` squiggles**: Inject basic `.d.ts` or relax semantic diagnostics for unresolved external modules in `configureMonaco`.

### Nice to Have
13. **Migrate deprecated `xterm` packages**: Switch `terminal.tsx` imports from `xterm` / `xterm-addon-*` to `@xterm/xterm` + `@xterm/addon-*`, and remove unused `monacopilot` / unused imports (`cn`, `Bot`, `useReducer`, `SunMoon`).
14. **Add Command Palette (`/`)** if desired, or remove it from `README.md`.
15. **Security & dependency hygiene**: Run non-breaking `npm audit fix` (while respecting Next 15 / Prisma 6 pins) and upgrade `zod` / `lucide-react` when ready; reconsider `COOP`/`COEP` scope (`credentialless` or playground-scoped) if third-party avatars ever fail to load.

