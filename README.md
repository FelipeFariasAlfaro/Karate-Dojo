# Karate Dojo

AI-powered companion for **Karate Framework**: agent chat, feature generation from curl/contracts, feature analysis, and local mock server.

Available for **VS Code** and **IntelliJ IDEA**.

---

## Features

- **AI Agent Chat** — Ask questions about Karate Framework syntax, best practices, and debugging. Powered by Gemini, OpenAI, Claude, or Ollama.
- **Feature Generator** — Generate `.feature` files from cURL commands, OpenAPI specs, or plain-text descriptions.
- **Feature Analyzer** — Analyze existing `.feature` files for improvements, missing scenarios, and best practices.
- **Mock Server** — Start a local mock server that records incoming requests and can export them as Karate features.
- **Multi-provider AI** — Choose between Gemini, OpenAI, Anthropic (Claude), or local models via Ollama.

---

## Supported IDEs

| IDE | Folder | Build Output |
|-----|--------|--------------|
| VS Code | `Karate Dojo VSX/` | `karate-dojo-<version>.vsix` |
| IntelliJ IDEA | `Karate Dojo IntelliJ/` | `build/distributions/karate-dojo-<version>.zip` |

---

## Installation

### VS Code

```bash
# Install from .vsix file
code --install-extension karate-dojo-1.0.1.vsix
```

Or via VS Code: `Extensions` → `...` → `Install from VSIX...`

### IntelliJ IDEA

1. Go to `Settings` → `Plugins` → `⚙️` → `Install Plugin from Disk...`
2. Select `karate-dojo-1.0.1.zip` from `Karate Dojo IntelliJ/build/distributions/`
3. Restart the IDE

---

## Configuration

### VS Code

Open Settings (`Ctrl+,`) and search for `Karate Dojo`:

| Setting | Default | Description |
|---------|---------|-------------|
| `karateDojo.provider` | `gemini` | AI provider: `gemini`, `openai`, `anthropic`, `ollama` |
| `karateDojo.apiKey` | — | API Key for the selected provider |
| `karateDojo.model` | `gemini-2.0-flash` | Model to use |
| `karateDojo.baseUrl` | — | Custom base URL (for Ollama or proxies) |
| `karateDojo.mockServerPort` | `9876` | Port for the local mock server |

### IntelliJ

Open the **Karate Dojo** tool window (right sidebar) → **Settings** tab.

Same configuration options apply: provider, API key, model, base URL, and mock server port.

---

## Development

### VS Code Extension

```bash
cd "Karate Dojo VSX"
npm install
npm run compile        # Development build
npm run package        # Production build
npx vsce package --allow-missing-repository  # Generate .vsix
```

### IntelliJ Plugin

```bash
cd "Karate Dojo IntelliJ"
JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64 ./gradlew buildPlugin
```

Output: `build/distributions/karate-dojo-<version>.zip`

**Requirements:**
- Java 17 or 21 (NOT Java 25 — Gradle/IntelliJ plugin SDK requires ≤21)
- Gradle (wrapper included)

---

## Project Structure

```
Karate Dojo/
├── README.md
├── CHANGELOG.md
├── .gitignore
├── Karate Dojo VSX/              # VS Code extension
│   ├── package.json              # Extension manifest & config
│   ├── src/
│   │   ├── extension.ts          # Entry point
│   │   ├── ai/                   # AI provider implementations
│   │   ├── features/             # Generator & Analyzer
│   │   ├── knowledge/            # Karate framework knowledge base
│   │   ├── mock/                 # Mock server
│   │   ├── util/                 # Utilities
│   │   └── webview/              # Webview UI & message handling
│   ├── resources/
│   │   └── icon.svg              # Extension icon
│   └── dist/                     # Compiled output
└── Karate Dojo IntelliJ/         # IntelliJ IDEA plugin
    ├── build.gradle.kts          # Build configuration
    ├── settings.gradle.kts
    ├── src/main/
    │   ├── kotlin/com/hakalab/karate/
    │   │   ├── KarateToolWindowFactory.kt
    │   │   ├── actions/          # IDE actions
    │   │   ├── settings/         # Plugin settings
    │   │   └── webview/          # Webview panel
    │   └── resources/
    │       ├── META-INF/plugin.xml
    │       ├── icons/karate.svg
    │       └── webview/          # HTML/CSS/JS for the panel
    └── build/distributions/      # Built plugin .zip
```

---

## License

MIT License — Created by Felipe Farias A.

- Email: farias3felipe@gmail.com
- LinkedIn: [linkedin.com/in/felipefariasalfaro](https://www.linkedin.com/in/felipefariasalfaro/)

Open Source project by [Haka Lab](https://hakalab.com).
