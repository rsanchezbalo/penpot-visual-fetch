# Penpot Visual Fetch

Penpot Visual Fetch is a Chrome extension that captures any web element and sends it to Penpot as editable layers. It bridges the gap between live websites and your Penpot design workspace by serialising the full DOM tree — styles, images, fonts, gradients, and layout — into a structured JSON format that the companion Penpot plugin can paste directly onto the canvas.

## Features

- **Visual Element Picker:** A crosshair overlay lets you hover and highlight any element on any webpage before capturing it
- **Full DOM Serialisation:** Captures the complete visual and structural information of an element, including:
  - Computed styles (colors, fonts, shadows, borders, gradients)
  - Flex and grid layout hints
  - Text runs with font mapping to Penpot-compatible names
  - Embedded images and SVGs (inlined as base64)
  - Shadow DOM and slotted content
- **Keyboard Navigation:** While picking, use arrow keys to traverse parent, child, and sibling elements; Enter to capture; Esc to cancel
- **Clipboard Integration:** Captured data is written to the clipboard as a structured JSON envelope (version 2) ready to be pasted into Penpot via the companion plugin
- **Smart Focus Handling:** If the tab is not focused, a focus overlay prompts you to click before the clipboard write is attempted
- **In-page Feedback:** Shadow DOM toast notifications guide you through every step — picking, capturing, and confirming the copy
- **Plugin Nudge:** On `*.penpot.app` tabs the extension detects whether the companion plugin is loaded and shows a one-time install card if it is not

## How It Works

1. **Click the toolbar icon** — the element picker activates on the current tab
2. **Hover to select** — elements are highlighted with a purple outline as you move the cursor
3. **Press Enter (or click)** — the extension captures the selected element
4. **Serialisation** — the DOM subtree is traversed, styles are computed, images are fetched and inlined, and everything is packed into a JSON tree
5. **Clipboard write** — the JSON envelope is written to the clipboard
6. **Paste in Penpot** — open Penpot with the companion plugin installed and paste; the plugin reconstructs the element as editable layers on the canvas

## Companion Plugin

This extension works together with the **penpot-visual-fetch-plugin** (a separate Penpot plugin). The companion plugin reads the clipboard JSON and creates the corresponding Penpot shapes. 

## Clipboard Data Format

The extension writes a JSON object with the following envelope:

```json
{
  "format": "penpot-visual-fetch",
  "version": "2",
  "capturedAt": "<ISO timestamp>",
  "tree": { ... }
}
```

The `tree` is a recursive structure where each node carries a `kind` (`frame`, `svg`, `image`, `passthrough`, `inline-texts`, etc.) along with layout, fill, stroke, text, and child information.

## UI Surfaces

| Surface | Purpose |
|---------|---------|
| Focus overlay | Prompts a click to bring the tab into focus before the clipboard write |
| Picker overlay + outline | Crosshair cursor and purple highlight for element selection |
| Instruction toast | Keyboard shortcut hints displayed in the top frame while picking |
| Capture blanket + spinner | Covers the selected element while serialisation is running |
| Result toast (Shadow DOM) | Reports "Capturing…", errors, or "Copied! Paste into Penpot." |
| Plugin nudge card | One-time prompt on Penpot tabs to install the companion plugin |

## Permissions

| Permission | Why it is needed |
|-----------|-----------------|
| `scripting` | Inject the picker and capture scripts into any tab |
| `activeTab` | Access the currently active tab on toolbar click |
| `clipboardWrite` | Write the captured JSON to the system clipboard |
| `tabs` | Detect navigation to Penpot tabs for the plugin nudge |
| `storage` | Remember "Don't show again" preference for the nudge card |
| `*://*.penpot.app/*` | Host permission required for the nudge feature |
| `<all_urls>` *(optional)* | Broader injection access requested lazily when needed |

## Development

### Getting Started

```bash
# Clone the repository
git clone https://github.com/your-username/penpot-visual-fetch.git
cd penpot-visual-fetch

# Install dependencies
npm install

# Start development (watch mode, no minification)
npm run dev
```

### Build for Production

```bash
npm run build
```

This bundles `src/background.js` with esbuild into `background.js` (minified, with source map).

> **Important:** Only edit `src/background.js`. The root-level `background.js` is the compiled output and should not be edited manually.

### Key Functions

| Function | Description |
|----------|-------------|
| `pickElement()` | Injected into the page; runs the crosshair overlay and keyboard navigation |
| `captureElement(selector)` | DOM→JSON pipeline: resolves styles, images, fonts, gradients, shadow DOM |
| `writeToClipboard(jsonStr)` | Wraps the tree in the version-2 envelope and writes it to the clipboard |
| `waitForFocus()` | Displays a full-screen overlay if the tab needs a focus event first |
| `showToast(...)` | Shadow DOM toast for in-page status messages |
| `showPickedIndicator()` / `hidePickedIndicator()` | Processing blanket + spinner over the captured element |
| `checkAndNudgePlugin()` | Detects missing companion plugin on Penpot tabs and shows install prompt |
| `prefetchImageUrls(jsonStr)` | Service worker helper that inlines remote images as base64 |

### Technical Implementation

The extension is a **Manifest V3 Chrome extension** with a single service worker entry point. All page interaction is performed by functions passed directly to `chrome.scripting.executeScript` — they are fully self-contained (no closure over the service worker scope) so they work even under strict Content Security Policies.

Key Chrome APIs used:

- `chrome.action.onClicked` — triggers the capture flow
- `chrome.scripting.executeScript` — injects picker and capture functions with `allFrames: true`
- `chrome.tabs` / `tabs.onUpdated` / `tabs.onActivated` — detects Penpot navigation
- `chrome.storage.local` — persists the nudge card dismissal flag
- `chrome.runtime.onInstalled` — opens `https://penpot.app` on first install

## Loading the Extension in Chrome

### Development Mode

1. Start the development server: `npm run dev`
2. Open Chrome and navigate to `chrome://extensions`
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked** and select the root of this repository
5. The **Penpot Visual Fetch** extension will appear in your toolbar

### Production Build

1. Build the extension: `npm run build`
2. Open `chrome://extensions` with **Developer mode** enabled
3. Click **Load unpacked** and select the root of this repository
4. Or package the folder as a `.zip` for submission to the Chrome Web Store

## License

This project is licensed under the MIT License
