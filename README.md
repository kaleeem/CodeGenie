# 🪔🧞‍♂️ CodeGenie

**CodeGenie (VibeCode Editor)** is an AI-integrated web IDE built in the browser using **Next.js App Router**, **WebContainers**, **Monaco Editor**, and **Google Gemini** (with optional local **Ollama** support for development). It offers real-time code execution, an AI-powered chat assistant, and support for multiple tech stacks.

---

## 🚀 Features

- 🔐 **OAuth Login with NextAuth** – Supports Google & GitHub login.
- 🎨 **Modern UI** – Built with TailwindCSS & ShadCN UI.
- 🌗 **Dark/Light Mode** – Seamlessly toggle between themes.
- 🧱 **Project Templates** – Choose from React, Next.js, Express, Hono, Vue, or Angular.
- 🗂️ **Custom File Explorer** – Create, rename, delete, and manage files/folders easily.
- 🖊️ **Enhanced Monaco Editor** – Syntax highlighting, formatting, keybindings, and AI autocomplete.
- 💡 **AI Suggestions (Gemini / Local Ollama)** – Trigger inline code completion on `Ctrl + Space`. Accept with `Tab` or dismiss with `Esc`.
- ⚙️ **WebContainers Integration** – Instantly run frontend/backend apps right in the browser.
- 💻 **Terminal with xterm.js** – Fully interactive embedded terminal experience.
- 🤖 **AI Chat Assistant** – Automatically sends the currently open file as context for explanations, reviews, fixes, or optimizations.

---

## 🧱 Tech Stack

| Layer         | Technology                                   |
|---------------|----------------------------------------------|
| Framework     | Next.js 15 (App Router)                      |
| Styling       | TailwindCSS, ShadCN UI                       |
| Language      | TypeScript                                   |
| Auth          | NextAuth (Google + GitHub OAuth)             |
| Editor        | Monaco Editor                                |
| AI Inference  | Google Gemini (`@google/genai`, free tier) or local Ollama |
| Runtime       | WebContainers                                |
| Terminal      | xterm.js                                     |
| Database      | MongoDB (via DATABASE_URL)                   |

---

## 🛠️ Getting Started

### 1. Clone the Repo

```bash
git clone https://github.com/your-username/vibecode-editor.git
cd vibecode-editor
````

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file using the template:

```bash
cp .env.example .env
```

Then, fill in your credentials:

```env
DATABASE_URL="mongodb+srv://<user>:<password>@<cluster>/codegenie"
AUTH_SECRET="your_auth_secret"
AUTH_URL="http://localhost:3000"
AUTH_GITHUB_ID="your_github_client_id"
AUTH_GITHUB_SECRET="your_github_secret"
AUTH_GOOGLE_ID="your_google_client_id"
AUTH_GOOGLE_SECRET="your_google_secret"
AI_PROVIDER="gemini"
GEMINI_API_KEY="your_gemini_api_key"
GEMINI_MODEL="gemini-3.5-flash-lite"
# Optional local development fallback (when AI_PROVIDER="ollama"):
OLLAMA_BASE_URL="http://localhost:11434"
OLLAMA_MODEL="codellama:latest"
```

### 4. Configure AI Provider

* **Default (`AI_PROVIDER="gemini"`)**: Create a free-tier API key in [Google AI Studio](https://aistudio.google.com/apikey) and set `GEMINI_API_KEY` and `GEMINI_MODEL` (for example `gemini-3.5-flash-lite`) in `.env`.
* **Local Development (`AI_PROVIDER="ollama"`)**: Set `AI_PROVIDER="ollama"` in `.env` and run a local Ollama server at `OLLAMA_BASE_URL` (default `http://localhost:11434`) with your chosen `OLLAMA_MODEL`.

### 5. Push Database Schema & Run the Development Server

```bash
npx prisma db push
npm run dev
```

Visit `http://localhost:3000` in your browser.


---

## ☁️ Deploying to Vercel

### Required Environment Variables

Set these in **Vercel Project → Settings → Environment Variables**:

* `DATABASE_URL` — MongoDB Atlas connection string targeting `/codegenie` (ensure Atlas **Network Access** allows Vercel IPs / `0.0.0.0/0`)
* `AUTH_SECRET` — NextAuth secret (`npx auth secret` or `openssl rand -base64 32`)
* `AUTH_URL` — Your deployed site URL (e.g. `https://your-app.vercel.app`)
* `AUTH_TRUST_HOST` — `true`
* `AUTH_GITHUB_ID` & `AUTH_GITHUB_SECRET` — GitHub OAuth app credentials
* `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` — Google OAuth client credentials
* `AI_PROVIDER` — `gemini`
* `GEMINI_API_KEY` — Google AI Studio API key
* `GEMINI_MODEL` — `gemini-3.5-flash-lite`

### OAuth Callback URLs

* **GitHub OAuth App** (*Authorization callback URL*):
  `https://<your-domain>/api/auth/callback/github`
* **Google Cloud OAuth Client** (*Authorized redirect URI*):
  `https://<your-domain>/api/auth/callback/google`

---

## 🎯 Keyboard Shortcuts

* `Ctrl + Space`: Trigger AI code completion
* `Tab`: Accept AI suggestion
* `Esc`: Dismiss AI suggestion
* `Ctrl + S`: Save active file

---



---

## 🙏 Acknowledgements

* [Monaco Editor](https://microsoft.github.io/monaco-editor/)
* [Google Gemini API](https://ai.google.dev/gemini-api/docs) – for free-tier AI chat and code completion
* [Ollama](https://ollama.com/) – optional local LLM provider for development
* [WebContainers](https://webcontainers.io/)
* [xterm.js](https://xtermjs.org/)
* [NextAuth.js](https://next-auth.js.org/)

```
