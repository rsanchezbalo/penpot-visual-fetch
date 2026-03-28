# Penpot Visual Fetch — Chrome Extension

## What this is

A Manifest V3 Chrome extension. The user clicks the toolbar icon, an element
picker is injected into the active tab, and the captured element tree is
serialised as JSON and written to the clipboard. The Penpot plugin
(`penpot-visual-fetch-plugin`) reads that clipboard data and turns it into live
Penpot layers.

## Project layout

```
src/background.js   Source file – all logic lives here
background.js       Compiled output produced by esbuild (do NOT edit directly)
manifest.json       MV3 extension manifest
icons/              PNG icons at 16/32/48/128 px
package.json        esbuild dev-dependency + build/dev scripts
```

## Build

```
npm run build   # production bundle (minified + sourcemap)
npm run dev     # watch mode for development
```

The compiled entry point is `background.js` (single file, no HTML popup).

## Architecture of `src/background.js`

The file is structured as a series of self-contained inline functions that
are injected into the page through `chrome.scripting.executeScript`. There is
no persistent background state — every toolbar click is a fresh injection.

### Injection pipeline

1. `chrome.action.onClicked` → acquire the active tab
2. `waitForFocus()` — show a "click to start" overlay if the tab has no focus
3. `pickElement()` — interactive picker with keyboard navigation
   - Shadow DOM host `<x-penpot-picker-ui>` so page styles never bleed in
   - Cross-frame support: iframes receive a `PENPOT_PICK_CHILD` postMessage and
     reply with `PENPOT_PICK_RESULT`
   - Returns a CSS selector string for the chosen element, or `null`
4. `captureElement(selector)` — walks the DOM and builds the JSON tree
5. `writeToClipboard(jsonStr)` — writes the JSON wrapped in the envelope below

### Clipboard envelope format

```json
{
  "format": "penpot-visual-fetch",
  "version": "2",
  "tree": {
    /* recursive node tree */
  },
  "capturedAt": 1234567890
}
```

### Node tree shape

Every node in `tree` is a plain object with these fields (all optional except
`kind`):

| Field              | Type                                                                     | Description                               |
| ------------------ | ------------------------------------------------------------------------ | ----------------------------------------- |
| `kind`             | `"frame"` \| `"svg"` \| `"image"` \| `"passthrough"` \| `"inline-texts"` | Shape type                                |
| `name`             | string                                                                   | Layer name                                |
| `x`, `y`, `w`, `h` | number                                                                   | Bounding box in page coordinates          |
| `fills`            | Fill[]                                                                   | See fills section                         |
| `strokes`          | Stroke[]                                                                 |                                           |
| `shadows`          | Shadow[]                                                                 |                                           |
| `borderRadius`     | `{ all }` \| `{ tl, tr, br, bl }`                                        |                                           |
| `opacity`          | 0–1                                                                      |                                           |
| `blendMode`        | CSS blend mode string                                                    |                                           |
| `rotation`         | degrees                                                                  |                                           |
| `blur`             | number                                                                   | Layer blur radius                         |
| `clipContent`      | boolean                                                                  |                                           |
| `layout`           | Layout                                                                   | Flex or grid layout descriptor            |
| `layoutChild`      | LayoutChild                                                              | Sizing / alignment inside a parent layout |
| `imgFills`         | string[]                                                                 | CSS `background-image` URLs               |
| `svgContent`       | string                                                                   | Raw SVG markup for `kind:"svg"` nodes     |
| `src`              | string                                                                   | Image URL for `kind:"image"` nodes        |
| `texts`            | TextItem[]                                                               | Inline text shapes contained in this node |
| `children`         | Node[]                                                                   | Child nodes                               |

### Permissions

`manifest.json` declares `scripting`, `activeTab`, and `clipboardWrite`.
`optional_host_permissions` is `<all_urls>` — permission is granted lazily on
first use for non-`http(s)` origins.

## Key conventions

- All injected functions must be **self-contained** (no closures over outer
  scope) because they are serialised as strings by `chrome.scripting`.
- The bundle must remain **a single JS file** — manifest's service worker does
  not support ES module imports.
- Use `try/catch` around any DOM API that might throw in hostile pages.
- Never store captured data in chrome.storage — write to clipboard only.
- Selector IDs injected as `data-penpot-pick` attributes must be removed after
  capture.
