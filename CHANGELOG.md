# Changelog

All notable changes to Karate Dojo will be documented in this file.

---

## [1.0.1] - 2026-07-20

### Changed
- **Renamed project** from "Karate IA Studio" to "Karate Dojo" across both VS Code and IntelliJ versions.
- Updated all internal IDs, commands, configuration keys, and UI labels.
- New logo added (dojo_blanco.svg / dojo_negro.svg).

### Fixed
- VS Code: Configuration keys unified under `karateDojo.*` namespace.
- IntelliJ: Tool window ID and action IDs updated to match new branding.

---

## [1.0.0] - 2026-07-15

### Added — Initial Release

#### AI Agent Chat
- Conversational AI assistant specialized in Karate Framework.
- Built-in knowledge base with Karate syntax, examples, and best practices.
- Context-aware responses using semantic search over documentation.
- Multi-provider support: Gemini, OpenAI, Anthropic (Claude), Ollama.

#### Feature Generator
- Generate `.feature` files from cURL commands.
- Generate features from OpenAPI/Swagger contract definitions.
- Generate features from plain-text descriptions.
- AI suggests test scenarios, edge cases, and validation steps.
- Optional additional context field for custom instructions.

#### Feature Analyzer
- Analyze the active `.feature` file for improvements.
- Detects missing scenarios, weak assertions, and anti-patterns.
- Provides formatted suggestions with severity levels.
- One-click analysis from context menu (right-click on `.feature` file).

#### Mock Server
- Local HTTP mock server with configurable port (default: 9876).
- Records all incoming requests in real-time.
- Displays request method, URL, headers, body, and response.
- Shows cURL command for each recorded request.
- Export recorded requests as Karate `.feature` file.
- Start/stop controls from the UI.

#### Configuration
- Settings panel within the extension for easy configuration.
- Support for multiple AI providers with model selection.
- Custom base URL support for self-hosted models (Ollama, proxies).
- Persistent settings across sessions.

#### Platform Support
- **VS Code** — Full extension with sidebar panel.
- **IntelliJ IDEA** — Full plugin with tool window (right sidebar).
- Both versions share identical functionality and UI.

---

## Authors

- Felipe Farias A. — farias3felipe@gmail.com
- [Haka Lab](https://hakalab.com)
