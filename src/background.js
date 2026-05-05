"use strict";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONTENT SCRIPT: clipboard write
// Writes JSON as plain text in the format penpot-visual-fetch-plugin expects.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function writeToClipboard(jsonStr) {
  const payload = JSON.stringify({
    format: "penpot-visual-fetch",
    version: "2",
    tree: JSON.parse(jsonStr),
    capturedAt: Date.now(),
  });

  // Wait for the page to have focus before writing — clipboard API requires it.
  // After the picker closes the overlay, the page may not have regained focus yet.
  if (!document.hasFocus()) {
    await Promise.race([
      new Promise((resolve) => {
        window.addEventListener("focus", resolve, { once: true });
      }),
      new Promise((resolve) => setTimeout(resolve, 2000)), // max 2s wait
    ]);
  }

  // Try modern Clipboard API first; fall back to execCommand if blocked by Permissions Policy
  try {
    await navigator.clipboard.writeText(payload);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = payload;
    ta.style.cssText =
      "position:fixed;top:0;left:0;opacity:0;pointer-events:none;";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONTENT SCRIPT: focus guard
// Shows a "click to start" overlay when the tab doesn't have focus yet.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function waitForFocus() {
  if (document.hasFocus()) return;
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.style.cssText = [
      "position:fixed",
      "inset:0",
      "z-index:2147483647",
      "cursor:pointer",
      "display:flex",
      "align-items:center",
      "justify-content:center",
      "background:rgba(0,0,0,0.25)",
      "backdrop-filter:blur(2px) saturate(1.5)",
      "-webkit-backdrop-filter:blur(2px) saturate(1.5)",
    ].join(";");

    const msg = document.createElement("div");
    msg.style.cssText = [
      "background:rgba(255,255,255,0.97)",
      "color:rgba(0,0,0,0.7)",
      "padding:10px 20px 10px 14px",
      "border-radius:999px",
      "box-shadow:0 4px 24px rgba(0,0,0,0.12),0 0 0 1px rgba(0,0,0,0.06)",
      "font:500 13px/1 -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif",
      "-webkit-font-smoothing:antialiased",
      "pointer-events:none",
      "letter-spacing:-0.01em",
      "display:flex",
      "align-items:center",
      "gap:8px",
    ].join(";");

    const iconSpan = document.createElement("span");
    iconSpan.style.cssText =
      "display:inline-flex;align-items:center;flex-shrink:0;";
    iconSpan.innerHTML =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 261.92 345.94" width="14" height="18">` +
      `<g transform="translate(136.64258,-280.3457)">` +
      `<path fill="#000000" d="m -68.324219,280.3457 -36.376951,51.23633 0,28.96289 -31.65625,15.05664 -0.28516,-0.13476 0,11.90234 0,177.05078 123.417971,58.30664 7.5429684,3.56055 7.5410156,-3.56055 123.419925,-58.30664 0,-188.95312 -0.23242,0.10937 -31.666021,-15.06055 0,-28.93359 -1.107421,-1.55859 -35.271485,-49.67774 -36.378906,51.23633 0,0.0508 -26.4707032,-37.28125 -26.2656248,36.99414 -0.939453,-1.32226 -35.271485,-49.67774 z m 6.435547,29.76172 14.070313,19.81641 -41.011719,0 13.90625,-19.58399 13.035156,-0.23242 z m 125.326172,0 14.070312,19.81641 -41.011718,0 13.904297,-19.58399 13.037109,-0.23242 z m -62.84960938,14.00781 14.07031238,19.81446 -41.009765,0 13.904296,-19.58399 13.03515662,-0.23047 z m -93.30664062,15.79493 19.451172,0 0,65.49609 -19.451172,-9.18945 0,-56.30664 z m 29.4375,0 19.353516,0 -0.002,79.35546 -19.353515,-9.14257 0.002,-70.21289 z m 95.886719,0 19.453125,0 -0.002,70.14648 -19.449219,9.1875 -0.002,-79.33398 z m 29.4375,0 19.353515,0 0,56.28515 -19.353515,9.14258 0,-65.42773 z m -92.285157,14.00586 19.451172,0 0,81.0039 -19.451172,-9.18945 0,-71.81445 z m 29.4375005,0 19.3535155,0 -0.002,71.9707 -19.35351562,9.14453 0.001953,-81.11523 z m 94.1835935,21.52539 17.125004,7.00195 -17.125004,8.08984 0,-15.09179 z m -198.080076,0.0254 0,15.08984 -17.12305,-8.08984 17.12305,-7 z m -16.85938,23.80859 108.335941,51.17773 0,155.58985 -108.335941,-51.17774 0,-155.58984 z m 231.75586,0 0,155.58984 -108.335935,51.17774 0,-155.58985 108.335935,-51.17773 z"/>` +
      `</g></svg>`;

    const text = document.createElement("span");
    text.textContent = "Click to start selecting an element";

    msg.appendChild(iconSpan);
    msg.appendChild(text);
    overlay.appendChild(msg);
    document.body.appendChild(overlay);
    overlay.addEventListener(
      "click",
      (e) => {
        e.stopPropagation();
        overlay.remove();
        resolve();
      },
      { once: true },
    );
  });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONTENT SCRIPT: element picker
// Supports cross-frame (iframe) picking via postMessage coordination.
// Returns a unique attribute selector string for the picked element, or null.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function pickElement() {
  const isTop = window === window.top;
  const childWindows = [];
  const pos = { x: 0, y: 0 };

  // ── Overlay: blocks pointer events on the page ───────────────────────────────
  // All styles set via element.style — never via <style> tags — so sites with
  // strict CSP cannot prevent the picker from rendering.
  const overlay = document.createElement("div");
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:2147483646;overflow:hidden;cursor:crosshair;";

  // ── Outline container + highlight rect ────────────────────────────────────────
  const outlineWrap = document.createElement("div");
  outlineWrap.style.cssText =
    "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483645;";
  const parentOutline = document.createElement("div");
  parentOutline.style.cssText =
    "position:absolute;border:1px dashed rgba(124,92,191,0.5);box-sizing:border-box;background:transparent;border-radius:2px;top:0;left:0;opacity:0;transition:translate .08s ease,width .08s ease,height .08s ease;";
  const outline = document.createElement("div");
  outline.style.cssText =
    "position:absolute;border:2px solid #7c5cbf;box-sizing:border-box;background:rgba(124,92,191,0.06);border-radius:2px;top:0;left:0;opacity:0;transition:translate .08s ease,width .08s ease,height .08s ease;";
  outlineWrap.appendChild(parentOutline);
  outlineWrap.appendChild(outline);

  // ── HUD (only in top frame) ──────────────────────────────────────────────────
  let infoEl = null;
  let infoMainLine = null;
  let infoMetaLine = null;
  let infoPathList = null;
  let infoOverflowPill = null;
  if (isTop) {
    infoEl = document.createElement("div");
    infoEl.style.cssText = [
      "position:fixed",
      "bottom:14px",
      "left:14px",
      "z-index:2147483647",
      "pointer-events:none",
      "max-width:min(70vw,760px)",
      "background:rgba(255,255,255,0.97)",
      "color:rgba(0,0,0,0.68)",
      "font:500 11.5px/1.35 -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif",
      "-webkit-font-smoothing:antialiased",
      "padding:7px 10px",
      "border-radius:8px",
      "display:flex",
      "flex-direction:column",
      "gap:2px",
      "box-shadow:0 4px 24px rgba(0,0,0,0.1),0 0 0 1px rgba(0,0,0,0.06)",
      "opacity:0",
      "transition:opacity .15s ease",
    ].join(";");

    infoMainLine = document.createElement("div");
    infoMainLine.style.cssText =
      "max-width:min(70vw,760px);display:flex;justify-content:flex-end;overflow:hidden;position:relative;opacity:1;transform:translateY(0);transition:opacity .09s ease,transform .09s ease;";

    infoOverflowPill = document.createElement("span");
    infoOverflowPill.textContent = "<...";
    infoOverflowPill.style.cssText = [
      "position:absolute",
      "left:0",
      "top:50%",
      "transform:translateY(-50%)",
      "display:none",
      "padding:1px 6px",
      "border-radius:999px",
      "font-size:10px",
      "line-height:1.45",
      "background:rgba(255,255,255,0.96)",
      "border:1px solid rgba(255,255,255,0.7)",
      "color:rgba(0,0,0,0.72)",
      "box-shadow:0 0 0 1px rgba(0,0,0,0.12)",
    ].join(";");

    infoPathList = document.createElement("ul");
    infoPathList.style.cssText = [
      "display:flex",
      "align-items:center",
      "gap:4px",
      "padding:0",
      "margin:0",
      "list-style:none",
      "flex-shrink:0",
      "min-width:max-content",
      "white-space:nowrap",
    ].join(";");

    infoMainLine.appendChild(infoPathList);
    infoMainLine.appendChild(infoOverflowPill);

    infoMetaLine = document.createElement("div");
    infoMetaLine.style.cssText =
      "max-width:min(70vw,760px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:rgba(0,0,0,0.6);font-size:11px;opacity:1;transform:translateY(0);transition:opacity .09s ease,transform .09s ease;";

    infoEl.appendChild(infoMainLine);
    infoEl.appendChild(infoMetaLine);
    document.body.appendChild(infoEl);
  }

  // ── Toast (only in top frame) ─────────────────────────────────────────────────
  let toastEl = null;
  if (isTop) {
    toastEl = document.createElement("div");
    toastEl.style.cssText = [
      "position:fixed",
      "top:16px",
      "left:50%",
      "transform:translateX(-50%)",
      "z-index:2147483647",
      "pointer-events:none",
      "background:rgba(255,255,255,0.97)",
      "color:rgba(0,0,0,0.6)",
      "font:500 12.5px/1 -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif",
      "-webkit-font-smoothing:antialiased",
      "padding:0 18px 0 10px",
      "border-radius:999px",
      "white-space:nowrap",
      "box-shadow:0 4px 24px rgba(0,0,0,0.1),0 0 0 1px rgba(0,0,0,0.06)",
      "display:flex",
      "align-items:center",
      "gap:6px",
      "height:40px",
      "letter-spacing:-0.01em",
    ].join(";");

    // Helper: keyboard key badge
    function makeKbd(label) {
      const kbd = document.createElement("span");
      kbd.textContent = label;
      kbd.style.cssText = [
        "background:rgba(0,0,0,0.055)",
        "border:1px solid rgba(0,0,0,0.11)",
        "border-radius:5px",
        "padding:2px 6px",
        "font-size:11px",
        "font-weight:600",
        "display:inline-flex",
        "align-items:center",
        "line-height:1.6",
        "color:rgba(0,0,0,0.6)",
        "flex-shrink:0",
      ].join(";");
      return kbd;
    }
    // Helper: separator dot
    function makeDot() {
      const dot = document.createElement("span");
      dot.textContent = "·";
      dot.style.cssText = "color:rgba(0,0,0,0.2);font-size:14px;flex-shrink:0;";
      return dot;
    }
    // Helper: plain text span
    function makeText(str) {
      const span = document.createElement("span");
      span.textContent = str;
      return span;
    }

    // Penpot icon (real logo)
    const iconWrap = document.createElement("span");
    iconWrap.style.cssText =
      "display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;flex-shrink:0;";
    iconWrap.innerHTML =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 261.92 345.94" width="14" height="18">` +
      `<g transform="translate(136.64258,-280.3457)">` +
      `<path fill="#000000" d="m -68.324219,280.3457 -36.376951,51.23633 0,28.96289 -31.65625,15.05664 -0.28516,-0.13476 0,11.90234 0,177.05078 123.417971,58.30664 7.5429684,3.56055 7.5410156,-3.56055 123.419925,-58.30664 0,-188.95312 -0.23242,0.10937 -31.666021,-15.06055 0,-28.93359 -1.107421,-1.55859 -35.271485,-49.67774 -36.378906,51.23633 0,0.0508 -26.4707032,-37.28125 -26.2656248,36.99414 -0.939453,-1.32226 -35.271485,-49.67774 z m 6.435547,29.76172 14.070313,19.81641 -41.011719,0 13.90625,-19.58399 13.035156,-0.23242 z m 125.326172,0 14.070312,19.81641 -41.011718,0 13.904297,-19.58399 13.037109,-0.23242 z m -62.84960938,14.00781 14.07031238,19.81446 -41.009765,0 13.904296,-19.58399 13.03515662,-0.23047 z m -93.30664062,15.79493 19.451172,0 0,65.49609 -19.451172,-9.18945 0,-56.30664 z m 29.4375,0 19.353516,0 -0.002,79.35546 -19.353515,-9.14257 0.002,-70.21289 z m 95.886719,0 19.453125,0 -0.002,70.14648 -19.449219,9.1875 -0.002,-79.33398 z m 29.4375,0 19.353515,0 0,56.28515 -19.353515,9.14258 0,-65.42773 z m -92.285157,14.00586 19.451172,0 0,81.0039 -19.451172,-9.18945 0,-71.81445 z m 29.4375005,0 19.3535155,0 -0.002,71.9707 -19.35351562,9.14453 0.001953,-81.11523 z m 94.1835935,21.52539 17.125004,7.00195 -17.125004,8.08984 0,-15.09179 z m -198.080076,0.0254 0,15.08984 -17.12305,-8.08984 17.12305,-7 z m -16.85938,23.80859 108.335941,51.17773 0,155.58985 -108.335941,-51.17774 0,-155.58984 z m 231.75586,0 0,155.58984 -108.335935,51.17774 0,-155.58985 108.335935,-51.17773 z"/>` +
      `</g></svg>`;

    toastEl.appendChild(iconWrap);
    toastEl.appendChild(makeText("Click or"));
    toastEl.appendChild(makeKbd("↵"));
    toastEl.appendChild(makeText("to capture"));
    toastEl.appendChild(makeDot());
    toastEl.appendChild(makeKbd("↑"));
    toastEl.appendChild(makeKbd("↓"));
    toastEl.appendChild(makeText("to fine-tune target"));
    toastEl.appendChild(makeDot());
    toastEl.appendChild(makeKbd("r"));
    toastEl.appendChild(makeText("to switch root mode"));
    toastEl.appendChild(makeDot());
    toastEl.appendChild(makeKbd("h"));
    toastEl.appendChild(makeText("to hide HUD"));
    toastEl.appendChild(makeDot());
    toastEl.appendChild(makeKbd("esc"));
    toastEl.appendChild(makeText("to cancel"));

    document.body.appendChild(toastEl);
  }

  document.body.appendChild(overlay);
  document.body.appendChild(outlineWrap);

  // ── skip list for hit-testing ────────────────────────────────────────────────
  const skipEls = new Set([
    document.body,
    document.documentElement,
    overlay,
    outlineWrap,
  ]);

  // ── State machine ─────────────────────────────────────────────────────────────
  // "wait"                 → waiting for first pointermove (don't hit-test at 0,0)
  // "run"                  → normal hover mode
  // "move-to-child-document" → hovering an iframe, disable overlay next tick
  // "complete"             → done
  let state = "wait";

  let pinned = null; // element locked by keyboard nav
  let currentEl = null; // element under cursor
  let currentTarget = null; // element currently outlined (mode-aware)
  let hudVisible = true;
  const navBack = [];
  const navFwd = [];
  const modeOrder = ["element", "container", "page"];
  let modeIdx = 0;

  function modeLabel() {
    return modeOrder[modeIdx] === "element"
      ? "Element"
      : modeOrder[modeIdx] === "container"
        ? "Container"
        : "Page";
  }

  function shortNodeLabel(el) {
    if (!el || !(el instanceof HTMLElement)) return "unknown";
    let label = el.tagName.toLowerCase();
    if (el.id) label += `#${el.id.slice(0, 24)}`;
    const classes = Array.from(el.classList).slice(0, 2);
    if (classes.length) label += `.${classes.join(".")}`;
    return label;
  }

  function pathParts(el) {
    if (!el) return [];
    const parts = [];
    let cur = el;
    while (
      cur &&
      cur instanceof HTMLElement &&
      cur !== document.body &&
      cur !== document.documentElement &&
      parts.length < 4
    ) {
      parts.unshift(shortNodeLabel(cur));
      cur = cur.parentElement;
    }
    if (cur === document.body || cur === document.documentElement)
      parts.unshift("body");
    return parts;
  }

  function accentFromElement(el) {
    // Subtle hue shift per element helps users perceive jumps while navigating.
    if (!el) {
      return {
        border: "#7c5cbf",
        fill: "rgba(124,92,191,0.06)",
        parent: "rgba(124,92,191,0.5)",
      };
    }
    const tag = el.tagName || "";
    const id = el.id || "";
    let depth = 0;
    let p = el.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      depth++;
      p = p.parentElement;
    }
    const siblingIndex =
      el.parentElement && el.parentElement.children
        ? Array.prototype.indexOf.call(el.parentElement.children, el)
        : 0;
    const seed = (tag.length * 19 + id.length * 11 + depth * 7 + siblingIndex * 5) % 18;
    const hue = 258 + seed - 9; // around original purple, softly shifted
    return {
      border: `hsl(${hue} 47% 52%)`,
      fill: `hsl(${hue} 47% 52% / 0.08)`,
      parent: `hsl(${hue} 45% 50% / 0.5)`,
    };
  }

  function applyAccent(targetEl) {
    const c = accentFromElement(targetEl);
    outline.style.borderColor = c.border;
    outline.style.background = c.fill;
    parentOutline.style.borderColor = c.parent;
  }

  function setOutlineRect(el, targetOutline) {
    if (!el) {
      targetOutline.style.opacity = "0";
      return;
    }
    const r = el.getBoundingClientRect();
    targetOutline.style.opacity = "1";
    targetOutline.style.translate = `${r.left}px ${r.top}px`;
    targetOutline.style.width = r.width + "px";
    targetOutline.style.height = r.height + "px";
  }

  function getHovered() {
    // elementsFromPoint includes overlay but we filter it via skipEls.
    // Also skip elements with a `slot` attribute — these are slotted light-DOM
    // children of shadow-host custom elements (e.g. Reddit's <a slot="full-post-link">
    // which is an invisible full-card click overlay). Skipping them lets the picker
    // land on the shadow host (e.g. <shreddit-post>) which is what the user wants.
    // The user can still navigate into slotted elements via ↓ keyboard navigation.
    return (
      document
        .elementsFromPoint(pos.x, pos.y)
        .find(
          (el) =>
            el instanceof HTMLElement &&
            !skipEls.has(el) &&
            !el.hasAttribute("slot"),
        ) ?? null
    );
  }

  function findContainerRoot(el) {
    const semantic = new Set([
      "MAIN",
      "SECTION",
      "ARTICLE",
      "ASIDE",
      "NAV",
      "HEADER",
      "FOOTER",
      "FORM",
    ]);
    let cur = el;
    let highest = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      highest = cur;
      if (semantic.has(cur.tagName)) return cur;
      cur = cur.parentElement;
    }
    return highest;
  }

  function resolveTarget(baseEl) {
    if (!baseEl) return null;
    if (modeOrder[modeIdx] === "page")
      return document.body ?? document.documentElement;
    if (modeOrder[modeIdx] === "container") return findContainerRoot(baseEl);
    return baseEl;
  }

  function updateHud(targetEl) {
    if (!infoEl) return;
    if (!targetEl || !hudVisible) {
      infoEl.style.opacity = "0";
      if (infoOverflowPill) infoOverflowPill.style.display = "none";
      return;
    }
    const parts = pathParts(targetEl);
    if (infoPathList) {
      infoPathList.replaceChildren();
      for (let i = 0; i < parts.length; i++) {
        if (i > 0) {
          const sep = document.createElement("li");
          sep.textContent = ">";
          sep.style.cssText = [
            "font-size:11px",
            "line-height:1.5",
            "color:rgba(0,0,0,0.38)",
            "padding:0 1px",
          ].join(";");
          sep.setAttribute("aria-hidden", "true");
          infoPathList.appendChild(sep);
        }
        const li = document.createElement("li");
        const hue = 262 + i * 11;
        li.textContent = parts[i];
        li.style.cssText = [
          "padding:1px 7px",
          "border-radius:5px",
          "font-size:11px",
          "line-height:1.5",
          `background:hsl(${hue} 100% 97%)`,
          `border:1px solid hsl(${hue} 78% 72% / 0.95)`,
          `color:hsl(${hue} 52% 34%)`,
        ].join(";");
        li.setAttribute("data-depth", String(i + 1));
        infoPathList.appendChild(li);
      }
    }

    const r = targetEl.getBoundingClientRect();
    if (infoMetaLine)
      infoMetaLine.textContent = `${modeLabel()} • ${shortNodeLabel(targetEl)} • ${Math.round(
        r.width,
      )}x${Math.round(r.height)}`;

    if (infoMainLine && infoPathList && infoOverflowPill) {
      const isOverflow = infoPathList.scrollWidth > infoMainLine.clientWidth + 1;
      infoOverflowPill.style.display = isOverflow ? "inline-block" : "none";
    }

    infoEl.style.opacity = "1";
  }

  function highlightEl(baseEl) {
    const target = resolveTarget(baseEl);
    currentEl = baseEl;
    currentTarget = target;
    if (!target) {
      setOutlineRect(null, outline);
      setOutlineRect(null, parentOutline);
      updateHud(null);
      return;
    }
    applyAccent(target);
    setOutlineRect(target, outline);
    if (modeOrder[modeIdx] === "page") {
      setOutlineRect(null, parentOutline);
    } else {
      setOutlineRect(findVisibleParent(target), parentOutline);
    }
    updateHud(target);
  }

  function findVisibleParent(el) {
    let p = el.parentElement;
    while (p) {
      if (
        p.checkVisibility() &&
        p.clientWidth > 0 &&
        p.clientHeight > 0 &&
        p !== document.body &&
        p !== document.documentElement
      )
        return p;
      p = p.parentElement;
    }
    return null;
  }

  function findVisibleChild(el) {
    let s = el.nextElementSibling;
    while (s) {
      if (
        s instanceof HTMLElement &&
        s.checkVisibility() &&
        s.clientWidth &&
        s.clientHeight
      )
        return s;
      s = s.nextElementSibling;
    }
    for (const c of el.children) {
      if (
        c instanceof HTMLElement &&
        c.checkVisibility() &&
        c.clientWidth &&
        c.clientHeight
      )
        return c;
    }
    return null;
  }

  function tick() {
    if (state === "complete") return;
    requestAnimationFrame(tick);
    if (state === "wait") {
      setOutlineRect(null, outline);
      setOutlineRect(null, parentOutline);
      updateHud(null);
      return;
    }
    if (state === "move-to-child-document") {
      setOutlineRect(null, outline);
      setOutlineRect(null, parentOutline);
      updateHud(null);
      overlay.style.pointerEvents = "none";
      state = "run";
      currentEl = null;
      currentTarget = null;
      return;
    }
    if (!document.hasFocus() || document.activeElement?.tagName === "IFRAME")
      window.focus();
    const el = pinned ?? getHovered();
    if (!el) {
      setOutlineRect(null, outline);
      setOutlineRect(null, parentOutline);
      updateHud(null);
      return;
    }
    if (
      modeOrder[modeIdx] !== "page" &&
      (el.tagName === "IFRAME" || el.tagName === "FRAME")
    ) {
      state = "move-to-child-document";
      return;
    }
    overlay.style.pointerEvents = "auto";
    highlightEl(el);
  }

  const onPointerMove = (e) => {
    pos.x = e.clientX;
    pos.y = e.clientY;
    if (state === "wait") state = "run"; // first move → activate picker
  };
  window.addEventListener("pointermove", onPointerMove);

  tick();

  return new Promise((resolve) => {
    let captureFx = null;
    let captureTimer = null;
    let isPicking = false;

    function cleanupCaptureFx() {
      if (captureTimer) {
        clearTimeout(captureTimer);
        captureTimer = null;
      }
      captureFx?.remove();
      captureFx = null;
      isPicking = false;
    }

    function playCaptureAnimation(el, done) {
      if (!(el instanceof HTMLElement)) {
        done();
        return;
      }

      cleanupCaptureFx();

      const rect = el.getBoundingClientRect();
      const accent = accentFromElement(el);
      const borderRadius = window.getComputedStyle(el).borderRadius || "8px";

      captureFx = document.createElement("div");
      captureFx.style.cssText =
        "position:fixed;inset:0;pointer-events:none;z-index:2147483647;overflow:hidden;";

      const box = document.createElement("div");
      box.style.cssText = [
        "position:absolute",
        `left:${rect.left}px`,
        `top:${rect.top}px`,
        `width:${rect.width}px`,
        `height:${rect.height}px`,
        "box-sizing:border-box",
        `border:2px solid ${accent.border}`,
        `background:${accent.fill}`,
        `border-radius:${borderRadius}`,
        "overflow:hidden",
        "opacity:0.95",
      ].join(";");

      const scanSheet = document.createElement("div");
      const sheetHeight = Math.max(56, Math.round(rect.height * 0.72));
      scanSheet.style.cssText = [
        "position:absolute",
        "left:0",
        `bottom:-${sheetHeight}px`,
        "width:100%",
        `height:${sheetHeight}px`,
        "pointer-events:none",
        "opacity:1",
        `background:linear-gradient(to top, ${accent.border}ff 0%, ${accent.border}d9 16%, ${accent.border}8a 38%, ${accent.border}52 58%, rgba(255,255,255,0.22) 70%, rgba(255,255,255,0) 100%)`,
        "box-shadow:0 0 24px rgba(124,92,191,0.34), 0 0 42px rgba(124,92,191,0.2)",
        "filter:blur(0.35px)",
        "transform:translateY(0)",
        "transition:transform .72s cubic-bezier(.2,.72,.18,1),opacity .72s ease",
      ].join(";");

      const scanEdge = document.createElement("div");
      scanEdge.style.cssText = [
        "position:absolute",
        "left:0",
        "bottom:0",
        "width:100%",
        "height:10px",
        `background:linear-gradient(to top, #ffffff, ${accent.border} 36%, ${accent.border}b8 72%, rgba(255,255,255,0) 100%)`,
        "box-shadow:0 0 20px rgba(124,92,191,0.44), 0 0 10px rgba(255,255,255,0.45)",
      ].join(";");
      scanSheet.appendChild(scanEdge);

      box.appendChild(scanSheet);
      captureFx.appendChild(box);
      document.body.appendChild(captureFx);

      requestAnimationFrame(() => {
        const travel = -(rect.height + sheetHeight + 12);
        scanSheet.style.transform = `translateY(${travel}px)`;
        scanSheet.style.opacity = "0.34";
      });

      captureTimer = setTimeout(() => {
        cleanupCaptureFx();
        done();
      }, 760);
    }

    function cleanup() {
      if (state === "complete") return;
      state = "complete";
      cleanupCaptureFx();
      overlay.remove();
      outlineWrap.remove();
      toastEl?.remove();
      infoEl?.remove();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("message", onMessage);
    }

    function finish(selector) {
      cleanup();
      childWindows.forEach((w) => w.postMessage("PENPOT_PICK_DONE", "*"));
      if (!isTop) window.parent.postMessage({ type: "PENPOT_PICK_DONE" }, "*");
      resolve(selector);
    }

    function pick() {
      if (isPicking) return;
      const el = currentTarget ?? resolveTarget(pinned ?? currentEl);
      if (!el) {
        finish(null);
        return;
      }
      const attr = "data-penpot-pick";
      const id = Date.now();
      el.setAttribute(attr, String(id));
      isPicking = true;
      playCaptureAnimation(el, () => {
        finish(`[${attr}="${id}"]`);
      });
    }

    // Click on window with capture — fires even when overlay has pointer-events:none
    function onClick(e) {
      e.stopPropagation();
      pick();
    }

    // Prevent page interactions while picker is active
    function onPointerDown(e) {
      if (state !== "complete") {
        e.preventDefault();
        e.stopPropagation();
      }
    }

    function onKey(e) {
      const cur = pinned ?? currentEl;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        finish(null);
      } else if (e.key === "Enter" && cur) {
        e.preventDefault();
        e.stopPropagation();
        pick();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        if (navFwd.length > 0) {
          navBack.push(pinned ?? currentEl);
          pinned = navFwd.pop();
          highlightEl(pinned);
        } else {
          const p = findVisibleParent(pinned ?? currentEl);
          if (p) {
            navBack.push(pinned ?? currentEl);
            pinned = p;
            highlightEl(pinned);
          }
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        if (navBack.length > 0) {
          navFwd.push(pinned ?? currentEl);
          pinned = navBack.pop();
          highlightEl(pinned);
        } else {
          const fc = (pinned ?? currentEl)?.children[0];
          if (fc instanceof HTMLElement) {
            const vc = findVisibleChild(fc);
            if (vc) {
              navFwd.push(pinned ?? currentEl);
              pinned = vc;
              highlightEl(pinned);
            }
          }
        }
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        e.stopPropagation();
        const sibling =
          e.key === "ArrowRight"
            ? (pinned ?? currentEl)?.nextElementSibling
            : (pinned ?? currentEl)?.previousElementSibling;
        if (sibling) {
          navBack.length = 0;
          navFwd.length = 0;
          pinned = sibling;
          highlightEl(pinned);
        }
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        e.stopPropagation();
        modeIdx = (modeIdx + 1) % modeOrder.length;
        navBack.length = 0;
        navFwd.length = 0;
        highlightEl(pinned ?? currentEl);
      } else if (e.key.toLowerCase() === "h") {
        e.preventDefault();
        e.stopPropagation();
        hudVisible = !hudVisible;
        updateHud(currentTarget ?? resolveTarget(pinned ?? currentEl));
      }
    }

    function onMessage(e) {
      if (state === "complete") return;
      if (e.data?.type === "PENPOT_PICK_DONE") {
        cleanup();
        childWindows.forEach((w) => {
          if (w !== e.source) w.postMessage("PENPOT_PICK_DONE", "*");
        });
        resolve(null);
      }
      if (e.data === "PENPOT_REGISTER") childWindows.push(e.source);
      if (e.data === "PENPOT_PICK_DONE") {
        cleanup();
        resolve(null);
      }
    }

    window.addEventListener("click", onClick, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("message", onMessage);

    if (!isTop) window.parent.postMessage("PENPOT_REGISTER", "*");
  });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONTENT SCRIPT: DOM → JSON capture (fully self-contained)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function captureElement(selector) {
  // ── Color ────────────────────────────────────────────────────────────────────
  function colorToHexA(str) {
    if (!str || str === "none" || str === "transparent") return null;
    try {
      const cvs = document.createElement("canvas");
      cvs.width = cvs.height = 1;
      const ctx = cvs.getContext("2d");
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = str;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      if (d[3] === 0) return null;
      const hex =
        "#" +
        [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, "0")).join("");
      return { hex, a: +(d[3] / 255).toFixed(3) };
    } catch {
      return null;
    }
  }

  // ── Font family mapping ───────────────────────────────────────────────────────
  // Maps CSS font-family values (may include quotes and fallbacks) to a clean
  // Penpot-compatible name. Google Fonts pass through unchanged; system fonts
  // and generic keywords are remapped to reliable equivalents available in Penpot.
  function mapFontFamily(css) {
    if (!css) return "Source Sans Pro";
    const first = css
      .split(",")[0]
      .trim()
      .replace(/^"|"$/g, "")
      .replace(/^'|'$/g, "");
    const key = first.toLowerCase();
    const SYSTEM = {
      "-apple-system": "Inter",
      blinkmacsystemfont: "Inter",
      "system-ui": "Inter",
      "ui-sans-serif": "Inter",
      "ui-serif": "Source Serif Pro",
      "ui-monospace": "Source Code Pro",
      "sans-serif": "Source Sans Pro",
      serif: "Source Serif Pro",
      monospace: "Source Code Pro",
      cursive: "Dancing Script",
      fantasy: "Pacifico",
      "segoe ui": "Inter",
      "helvetica neue": "Inter",
      helvetica: "Inter",
      arial: "Inter",
      "arial black": "Oswald",
      verdana: "Inter",
      tahoma: "Source Sans Pro",
      "trebuchet ms": "Source Sans Pro",
      calibri: "Source Sans Pro",
      candara: "Source Sans Pro",
      corbel: "Source Sans Pro",
      georgia: "Source Serif Pro",
      "times new roman": "Source Serif Pro",
      times: "Source Serif Pro",
      garamond: "Cormorant Garamond",
      palatino: "Source Serif Pro",
      "palatino linotype": "Source Serif Pro",
      "book antiqua": "Source Serif Pro",
      cambria: "Source Serif Pro",
      constantia: "Source Serif Pro",
      "courier new": "Source Code Pro",
      courier: "Source Code Pro",
      monaco: "Source Code Pro",
      menlo: "Source Code Pro",
      consolas: "Source Code Pro",
      "lucida console": "Source Code Pro",
      impact: "Oswald",
      "comic sans ms": "Caveat",
      symbol: "Source Sans Pro",
    };
    return SYSTEM[key] ?? (first || "Source Sans Pro");
  }

  // ── Split on top-level commas ────────────────────────────────────────────────
  function splitTopLevel(str) {
    const parts = [];
    let depth = 0,
      start = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "(" || ch === "[") depth++;
      else if (ch === ")" || ch === "]") depth--;
      else if (depth === 0 && ch === ",") {
        parts.push(str.slice(start, i).trim());
        start = i + 1;
      }
    }
    parts.push(str.slice(start).trim());
    return parts;
  }

  // ── Gradient helpers ─────────────────────────────────────────────────────────
  const TO_ANGLE = {
    "to top": 0,
    "to right": 90,
    "to bottom": 180,
    "to left": 270,
    "to top right": 45,
    "to right top": 45,
    "to bottom right": 135,
    "to right bottom": 135,
    "to bottom left": 225,
    "to left bottom": 225,
    "to top left": 315,
    "to left top": 315,
  };

  function cssAngleDeg(token) {
    if (token in TO_ANGLE) return TO_ANGLE[token];
    const deg = token.match(/^(-?[\d.]+)deg$/i);
    if (deg) return +deg[1];
    const turn = token.match(/^(-?[\d.]+)turn$/i);
    if (turn) return +turn[1] * 360;
    const rad = token.match(/^(-?[\d.]+)rad$/i);
    if (rad) return (+rad[1] * 180) / Math.PI;
    return null;
  }

  function gradientPoints(angleDeg) {
    const r = (angleDeg * Math.PI) / 180;
    return {
      startX: +(0.5 - 0.5 * Math.sin(r)).toFixed(4),
      startY: +(0.5 + 0.5 * Math.cos(r)).toFixed(4),
      endX: +(0.5 + 0.5 * Math.sin(r)).toFixed(4),
      endY: +(0.5 - 0.5 * Math.cos(r)).toFixed(4),
    };
  }

  function parseGradientStops(tokens) {
    const stops = [];
    for (const tok of tokens) {
      // tok = "rgba(0,0,0,0.5) 30%" or "#ff0000" or "red 0%"
      const posPct = tok.match(/\s+([\d.]+)%\s*$/);
      const pos = posPct ? +posPct[1] / 100 : null;
      const colorStr = posPct
        ? tok.slice(0, tok.lastIndexOf(posPct[0])).trim()
        : tok.trim();
      const c = colorToHexA(colorStr);
      if (c) stops.push({ color: c.hex, opacity: c.a, position: pos });
    }
    // Auto-distribute positions
    if (stops.length > 0) {
      if (stops[0].position === null) stops[0].position = 0;
      if (stops[stops.length - 1].position === null)
        stops[stops.length - 1].position = 1;
      // Fill in nulls by interpolation
      for (let i = 1; i < stops.length - 1; i++) {
        if (stops[i].position === null) {
          let lo = i - 1,
            hi = i + 1;
          while (hi < stops.length && stops[hi].position === null) hi++;
          const step = (stops[hi].position - stops[lo].position) / (hi - lo);
          stops[i].position = +(stops[lo].position + step * (i - lo)).toFixed(
            4,
          );
        }
      }
    }
    return stops;
  }

  function parseLinearGradient(content) {
    const parts = splitTopLevel(content);
    let angleDeg = 180; // default: to bottom
    let stopStart = 0;
    if (parts.length > 0) {
      const first = parts[0];
      const a = cssAngleDeg(first);
      if (a !== null) {
        angleDeg = a;
        stopStart = 1;
      } else if (first.startsWith("to ")) {
        angleDeg = TO_ANGLE[first] ?? 180;
        stopStart = 1;
      }
    }
    const stops = parseGradientStops(parts.slice(stopStart));
    if (!stops.length) return null;
    const { startX, startY, endX, endY } = gradientPoints(angleDeg);
    return {
      fillColorGradient: {
        type: "linear",
        startX,
        startY,
        endX,
        endY,
        width: 1,
        stops,
      },
      fillOpacity: 1,
    };
  }

  function parseRadialGradient(content) {
    const parts = splitTopLevel(content);
    // Skip "shape size at pos" descriptor
    let stopStart = 0;
    if (
      parts.length > 1 &&
      /^(circle|ellipse|closest|farthest|at\b)/.test(parts[0])
    )
      stopStart = 1;
    const stops = parseGradientStops(parts.slice(stopStart));
    if (!stops.length) return null;
    return {
      fillColorGradient: {
        type: "radial",
        startX: 0.5,
        startY: 0.5,
        endX: 1,
        endY: 0.5,
        width: 0.5,
        stops,
      },
      fillOpacity: 1,
    };
  }

  // ── Resolves the effective background color by walking up the DOM ancestors ───
  function resolveAncestorBgColor(el) {
    let node = el?.parentElement;
    while (node) {
      const bg = window.getComputedStyle(node).backgroundColor;
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
        return colorToHexA(bg);
      }
      node = node.parentElement;
    }
    return null;
  }

  // ── Fills ────────────────────────────────────────────────────────────────────
  function parseFills(st) {
    const fills = [];
    const bc = colorToHexA(st.backgroundColor);
    if (bc) fills.push({ fillColor: bc.hex, fillOpacity: bc.a });

    const bgImg = st.backgroundImage;
    if (bgImg && bgImg !== "none") {
      const layers = splitTopLevel(bgImg);
      for (const layer of layers.reverse()) {
        // CSS: last layer = bottom
        const t = layer.trim();
        const lgi = t.match(/^(?:-webkit-)?linear-gradient\(([\s\S]+)\)$/);
        if (lgi) {
          const f = parseLinearGradient(lgi[1]);
          if (f) fills.push(f);
          continue;
        }
        const rgi = t.match(/^(?:-webkit-)?radial-gradient\(([\s\S]+)\)$/);
        if (rgi) {
          const f = parseRadialGradient(rgi[1]);
          if (f) fills.push(f);
        }
        // url() handled separately via imgFills
      }
    }
    return fills;
  }

  function parseImgFills(st) {
    const bgImg = st.backgroundImage;
    if (!bgImg || bgImg === "none") return [];
    const fills = [];
    const layers = splitTopLevel(bgImg);
    const sizeList = splitTopLevel(st.backgroundSize || "auto");
    const posList = splitTopLevel(st.backgroundPosition || "0% 0%");
    const repList = splitTopLevel(st.backgroundRepeat || "repeat");
    layers.forEach((layer, i) => {
      const m = layer.trim().match(/^url\(["']?([^"')]+)["']?\)$/);
      if (m) {
        fills.push({
          url: m[1],
          size: (sizeList[i] || sizeList[0] || "auto").trim(),
          position: (posList[i] || posList[0] || "0% 0%").trim(),
          repeat: (repList[i] || repList[0] || "repeat").trim(),
        });
      }
    });
    return fills;
  }

  // ── Strokes ──────────────────────────────────────────────────────────────────
  function parseBorderSide(width, style, color) {
    if (!style || style === "none" || !width) return null;
    const c = colorToHexA(color);
    if (!c) return null;
    const w = parseFloat(width) || 0;
    if (w <= 0) return null;
    const styleMap = {
      dashed: "dashed",
      dotted: "dotted",
      double: "dashed",
      solid: "solid",
    };
    return {
      strokeColor: c.hex,
      strokeOpacity: c.a,
      strokeWidth: w,
      strokePosition: "inner",
      strokeStyle: styleMap[style] ?? "solid",
    };
  }

  function parseStrokes(st) {
    const strokes = [];
    const sides = [
      [st.borderTopWidth, st.borderTopStyle, st.borderTopColor],
      [st.borderRightWidth, st.borderRightStyle, st.borderRightColor],
      [st.borderBottomWidth, st.borderBottomStyle, st.borderBottomColor],
      [st.borderLeftWidth, st.borderLeftStyle, st.borderLeftColor],
    ];
    // Emit all distinct border descriptors (deduplicate by color+width+style)
    const seen = new Set();
    for (const [w, s, c] of sides) {
      const stroke = parseBorderSide(w, s, c);
      if (!stroke) continue;
      const key = `${stroke.strokeColor}|${stroke.strokeWidth}|${stroke.strokeStyle}`;
      if (!seen.has(key)) {
        seen.add(key);
        strokes.push(stroke);
      }
    }

    const outline = st.outlineWidth;
    const outlineStyle = st.outlineStyle;
    const outlineColor = st.outlineColor;
    if (parseFloat(outline) > 0 && outlineStyle !== "none") {
      const s = parseBorderSide(outline, outlineStyle, outlineColor);
      if (s) strokes.push({ ...s, strokePosition: "outer" });
    }
    return strokes;
  }

  // ── Text stroke (-webkit-text-stroke) ────────────────────────────────────────
  function parseTextStroke(st) {
    const wts = st.webkitTextStrokeWidth || st.textStrokeWidth || "";
    const wtsColor = st.webkitTextStrokeColor || st.textStrokeColor || "";
    const w = parseFloat(wts) || 0;
    if (w <= 0) return null;
    const c = colorToHexA(wtsColor) ?? { hex: "#000000", a: 1 };
    return {
      strokeColor: c.hex,
      strokeOpacity: c.a,
      strokeWidth: w,
      strokePosition: "center",
      strokeStyle: "solid",
    };
  }

  // ── Shadows ──────────────────────────────────────────────────────────────────
  function parseShadowList(str) {
    if (!str || str === "none") return [];
    const shadows = [];
    const parts = splitTopLevel(str);
    for (const part of parts) {
      const p = part.trim();
      if (!p || p === "none") continue;
      const isInset = p.includes("inset");
      let s = p.replace("inset", "").trim();
      // Extract color token
      const colorMatch = s.match(/rgba?\([^)]+\)|#[0-9a-fA-F]{3,8}/);
      let colorStr = "";
      if (colorMatch) {
        colorStr = colorMatch[0];
        s = s.replace(colorStr, "").trim();
      }
      const nums = s.split(/\s+/).map((n) => parseFloat(n) || 0);
      const c = colorToHexA(colorStr) ?? { hex: "#000000", a: 0.25 };
      shadows.push({
        type: isInset ? "inset" : "outset",
        offsetX: nums[0] ?? 0,
        offsetY: nums[1] ?? 0,
        blur: nums[2] ?? 0,
        spread: nums[3] ?? 0,
        hex: c.hex,
        a: c.a,
      });
    }
    return shadows;
  }

  // ── Border radius ────────────────────────────────────────────────────────────
  function parseBorderRadius(st) {
    const tl = parseFloat(st.borderTopLeftRadius) || 0;
    const tr = parseFloat(st.borderTopRightRadius) || 0;
    const br = parseFloat(st.borderBottomRightRadius) || 0;
    const bl = parseFloat(st.borderBottomLeftRadius) || 0;
    if (!tl && !tr && !br && !bl) return null;
    if (tl === tr && tr === br && br === bl) return { all: tl };
    return { tl, tr, br, bl };
  }

  // ── Blur ─────────────────────────────────────────────────────────────────────
  function parseBlur(st) {
    const m = (st.filter || "").match(/blur\(([\d.]+)px\)/);
    return m ? parseFloat(m[1]) : null;
  }

  // ── CSS filters (brightness/contrast/saturate/hue-rotate/etc.) ───────────────
  function parseCssFilters(st) {
    const filter = st.filter || "";
    if (!filter || filter === "none") return null;
    const result = {};
    const fns = {
      brightness: 1,
      contrast: 1,
      saturate: 1,
      grayscale: 0,
      invert: 0,
      sepia: 0,
    };
    for (const [fn, def] of Object.entries(fns)) {
      const re = new RegExp(`${fn}\\(([\\d.]+)%?\\)`);
      const m = filter.match(re);
      if (m) {
        let v = parseFloat(m[1]);
        if (m[0].includes("%")) v /= 100;
        if (+v.toFixed(4) !== def) result[fn] = +v.toFixed(4);
      }
    }
    const hue = filter.match(/hue-rotate\(([-\d.]+)(?:deg)?\)/);
    if (hue) result.hueRotate = parseFloat(hue[1]);
    return Object.keys(result).length ? result : null;
  }

  // ── Backdrop-filter blur ──────────────────────────────────────────────────────
  function parseBackdropFilter(st) {
    const bdf = st.backdropFilter || st.webkitBackdropFilter || "";
    const m = bdf.match(/blur\(([\d.]+)px\)/);
    return m ? parseFloat(m[1]) : null;
  }

  // ── CSS filter: drop-shadow() → shadows ───────────────────────────────────────
  function parseFilterDropShadows(st) {
    const filter = st.filter || "";
    if (!filter || filter === "none") return [];
    const shadows = [];
    // Extract drop-shadow(…) accounting for nested parens (e.g. rgba())
    let i = 0;
    while (i < filter.length) {
      const idx = filter.indexOf("drop-shadow(", i);
      if (idx === -1) break;
      // Find matching close paren
      let depth = 0,
        start = idx + 12,
        end = start;
      for (let j = idx + 11; j < filter.length; j++) {
        if (filter[j] === "(") depth++;
        else if (filter[j] === ")") {
          if (depth === 0) {
            end = j;
            break;
          }
          depth--;
        }
      }
      const inner = filter.slice(start, end).trim();
      i = end + 1;
      // Parse inner: may be "color offsetX offsetY blur" or "offsetX offsetY blur color"
      const parts = inner.split(/\s+(?![^(]*\))/); // split on spaces outside parens
      let colorStr = "";
      const nums = [];
      for (const p of parts) {
        const n = parseFloat(p);
        if (!isNaN(n) && p.match(/^-?[\d.]+/)) {
          nums.push(n);
        } else {
          colorStr = colorStr || p;
        }
      }
      const c = colorToHexA(colorStr) ?? { hex: "#000000", a: 0.25 };
      shadows.push({
        type: "outset",
        offsetX: nums[0] ?? 0,
        offsetY: nums[1] ?? 0,
        blur: nums[2] ?? 0,
        spread: 0,
        hex: c.hex,
        a: c.a,
      });
    }
    return shadows;
  }

  // ── Rotation ─────────────────────────────────────────────────────────────────
  function parseRotation(st) {
    const tf = st.transform || "";
    if (!tf || tf === "none") return 0;
    // matrix(a, b, c, d, tx, ty)
    const m2d = tf.match(/matrix\(([^)]+)\)/);
    if (m2d) {
      const [a, b] = m2d[1].split(",").map(Number);
      const deg = -Math.round(Math.atan2(b, a) * (180 / Math.PI));
      return deg !== 0 ? deg : 0;
    }
    // matrix3d(…) — extract 2D rotation from elements [0] and [1]
    const m3d = tf.match(/matrix3d\(([^)]+)\)/);
    if (m3d) {
      const vals = m3d[1].split(",").map(Number);
      const deg = -Math.round(Math.atan2(vals[1], vals[0]) * (180 / Math.PI));
      return deg !== 0 ? deg : 0;
    }
    // rotate(Xdeg|Xrad|Xturn) or rotateZ(…)
    const rot = tf.match(/rotate(?:Z)?\(([-\d.]+)(deg|rad|turn)?\)/);
    if (rot) {
      let val = parseFloat(rot[1]);
      const unit = rot[2] || "deg";
      if (unit === "rad") val = (val * 180) / Math.PI;
      else if (unit === "turn") val = val * 360;
      return -Math.round(val) || 0;
    }
    return 0;
  }

  // ── Layout detection ─────────────────────────────────────────────────────────
  function parseLayout(el, st) {
    const disp = st.display;
    const isFlex = disp === "flex" || disp === "inline-flex";
    const isGrid = disp === "grid" || disp === "inline-grid";
    if (!isFlex && !isGrid) return null;

    let pTop = parseFloat(st.paddingTop) || 0;
    let pRight = parseFloat(st.paddingRight) || 0;
    let pBottom = parseFloat(st.paddingBottom) || 0;
    let pLeft = parseFloat(st.paddingLeft) || 0;

    // ── scrollbar-gutter: stable compensation ────────────────────────────────
    // When scrollbar-gutter reserves space, the effective padding must absorb it
    if (
      (st.scrollbarGutter || "").includes("stable") &&
      el instanceof HTMLElement
    ) {
      const borderLeft = parseFloat(st.borderLeftWidth) || 0;
      const borderRight = parseFloat(st.borderRightWidth) || 0;
      const gutterWidth =
        el.offsetWidth - el.clientWidth - borderLeft - borderRight;
      if (gutterWidth > 0) {
        const isBoth = (st.scrollbarGutter || "").includes("both");
        if ((st.direction || "ltr") === "rtl") {
          pLeft += gutterWidth;
          if (isBoth) pRight += gutterWidth;
        } else {
          pRight += gutterWidth;
          if (isBoth) pLeft += gutterWidth;
        }
      }
    }

    // Horizontal/vertical sizing for the frame itself
    const cw = st.width;
    const ch = st.height;
    const isHug =
      disp === "inline-flex" ||
      disp === "inline-grid" ||
      cw === "fit-content" ||
      cw === "max-content" ||
      cw === "min-content";
    const isVHug =
      ch === "fit-content" || ch === "max-content" || ch === "min-content";

    if (isFlex) {
      const raw = st.flexDirection || "row";
      const dirMap = {
        row: "row",
        "row-reverse": "row-reverse",
        column: "column",
        "column-reverse": "column-reverse",
      };
      // CSS "normal" resolves to "stretch" for align-items, "flex-start" for justify/align-content
      const normFlex = (v, def) => (!v || v === "normal" ? def : v);
      return {
        type: "flex",
        direction: dirMap[raw] ?? "row",
        wrap: st.flexWrap === "wrap" ? "wrap" : "nowrap",
        alignItems: normFlex(st.alignItems, "stretch"),
        alignContent: normFlex(st.alignContent, "flex-start"),
        justifyContent: normFlex(st.justifyContent, "flex-start"),
        rowGap: parseFloat(st.rowGap) || 0,
        columnGap: parseFloat(st.columnGap) || 0,
        paddingTop: pTop,
        paddingRight: pRight,
        paddingBottom: pBottom,
        paddingLeft: pLeft,
        horizontalSizing: isHug ? "auto" : "fix",
        verticalSizing: isVHug ? "auto" : "fix",
      };
    }

    if (isGrid) {
      const parseTrack = (tmpl) =>
        (tmpl || "")
          .split(/\s+/)
          .filter(Boolean)
          .map((v) => {
            const px = parseFloat(v);
            if (!isNaN(px) && v.endsWith("px"))
              return { type: "fixed", value: px };
            if (v.endsWith("fr")) return { type: "flex", value: parseFloat(v) };
            return { type: "auto", value: 1 };
          });

      return {
        type: "grid",
        rows: parseTrack(st.gridTemplateRows),
        columns: parseTrack(st.gridTemplateColumns),
        rowGap: parseFloat(st.rowGap) || 0,
        columnGap: parseFloat(st.columnGap) || 0,
        alignItems: st.alignItems || "start",
        justifyItems: st.justifyItems || "start",
        paddingTop: pTop,
        paddingRight: pRight,
        paddingBottom: pBottom,
        paddingLeft: pLeft,
      };
    }
    return null;
  }

  // ── Layout child properties ──────────────────────────────────────────────────
  function parseLayoutChild(el, st, parentSt) {
    if (!parentSt) return null;
    const parentDisp = parentSt.display;
    const inFlex = parentDisp === "flex" || parentDisp === "inline-flex";
    const inGrid = parentDisp === "grid" || parentDisp === "inline-grid";
    if (!inFlex && !inGrid) return null;

    const lc = {};
    const pos = st.position;
    if (pos === "absolute" || pos === "fixed") {
      lc.absolute = true;
      return lc;
    }

    // Sizing
    const w = st.width,
      h = st.height;
    const flexGrow = parseFloat(st.flexGrow) || 0;
    const hugW =
      w === "fit-content" ||
      w === "max-content" ||
      w === "min-content" ||
      w === "auto";
    const hugH =
      h === "fit-content" ||
      h === "max-content" ||
      h === "min-content" ||
      h === "auto";

    if (inFlex) {
      const dir = parentSt.flexDirection || "row";
      const isRow = dir === "row" || dir === "row-reverse";
      // Main axis
      if (isRow) {
        lc.horizontalSizing = flexGrow > 0 ? "fill" : hugW ? "auto" : "fix";
        lc.verticalSizing =
          st.alignSelf === "stretch" ? "fill" : hugH ? "auto" : "fix";
      } else {
        lc.horizontalSizing =
          st.alignSelf === "stretch" ? "fill" : hugW ? "auto" : "fix";
        lc.verticalSizing = flexGrow > 0 ? "fill" : hugH ? "auto" : "fix";
      }
      const as = st.alignSelf;
      if (as && as !== "auto" && as !== "normal") lc.alignSelf = as;
    }

    if (inGrid) {
      const col = parseInt(st.gridColumnStart, 10);
      const row = parseInt(st.gridRowStart, 10);
      const colEnd = parseInt(st.gridColumnEnd, 10);
      const rowEnd = parseInt(st.gridRowEnd, 10);
      if (!isNaN(col) && col > 0) lc.column = col - 1;
      if (!isNaN(row) && row > 0) lc.row = row - 1;
      if (!isNaN(colEnd) && colEnd > col) lc.columnSpan = colEnd - col;
      if (!isNaN(rowEnd) && rowEnd > row) lc.rowSpan = rowEnd - row;
    }

    // Margins (CSS margin on flex/grid children maps to Penpot layoutChild margin properties)
    const mt = parseFloat(st.marginTop) || 0;
    const mr = parseFloat(st.marginRight) || 0;
    const mb = parseFloat(st.marginBottom) || 0;
    const ml = parseFloat(st.marginLeft) || 0;
    if (mt) lc.topMargin = mt;
    if (mr) lc.rightMargin = mr;
    if (mb) lc.bottomMargin = mb;
    if (ml) lc.leftMargin = ml;

    return Object.keys(lc).length ? lc : null;
  }

  // ── Resolve text color (handles background-clip: text gradient text) ─────────
  // Returns { hex, a } for solid colors. For gradient text, also returns textFill.
  function resolveTextColor(cst) {
    const raw = colorToHexA(cst.color);
    if (raw) return { color: raw, textFill: null };
    const clip = cst.backgroundClip || cst.webkitBackgroundClip || "";
    if (clip === "text") {
      const fills = parseFills(cst);
      if (fills.length) {
        const f = fills[0];
        if (f.fillColorGradient?.stops?.length) {
          const stop = f.fillColorGradient.stops[0];
          return { color: { hex: stop.color, a: stop.opacity }, textFill: f };
        }
        if (f.fillColor)
          return {
            color: { hex: f.fillColor, a: f.fillOpacity ?? 1 },
            textFill: f,
          };
      }
    }
    return { color: { hex: "#000000", a: 1 }, textFill: null };
  }

  // ── Text node capture ────────────────────────────────────────────────────────
  function captureTextNodes(el, st, elRect) {
    const texts = [];
    const scrollLeft = window.scrollX;
    const scrollTop = window.scrollY;

    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const content = node.textContent.replace(/\s+/g, " ").trim();
      if (!content) continue;

      // Get bounding rect via Range
      const range = document.createRange();
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (!r.width && !r.height) continue;

      const c = resolveTextColor(st);
      const lh = parseFloat(st.lineHeight);
      const fs = parseFloat(st.fontSize) || 14;
      const lineHeightRatio = isNaN(lh) ? 1.2 : +(lh / fs).toFixed(3);
      const ls = parseFloat(st.letterSpacing) || 0;

      const textStroke = parseTextStroke(st);
      texts.push({
        content,
        x: r.left + scrollLeft - elRect.left,
        y: r.top + scrollTop - elRect.top,
        w: r.width || elRect.width,
        h: r.height || fs * lineHeightRatio,
        fontFamily: mapFontFamily(st.fontFamily),
        fontSize: fs,
        fontWeight: st.fontWeight,
        fontStyle: st.fontStyle || "normal",
        color: c.color.hex,
        colorOpacity: c.color.a,
        ...(c.textFill ? { textFill: c.textFill } : {}),
        lineHeight: lineHeightRatio,
        letterSpacing: ls,
        textDecoration: st.textDecorationLine || st.textDecoration || "none",
        textTransform: st.textTransform || "none",
        textAlign: st.textAlign || "left",
        textShadows: parseShadowList(st.textShadow),
        whiteSpace: st.whiteSpace || "normal",
        textStrokes: textStroke ? [textStroke] : [],
        ...(st.textOverflow && st.textOverflow !== "clip"
          ? { textOverflow: st.textOverflow }
          : {}),
        ...(st.wordBreak && st.wordBreak !== "normal"
          ? { wordBreak: st.wordBreak }
          : {}),
        ...(parseInt(st.webkitLineClamp, 10) > 0
          ? { lineClamp: parseInt(st.webkitLineClamp, 10) }
          : {}),
      });
    }
    return texts;
  }

  // ── Inline-text aggregation from passthrough children ────────────────────────
  // Collect inline text nodes from direct children that are display:inline spans
  function collectInlineTexts(el, elRect) {
    const scrollLeft = window.scrollX;
    const scrollTop = window.scrollY;
    const texts = [];

    for (const child of el.children) {
      const cst = window.getComputedStyle(child);
      const disp = cst.display;
      if (disp !== "inline" && disp !== "inline-block") continue;
      // Skip inline children with box decoration — they will be captured as
      // proper frame nodes (pill badges, tags, styled pills) by walk().
      if (hasBoxDecoration(cst)) continue;

      for (const node of child.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE) continue;
        const content = node.textContent.replace(/\s+/g, " ").trim();
        if (!content) continue;

        const range = document.createRange();
        range.selectNodeContents(node);
        const r = range.getBoundingClientRect();
        if (!r.width && !r.height) continue;

        const c = resolveTextColor(cst);
        const fs = parseFloat(cst.fontSize) || 14;
        const lh = parseFloat(cst.lineHeight);
        const lineHeightRatio = isNaN(lh) ? 1.2 : +(lh / fs).toFixed(3);

        texts.push({
          content,
          x: r.left + scrollLeft - elRect.left,
          y: r.top + scrollTop - elRect.top,
          w: r.width || 10,
          h: r.height || fs * lineHeightRatio,
          fontFamily: mapFontFamily(cst.fontFamily),
          fontSize: fs,
          fontWeight: cst.fontWeight,
          fontStyle: cst.fontStyle || "normal",
          color: c.color.hex,
          colorOpacity: c.color.a,
          ...(c.textFill ? { textFill: c.textFill } : {}),
          lineHeight: lineHeightRatio,
          letterSpacing: parseFloat(cst.letterSpacing) || 0,
          textDecoration:
            cst.textDecorationLine || cst.textDecoration || "none",
          textTransform: cst.textTransform || "none",
          textAlign: cst.textAlign || "left",
        });
      }
    }
    return texts;
  }

  // ── Merge mixed text runs ────────────────────────────────────────────────────
  function mergeTextRuns(el, st, elRect, rawTexts) {
    if (rawTexts.length <= 1) return rawTexts;

    // Check if the element has block-level children that will be captured as
    // separate child frames. If so, merging inline texts into a full-rect text
    // block would overlap with those child frames. Return individual texts with
    // their real bounding-rect positions instead.
    for (const child of el.children) {
      const cst = window.getComputedStyle(child);
      const d = cst.display;
      if (
        d !== "inline" &&
        d !== "inline-block" &&
        d !== "contents" &&
        d !== "none"
      ) {
        return rawTexts;
      }
    }

    const fullText = (el.innerText || "")
      .replace(/\s*\n\s*/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!fullText) return rawTexts;

    const sorted = [...rawTexts].sort((a, b) => a.y - b.y || a.x - b.x);
    const runs = [];
    let cursor = 0;
    for (const t of sorted) {
      const needle = t.content.replace(/\s+/g, " ").trim();
      if (!needle) continue;
      const pos = fullText.indexOf(needle, cursor);
      if (pos === -1) continue;
      runs.push({
        start: pos,
        end: pos + needle.length,
        fontFamily: t.fontFamily,
        fontSize: t.fontSize,
        fontWeight: t.fontWeight,
        fontStyle: t.fontStyle,
        color: t.color,
        colorOpacity: t.colorOpacity,
        textDecoration: t.textDecoration,
        textTransform: t.textTransform,
        letterSpacing: t.letterSpacing,
      });
      cursor = pos + needle.length;
    }

    const base = sorted[0];
    const c = resolveTextColor(st);
    const fs = parseFloat(st.fontSize) || 14;
    const lh = parseFloat(st.lineHeight);
    const lineHeightRatio = isNaN(lh) ? 1.2 : +(lh / fs).toFixed(3);

    return [
      {
        content: fullText,
        x: 0,
        y: 0,
        w: elRect.width,
        h: elRect.height,
        fontFamily: base.fontFamily ?? mapFontFamily(st.fontFamily),
        fontSize: base.fontSize ?? fs,
        fontWeight: base.fontWeight ?? st.fontWeight,
        fontStyle: base.fontStyle ?? (st.fontStyle || "normal"),
        color: c.color.hex,
        colorOpacity: c.color.a,
        ...(c.textFill ? { textFill: c.textFill } : {}),
        lineHeight: lineHeightRatio,
        letterSpacing: parseFloat(st.letterSpacing) || 0,
        textDecoration: st.textDecorationLine || st.textDecoration || "none",
        textTransform: st.textTransform || "none",
        textAlign: st.textAlign || "left",
        textShadows: parseShadowList(st.textShadow),
        whiteSpace: st.whiteSpace || "normal",
        ...(() => {
          const ts = parseTextStroke(st);
          return ts ? { textStrokes: [ts] } : {};
        })(),
        ...(st.textOverflow && st.textOverflow !== "clip"
          ? { textOverflow: st.textOverflow }
          : {}),
        ...(st.wordBreak && st.wordBreak !== "normal"
          ? { wordBreak: st.wordBreak }
          : {}),
        ...(parseInt(st.webkitLineClamp, 10) > 0
          ? { lineClamp: parseInt(st.webkitLineClamp, 10) }
          : {}),
        ...(runs.length > 1 ? { runs } : {}),
      },
    ];
  }

  // ── Should skip element ──────────────────────────────────────────────────────
  const SKIP_TAGS = new Set([
    "script",
    "style",
    "meta",
    "link",
    "noscript",
    "head",
    "template",
  ]);
  function shouldSkip(el, st) {
    if (!el || !(el instanceof Element)) return true;
    if (SKIP_TAGS.has(el.tagName.toLowerCase())) return true;
    if (st.display === "none") return true;
    if (st.visibility === "hidden" || st.visibility === "collapse") return true;
    // Skip opacity:0 elements that are absolutely/fixed positioned or only-child
    if (st.opacity === "0") {
      const pos = st.position;
      const isAbsOrFixed = pos === "absolute" || pos === "fixed";
      const isOnlyChild =
        !!el.parentElement && el.parentElement.childElementCount === 1;
      if (isAbsOrFixed || isOnlyChild) return true;
    }
    const rect = el.getBoundingClientRect();
    // display:contents has no layout box — getBoundingClientRect() returns 0×0
    // but the element may still contribute text/children, so never skip it on size.
    if (st.display === "contents") return false;
    // <img> inside <picture> may have width:0;height:0 via framework CSS (e.g. Plasmic
    // __wab_img) while carrying the real image src — never skip these on size alone.
    if (
      el instanceof HTMLImageElement &&
      el.parentElement?.tagName === "PICTURE"
    )
      return false;
    // Skip elements with zero area: OR logic (either dimension zero) for abs/fixed, AND for flow
    const pos = st.position;
    const isAbsOrFixed = pos === "absolute" || pos === "fixed";
    const parentDisp = el.parentElement
      ? window.getComputedStyle(el.parentElement).display
      : "";
    const isBlockParent =
      parentDisp === "block" || parentDisp === "inline-block";
    if (
      (rect.width === 0 || rect.height === 0) &&
      (isAbsOrFixed || isBlockParent)
    )
      return true;
    if (rect.width === 0 && rect.height === 0 && !(el instanceof SVGElement)) {
      // Custom elements (tag name contains a hyphen) or elements with shadow DOM may have
      // 0×0 rect themselves but render visible content inside — never skip these.
      if (el.shadowRoot || el.tagName.includes("-")) return false;
      return true;
    }
    return false;
  }

  // ── Zero-transform check: pseudo visually hidden via scale(0) etc. ─────────────
  const ZERO_TRANSFORMS = new Set([
    "matrix(0, 0, 0, 1, 0, 0)",
    "matrix(0, 0, 0, 0, 0, 0)",
    "scaleX(0)",
    "scale(0)",
    "scaleY(0)",
  ]);
  function isZeroTransform(st) {
    return (
      ZERO_TRANSFORMS.has(st.transform || "") &&
      (st.position === "absolute" || st.position === "fixed")
    );
  }

  // ── SVG serializer: inlines <symbol> defs referenced by <use> elements ─────────

  function serializeSvgWithDefs(svgEl) {
    const uses = svgEl.querySelectorAll("use");

    let raw = svgEl.outerHTML;

    if (uses.length) {
      const extraDefs = new Map(); // id → element outerHTML
      for (const useEl of uses) {
        const ref =
          useEl.getAttribute("href") || useEl.getAttribute("xlink:href") || "";
        const id = ref.startsWith("#") ? ref.slice(1) : null;
        if (!id || extraDefs.has(id)) continue;
        const refEl = document.getElementById(id);
        if (!refEl) continue;
        if (["symbol", "g", "svg"].includes(refEl.tagName.toLowerCase())) {
          extraDefs.set(id, refEl.outerHTML);
        }
      }
      if (extraDefs.size) {
        const defsHtml = `<defs>${[...extraDefs.values()].join("")}</defs>`;
        const insertAt = raw.indexOf(">") + 1;
        raw = raw.slice(0, insertAt) + defsHtml + raw.slice(insertAt);
      }
    }

    // Resolve currentColor → actual hex so Penpot renders the right color.
    // currentColor inherits from the CSS `color` property of the element.
    if (raw.includes("currentColor") || raw.includes("currentcolor")) {
      const computedColor = window.getComputedStyle(svgEl).color;
      const colorHex = colorToHexA(computedColor);
      if (colorHex) {
        raw = raw.replace(/currentColor/gi, colorHex.hex);
      }
    }

    return raw;
  }

  // ── Pseudo-element capture ───────────────────────────────────────────────────
  function capturePseudo(el, pseudo) {
    const cs = window.getComputedStyle(el, pseudo);
    const content = cs.content;
    if (!content || content === "none") return null;
    if (cs.display === "none") return null;
    if (isZeroTransform(cs)) return null;

    const w = parseFloat(cs.width) || 0;
    const h = parseFloat(cs.height) || 0;
    if (w < 1 && h < 1) return null;

    // Empty-content pseudos ("" or '') are visual-only (background fills, borders)
    const isEmptyContent =
      content === '""' || content === "''" || content === "normal";
    if (isEmptyContent) {
      const hasFill =
        cs.backgroundColor !== "rgba(0, 0, 0, 0)" &&
        cs.backgroundColor !== "transparent";
      const hasBgImage = cs.backgroundImage && cs.backgroundImage !== "none";
      const hasBorder =
        parseFloat(cs.borderTopWidth) > 0 ||
        parseFloat(cs.borderRightWidth) > 0 ||
        parseFloat(cs.borderBottomWidth) > 0 ||
        parseFloat(cs.borderLeftWidth) > 0;
      if (!hasFill && !hasBgImage && !hasBorder) return null;
    }

    // Position: try to parse top/left for absolutely-positioned pseudos
    const pos = cs.position;
    let x = 0,
      y = 0;
    if (pos === "absolute" || pos === "fixed") {
      const parsedLeft = parseFloat(cs.left);
      const parsedTop = parseFloat(cs.top);
      if (!isNaN(parsedLeft)) x = parsedLeft;
      if (!isNaN(parsedTop)) y = parsedTop;
    }

    const node = {
      kind: "frame",
      name: pseudo.replace(/::/g, "") + "-pseudo",
      x,
      y,
      w: Math.max(1, w),
      h: Math.max(1, h),
    };

    const fills = parseFills(cs);
    if (fills.length) node.fills = fills;
    const strokes = parseStrokes(cs);
    if (strokes.length) node.strokes = strokes;
    const shadows = parseShadowList(cs.boxShadow);
    if (shadows.length) node.shadows = shadows;
    const br = parseBorderRadius(cs);
    if (br) node.borderRadius = br;
    const opacity = parseFloat(cs.opacity);
    if (!isNaN(opacity) && opacity < 1) node.opacity = +opacity.toFixed(3);

    // Text content (e.g. content: "·")
    const raw = content.replace(/^["']|["']$/g, "").replace(/\\A/g, "\n");
    if (raw && raw !== "none") {
      const c = colorToHexA(cs.color) ?? { hex: "#000000", a: 1 };
      const fs = parseFloat(cs.fontSize) || 14;
      const lh = parseFloat(cs.lineHeight);
      node.texts = [
        {
          content: raw,
          x: 0,
          y: 0,
          w: Math.max(1, w),
          h: Math.max(1, h),
          fontFamily: mapFontFamily(cs.fontFamily),
          fontSize: fs,
          fontWeight: cs.fontWeight || "400",
          fontStyle: cs.fontStyle || "normal",
          color: c.hex,
          colorOpacity: c.a,
          lineHeight: isNaN(lh) ? 1.2 : +(lh / fs).toFixed(3),
          letterSpacing: parseFloat(cs.letterSpacing) || 0,
          textAlign: cs.textAlign || "left",
          textDecoration: cs.textDecorationLine || "none",
          textTransform: cs.textTransform || "none",
        },
      ];
    }

    return node;
  }

  // ── Helper: inline element with visible box decoration ──────────────────────
  // Inline elements that have background, border, or border-radius should be
  // captured as proper frame nodes (not merged as text runs) so their visual
  // styling (pill badges, tag chips, styled links) is preserved.
  function hasBoxDecoration(cst) {
    const bg = cst.backgroundColor;
    if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return true;
    if (cst.backgroundImage && cst.backgroundImage !== "none") return true;
    const bw =
      parseFloat(cst.borderTopWidth) +
      parseFloat(cst.borderRightWidth) +
      parseFloat(cst.borderBottomWidth) +
      parseFloat(cst.borderLeftWidth);
    if (bw > 0) return true;
    const br = cst.borderRadius;
    if (br && br !== "0px" && br !== "0") return true;
    return false;
  }

  // ── Main walk ────────────────────────────────────────────────────────────────
  const scrollLeft = window.scrollX;
  const scrollTop = window.scrollY;

  // Tracks elements already walked to prevent double-capturing when both the
  // shadow DOM slot projection path AND the direct light DOM walk path would
  // otherwise visit the same element (e.g. slotted children of web components).
  const walkedElements = new WeakSet();

  function walk(el, parentAbsLeft, parentAbsTop, parentSt) {
    if (!(el instanceof Element)) return null;
    // <br> elements have no visual box — skip them
    if (el instanceof HTMLBRElement) return null;
    // Prevent double-walking (e.g. shadow DOM slot projection + direct light DOM walk)
    if (walkedElements.has(el)) return null;
    walkedElements.add(el);
    const st = window.getComputedStyle(el);
    if (shouldSkip(el, st)) return null;

    const rect = el.getBoundingClientRect();
    const absLeft = rect.left + scrollLeft;
    const absTop = rect.top + scrollTop;

    // ── <slot> element: project assigned nodes ────────────────────────────────────
    // Slots default to display:contents so they'd be caught by the passthrough check
    // below, but slot.children only returns fallback content — not the assigned light
    // DOM nodes. Walk assignedElements() so shadow DOM composition is fully captured.
    if (el instanceof HTMLSlotElement) {
      const assigned = el.assignedElements();
      const source = assigned.length > 0 ? assigned : [...el.children];
      const kids = [];
      for (const child of source) {
        const node = walk(child, parentAbsLeft, parentAbsTop, parentSt);
        if (node) kids.push(node);
      }
      if (!kids.length) return null;
      if (kids.length === 1) return kids[0];
      return { kind: "passthrough", children: kids, texts: [] };
    }

    // ── passthrough: display:contents or display:inline (no box) ────────────────
    const disp = st.display;
    const tagUpper = el.tagName.toUpperCase();
    const isPassthrough =
      disp === "contents" ||
      (disp === "inline" &&
        !["IMG", "SVG", "CANVAS", "VIDEO"].includes(tagUpper) &&
        !hasBoxDecoration(st));

    if (isPassthrough) {
      const children = [];
      // Walk shadow DOM children first (if present), then light DOM children.
      // walkedElements WeakSet prevents duplicates when both paths visit the same element.
      const childSource = [
        ...(el.shadowRoot ? [...el.shadowRoot.children] : []),
        ...el.children,
      ];
      for (const child of childSource) {
        const node = walk(child, parentAbsLeft, parentAbsTop, parentSt);
        if (node) children.push(node);
      }
      // Collect inline text runs from inline children
      const texts = collectInlineTexts(el, {
        left: parentAbsLeft,
        top: parentAbsTop,
        width: rect.width,
        height: rect.height,
      });
      if (texts.length && !children.length) {
        return { kind: "inline-texts", texts };
      }
      if (!children.length && !texts.length) return null;
      return { kind: "passthrough", children, texts };
    }

    // ── SVG ──────────────────────────────────────────────────────────────────────
    if (
      el.tagName === "SVG" ||
      el.tagName === "svg" ||
      el instanceof SVGElement
    ) {
      const svgEl =
        el.tagName === "SVG" || el.tagName === "svg" ? el : el.closest("svg");
      const svgTitle = svgEl
        ? svgEl.querySelector("title")?.textContent?.trim()
        : null;
      return {
        kind: "svg",
        name:
          el.getAttribute("aria-label") ||
          el.getAttribute("data-name") ||
          el.id ||
          svgTitle ||
          "svg",
        x: absLeft - parentAbsLeft,
        y: absTop - parentAbsTop,
        w: Math.max(1, rect.width),
        h: Math.max(1, rect.height),
        svgContent: svgEl ? serializeSvgWithDefs(svgEl) : "",
      };
    }

    // ── Build node ────────────────────────────────────────────────────────────────
    // Skip blank SVG spacer images (Plasmic/wab pattern): a transparent SVG img
    // is used for aspect-ratio spacing while the sibling <picture> holds the real
    // rendered image. Skipping the spacer avoids duplicate image nodes.
    if (el instanceof HTMLImageElement) {
      const imgSrc = el.currentSrc || el.src || "";
      if (
        imgSrc.startsWith("data:image/svg+xml") &&
        el.parentElement?.querySelector("picture img")
      ) {
        return null;
      }
    }

    // For <img> inside <picture> with 0×0 rect, use the nearest ancestor's size.
    // Frameworks like Plasmic set width:0;height:0 on the actual img element.
    let effectiveRect = rect;
    if (
      el instanceof HTMLImageElement &&
      el.parentElement?.tagName === "PICTURE" &&
      rect.width === 0 &&
      rect.height === 0
    ) {
      let ancestor = el.parentElement?.parentElement;
      while (ancestor) {
        const ar = ancestor.getBoundingClientRect();
        if (ar.width > 0 && ar.height > 0) {
          effectiveRect = ar;
          break;
        }
        ancestor = ancestor.parentElement;
      }
    }

    const isMediaEl = ["IMG", "VIDEO", "CANVAS"].includes(el.tagName);
    const isVideoEl = el.tagName === "VIDEO";
    const textSnippet =
      (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) || null;
    const node = {
      kind: isVideoEl ? "video" : isMediaEl ? "image" : "frame",
      name:
        el.getAttribute("aria-label") ||
        el.getAttribute("alt") ||
        el.getAttribute("data-name") ||
        el.getAttribute("data-testid") ||
        el.getAttribute("title") ||
        el.id ||
        textSnippet ||
        el.tagName.toLowerCase(),
      x: effectiveRect.left + scrollLeft - parentAbsLeft,
      y: effectiveRect.top + scrollTop - parentAbsTop,
      w: Math.max(1, effectiveRect.width),
      h: Math.max(1, effectiveRect.height),
    };

    // ── Image / video / canvas src ───────────────────────────────────────────────
    if (el instanceof HTMLImageElement) {
      // Prefer el.src over currentSrc when currentSrc is a webp variant — Penpot
      // handles JPEG/PNG more reliably than webp for uploadMediaUrl.
      const cur = el.currentSrc || "";
      const base = el.src || "";
      const curIsWebp =
        cur.includes("f=webp") ||
        cur.includes("format=webp") ||
        cur.includes(".webp");
      node.src =
        curIsWebp && base && !base.startsWith("data:") && base !== cur
          ? base
          : cur || base;
    } else if (el instanceof HTMLVideoElement) {
      if (el.poster) {
        node.src = el.poster;
      } else if (el.readyState >= 2) {
        try {
          const vc = document.createElement("canvas");
          vc.width = Math.min(el.videoWidth || rect.width, 1920);
          vc.height = Math.min(el.videoHeight || rect.height, 1080);
          vc.getContext("2d").drawImage(el, 0, 0, vc.width, vc.height);
          node.src = vc.toDataURL("image/jpeg", 0.85);
        } catch (_) {}
      }
    } else if (el instanceof HTMLCanvasElement) {
      if (rect.width * rect.height < 2_000_000) {
        try {
          node.src = el.toDataURL("image/png");
        } catch (_) {}
      }
    }

    // ── Opacity ──────────────────────────────────────────────────────────────────
    const opacity = parseFloat(st.opacity);
    if (!isNaN(opacity) && opacity < 1) node.opacity = +opacity.toFixed(3);

    // ── Clip content ─────────────────────────────────────────────────────────────
    if (st.overflow === "hidden" || st.overflow === "clip")
      node.clipContent = true;

    // ── Blur ─────────────────────────────────────────────────────────────────────
    const blur = parseBlur(st);
    if (blur) node.blur = blur;

    // ── Fills ─────────────────────────────────────────────────────────────────────
    const fills = parseFills(st);
    if (fills.length) {
      node.fills = fills;
    } else if (parentSt === null) {
      // Root element: resolve effective background from ancestors (transparent elements
      // inherit visually from their parent but CSS does not inherit background-color)
      const inherited = resolveAncestorBgColor(el);
      if (inherited)
        node.fills = [{ fillColor: inherited.hex, fillOpacity: inherited.a }];
    }

    // ── CSS background-image URLs → imgFills ──────────────────────────────────────
    const imgFills = parseImgFills(st);
    if (imgFills.length) node.imgFills = imgFills;

    // ── Strokes ───────────────────────────────────────────────────────────────────
    const strokes = parseStrokes(st);
    if (strokes.length) node.strokes = strokes;

    // ── Shadows ───────────────────────────────────────────────────────────────────
    const shadows = [
      ...parseShadowList(st.boxShadow),
      ...parseFilterDropShadows(st),
    ];
    if (shadows.length) node.shadows = shadows;

    // ── Border radius ─────────────────────────────────────────────────────────────
    const br = parseBorderRadius(st);
    if (br) node.borderRadius = br;

    // ── Rotation ─────────────────────────────────────────────────────────────────
    const rot = parseRotation(st);
    if (rot) node.rotation = rot;

    // ── Blend mode ───────────────────────────────────────────────────────────────
    const blend = st.mixBlendMode;
    if (blend && blend !== "normal") node.blendMode = blend;

    // ── Layout ────────────────────────────────────────────────────────────────────
    const layout = parseLayout(el, st);
    if (layout) node.layout = layout;

    // ── Layout child ─────────────────────────────────────────────────────────────
    const lc = parseLayoutChild(el, st, parentSt);
    if (lc) node.layoutChild = lc;

    // ── Text nodes ────────────────────────────────────────────────────────────────
    const rawTexts = captureTextNodes(el, st, {
      left: absLeft,
      top: absTop,
      width: rect.width,
      height: rect.height,
    });
    const inlineTexts = collectInlineTexts(el, {
      left: absLeft,
      top: absTop,
      width: rect.width,
      height: rect.height,
    });
    const allTexts = [...rawTexts, ...inlineTexts];
    if (allTexts.length) {
      node.texts = mergeTextRuns(el, st, rect, allTexts);
    }

    // ── Input / textarea value + placeholder ─────────────────────────────────────
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      const value = el.value;
      if (value) {
        // Show actual typed value
        const c = colorToHexA(st.color) ?? { hex: "#000000", a: 1 };
        const fs = parseFloat(st.fontSize) || 14;
        const lh = parseFloat(st.lineHeight);
        if (!node.texts) node.texts = [];
        node.texts.push({
          content: value,
          x: parseFloat(st.paddingLeft) || 0,
          y: parseFloat(st.paddingTop) || 0,
          w: Math.max(
            1,
            rect.width -
              (parseFloat(st.paddingLeft) || 0) -
              (parseFloat(st.paddingRight) || 0),
          ),
          h: Math.max(
            1,
            rect.height -
              (parseFloat(st.paddingTop) || 0) -
              (parseFloat(st.paddingBottom) || 0),
          ),
          fontFamily: mapFontFamily(st.fontFamily),
          fontSize: fs,
          fontWeight: st.fontWeight || "400",
          fontStyle: st.fontStyle || "normal",
          color: c.hex,
          colorOpacity: c.a,
          lineHeight: isNaN(lh) ? 1.2 : +(lh / fs).toFixed(3),
          letterSpacing: parseFloat(st.letterSpacing) || 0,
          textAlign: st.textAlign || "left",
          textDecoration: "none",
          textTransform: "none",
        });
      } else if (el.placeholder) {
        // Show placeholder with its own styles
        const pcs = window.getComputedStyle(el, "::placeholder");
        const c = colorToHexA(pcs.color) ?? { hex: "#9ca3af", a: 1 };
        const fs = parseFloat(st.fontSize) || 14;
        const lh = parseFloat(st.lineHeight);
        if (!node.texts) node.texts = [];
        node.texts.push({
          content: el.placeholder,
          x: parseFloat(st.paddingLeft) || 0,
          y: parseFloat(st.paddingTop) || 0,
          w: Math.max(
            1,
            rect.width -
              (parseFloat(st.paddingLeft) || 0) -
              (parseFloat(st.paddingRight) || 0),
          ),
          h: Math.max(1, rect.height),
          fontFamily: mapFontFamily(pcs.fontFamily || st.fontFamily),
          fontSize: parseFloat(pcs.fontSize) || fs,
          fontWeight: pcs.fontWeight || "400",
          fontStyle: pcs.fontStyle || "normal",
          color: c.hex,
          colorOpacity: c.a,
          lineHeight: isNaN(lh) ? 1.2 : +(lh / fs).toFixed(3),
          letterSpacing: parseFloat(st.letterSpacing) || 0,
          textAlign: st.textAlign || "left",
          textDecoration: "none",
          textTransform: "none",
        });
      }
    }

    // ── Select element — show selected option text ────────────────────────────
    if (el instanceof HTMLSelectElement) {
      const selected = el.options[el.selectedIndex];
      const text = selected ? selected.text : (el.options[0]?.text ?? "");
      if (text) {
        const c = colorToHexA(st.color) ?? { hex: "#000000", a: 1 };
        const fs = parseFloat(st.fontSize) || 14;
        const lh = parseFloat(st.lineHeight);
        if (!node.texts) node.texts = [];
        node.texts.push({
          content: text,
          x: parseFloat(st.paddingLeft) || 0,
          y: parseFloat(st.paddingTop) || 0,
          w: Math.max(1, rect.width),
          h: Math.max(1, rect.height),
          fontFamily: mapFontFamily(st.fontFamily),
          fontSize: fs,
          fontWeight: st.fontWeight || "400",
          fontStyle: st.fontStyle || "normal",
          color: c.hex,
          colorOpacity: c.a,
          lineHeight: isNaN(lh) ? 1.2 : +(lh / fs).toFixed(3),
          letterSpacing: parseFloat(st.letterSpacing) || 0,
          textAlign: st.textAlign || "left",
          textDecoration: "none",
          textTransform: "none",
        });
      }
    }

    // ── Recurse into children ─────────────────────────────────────────────────────
    const children = [];

    // ::before pseudo
    const beforeNode = capturePseudo(el, "::before");
    if (beforeNode) children.push(beforeNode);

    // Walk shadow DOM children first — they provide structural/visual elements
    // rendered entirely within the shadow tree. Then walk light DOM children
    // (including slotted elements) directly, since getBoundingClientRect() on
    // slotted elements already reflects their rendered position in the composed
    // tree. The walkedElements WeakSet prevents double-capturing: if shadow DOM
    // slot projection already walked a light DOM element, it is skipped here.
    const shadowChildren = el.shadowRoot ? [...el.shadowRoot.children] : [];
    const lightChildren = [...el.children]; // always include light DOM
    const allChildren = [...shadowChildren, ...lightChildren];

    for (const child of allChildren) {
      // Skip inline children already handled via collectInlineTexts
      const cst = window.getComputedStyle(child);
      const cDisp = cst.display;
      if (
        (cDisp === "inline" || cDisp === "inline-block") &&
        child.children.length === 0 &&
        child.childNodes.length === 1 &&
        child.childNodes[0]?.nodeType === Node.TEXT_NODE &&
        !hasBoxDecoration(cst)
      ) {
        // Pure inline text child — already merged into texts, skip as child
        continue;
      }
      // Skip transparent full-card overlay links (e.g. Reddit's <a slot="full-post-link">).
      // These are absolutely-positioned anchor tags with `slot` attribute that cover
      // the entire parent for click routing but contain no visual content.
      if (
        child.tagName === "A" &&
        child.hasAttribute("slot") &&
        cst.position === "absolute"
      ) {
        continue;
      }
      const childNode = walk(child, absLeft, absTop, st);
      if (childNode) children.push(childNode);
    }

    // ::after pseudo
    const afterNode = capturePseudo(el, "::after");
    if (afterNode) children.push(afterNode);

    if (children.length) node.children = children;

    return node;
  }

  // ── Entry ────────────────────────────────────────────────────────────────────

  // Helper: drive the progress bar CSS var on the toast host element
  function updateProgress(ratio) {
    const host = document.getElementById("penpot-snap-toast");
    if (!host) return;
    const bar = host.shadowRoot?.querySelector(".ps-bar__meter");
    if (!bar) return;
    if (ratio === null) {
      // Reset: re-enable indeterminate animation
      bar.classList.add("ps-bar__meter--snap");
      bar.classList.add("ps-bar__meter--sweep");
      host.style.removeProperty("--x-vf-progress");
      requestAnimationFrame(() => bar.classList.remove("ps-bar__meter--snap"));
    } else {
      bar.classList.remove("ps-bar__meter--sweep");
      host.style.setProperty("--x-vf-progress", String(ratio));
    }
  }

  try {
    let el = document.querySelector(selector);
    if (!el) {
      const msg = "Element not found: " + selector;
      console.error("[Penpot VF]", msg);
      return { status: "error", error: msg };
    }

    // If the selected element is a slotted light-DOM child of a shadow host
    // (e.g. <a slot="full-post-link"> — an invisible overlay link that covers
    // the whole card), escalate to the shadow host so we capture all the visual
    // content that is projected into the shadow DOM via slots.
    if (el.hasAttribute("slot") && el.parentElement) {
      el = el.parentElement;
    }

    // Abort controller — pressing Escape during capture cancels it
    const abortCtrl = new AbortController();
    const onEscape = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        abortCtrl.abort();
      }
    };
    window.addEventListener("keydown", onEscape, { capture: true });

    try {
      // Dry run: count nodes so progress bar knows total
      let totalNodes = 0;
      function countNodes(node) {
        if (!(node instanceof Element)) return;
        totalNodes++;
        for (const child of node.children) countNodes(child);
      }
      countNodes(el);

      // Reset bar then let it show indeterminate for 500 ms before capture runs
      updateProgress(null);
      updateProgress(0);
      await new Promise((r) => setTimeout(r, 500));

      if (abortCtrl.signal.aborted) return { status: "aborted" };

      const rect = el.getBoundingClientRect();
      const tree = walk(el, rect.left + scrollLeft, rect.top + scrollTop, null);

      if (abortCtrl.signal.aborted) return { status: "aborted" };

      if (!tree) {
        const msg = "Could not capture element";
        console.error("[Penpot VF]", msg);
        return { status: "error", error: msg };
      }

      updateProgress(1);

      // Clean up temporary data attribute
      el.removeAttribute("data-penpot-pick");

      return { status: "success", json: JSON.stringify(tree) };
    } catch (e) {
      console.error("[Penpot VF]", e);
      return { status: "error", error: String(e) };
    } finally {
      window.removeEventListener("keydown", onEscape, { capture: true });
    }
  } catch (e) {
    console.error("[Penpot VF]", e);
    return { status: "error", error: String(e) };
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONTENT SCRIPT: toast notification
// Uses Shadow DOM for isolation. Supports message transitions, dark mode,
// icon variants (default / success), and animated entry/exit.
// duration: ms to show (0 = persistent until next call replaces it)
// variant: "default" | "success"
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function showToast(
  message,
  duration = 3000,
  variant = "default",
  { showProgressBar = false, iconColor = null, hideOnHover = false } = {},
) {
  const HOST_ID = "penpot-snap-toast";
  const ICON_COLOR = iconColor ?? "#000000";

  // Inline dismiss so it's captured in closure when injected via executeScript
  const dismiss = () => {
    const h = document.getElementById(HOST_ID);
    if (!h?.shadowRoot) return;
    const t = h.shadowRoot.querySelector(".ps-bar");
    if (t) {
      h.setAttribute("data-removing", "");
      t.classList.add("ps-bar--exit");
      const done = () => h.remove();
      t.addEventListener("transitionend", done, { once: true });
      setTimeout(done, 300);
    } else h.remove();
  };

  // ── Update existing toast: slide old message out, slide new one in ─────────
  const existing = document.getElementById(HOST_ID);
  // Guard: if already in the process of being dismissed, remove it and start fresh
  if (existing?.hasAttribute("data-removing")) {
    existing.remove();
  }
  if (existing?.shadowRoot) {
    const shadow = existing.shadowRoot;
    const wrapper = shadow.querySelector(".ps-bar__track");
    const oldItem = shadow.querySelector(".ps-bar__slide");

    if (oldItem) {
      oldItem.addEventListener("transitionend", () => oldItem.remove(), {
        once: true,
      });
      Object.assign(oldItem.style, {
        transform: "translate(-50%, -20px)",
        opacity: "0",
        filter: "blur(3px)",
      });
    }

    const newItem = document.createElement("div");
    newItem.className = "ps-bar__slide";
    newItem.textContent = message;
    wrapper?.appendChild(newItem);

    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (wrapper && newItem) {
          const w = Math.max(
            newItem.offsetWidth,
            newItem.getBoundingClientRect().width,
          );
          if (w > 0) wrapper.style.width = w + "px";
        }
      }),
    );

    const toastEl = shadow.querySelector(".ps-bar");
    if (variant === "success") toastEl?.setAttribute("data-done", "");
    else toastEl?.removeAttribute("data-done");

    // Pulse animation when message updates without slide transition
    if (toastEl) {
      toastEl.getAnimations().forEach((a) => a.cancel());
      toastEl.classList.remove("ps-bar--pulse");
      requestAnimationFrame(() => toastEl.classList.add("ps-bar--pulse"));
    }

    const prev = +(existing.dataset.toastTimer || 0);
    if (prev) clearTimeout(prev);
    existing.dataset.toastTimer = "";
    if (duration > 0) {
      existing.dataset.toastTimer = String(setTimeout(dismiss, duration));
    }
    return;
  }

  // ── First call: create Shadow DOM toast ────────────────────────────────────
  if (existing) existing.remove();
  const host = document.createElement("div");
  host.id = HOST_ID;
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: "open" });

  shadow.innerHTML = `
    <style>
      *:not(svg *, style, span) { all: initial; }

      .ps-bar__dock {
        display: flex;
        justify-content: center;
        left: 0; right: 0; top: 16px;
        pointer-events: none;
        position: fixed;
        user-select: none;
        z-index: calc(infinity);
      }

      .ps-bar__dock--hide-on-hover:hover .ps-bar {
        opacity: 0;
        pointer-events: none;
        transition: opacity 180ms ease;
      }

      .ps-bar {
        align-items: center;
        background-color: rgba(255,255,255,0.97);
        border-radius: 12px;
        box-shadow: 0 4px 24px rgba(0,0,0,0.1),
                    0 0 0 1px rgba(0,0,0,0.06);
        box-sizing: border-box;
        contain: content;
        display: flex;
        font-synthesis: none;
        height: 48px;
        pointer-events: auto;
        position: relative;
        transform-origin: top center;
        transition: opacity 300ms ease,
                    scale 300ms cubic-bezier(.22, 1.4, .55, 1),
                    translate 300ms cubic-bezier(.22, 1.4, .55, 1);
        @starting-style { opacity: 0; scale: .96; translate: 0 -18px; }
      }

      .ps-bar--exit {
        opacity: 0; scale: .97; translate: 0 -12px;
        transition: opacity 180ms ease-in, scale 180ms ease-in, translate 180ms ease-in;
      }

      @keyframes ps-pulse {
        0%   { transform: scale(1); }
        35%  { transform: scale(1.03); }
        100% { transform: scale(1); }
      }

      .ps-bar.ps-bar--pulse {
        animation: ps-pulse 280ms cubic-bezier(0.22, 1.4, 0.55, 1);
      }

      .ps-bar__body {
        align-items: center;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        flex-shrink: 0;
        height: 100%;
        overflow: hidden;
        padding-left: 46px;
        padding-right: 20px;
        position: relative;
      }

      .ps-bar__track {
        height: 100%;
        position: relative;
        transition: width 400ms cubic-bezier(.08, .82, .17, 1);
        will-change: width;
      }

      .ps-bar__slide {
        align-items: center;
        color: rgba(0,0,0,0.7);
        display: flex;
        font-family: -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif;
        font-size: 13.5px;
        font-weight: 500;
        gap: 5px;
        height: 100%;
        justify-content: center;
        left: 50%;
        line-height: 16px;
        letter-spacing: -0.01em;
        -moz-osx-font-smoothing: grayscale;
        -webkit-font-smoothing: antialiased;
        position: absolute;
        text-wrap-mode: nowrap;
        top: 0;
        transform: translateX(-50%);
        transition: transform 200ms cubic-bezier(.25, .95, .6, 1),
                    opacity 200ms ease-out,
                    filter 200ms ease-out;
        width: fit-content;
      }

      .ps-bar__slide:not(:first-child) {
        @starting-style { opacity: 0; filter: blur(3px); transform: translate(-50%, 20px); }
      }

      .ps-bar__slide:not(:last-child) { opacity: 0; filter: blur(3px); }

      .ps-bar__icon,
      .ps-bar__check {
        left: 16px;
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        transition: opacity 200ms ease-out, filter 200ms ease-out, transform 200ms ease-out;
        z-index: 1;
      }

      .ps-bar[data-done] .ps-bar__icon {
        opacity: 0; filter: blur(2px); transform: translateY(-50%) scale(.8);
      }

      .ps-bar__check { opacity: 0; filter: blur(2px); transform: translateY(-50%) scale(.8); }

      .ps-bar[data-done] .ps-bar__check {
        opacity: 1; filter: blur(0); transform: translateY(-50%) scale(1);
      }

      .ps-bar__meter {
        background: #7c5cbf;
        border-radius: 0 0 12px 12px;
        bottom: 0;
        height: 3px;
        left: 0;
        position: absolute;
        transition: width 0.4s ease;
        width: calc(var(--x-vf-progress, 1) * 100%);
      }
      .ps-bar__meter.ps-bar__meter--snap { transition: none; }

      @keyframes ps-meter-sweep {
        0%   { left: -35%; width: 35%; }
        50%  { left: 45%;  width: 35%; }
        100% { left: 100%; width: 35%; }
      }
      .ps-bar__meter--sweep {
        animation: ps-meter-sweep 1.6s cubic-bezier(.45,.05,.55,.95) infinite;
        left: -35%; width: 35%;
        will-change: left, width;
      }

    </style>
    <div class="ps-bar__dock">
      <div class="ps-bar">
        <svg class="ps-bar__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 261.92 345.94" width="14" height="18">
          <g transform="translate(136.64258,-280.3457)">
            <path fill="currentColor" d="m -68.324219,280.3457 -36.376951,51.23633 0,28.96289 -31.65625,15.05664 -0.28516,-0.13476 0,11.90234 0,177.05078 123.417971,58.30664 7.5429684,3.56055 7.5410156,-3.56055 123.419925,-58.30664 0,-188.95312 -0.23242,0.10937 -31.666021,-15.06055 0,-28.93359 -1.107421,-1.55859 -35.271485,-49.67774 -36.378906,51.23633 0,0.0508 -26.4707032,-37.28125 -26.2656248,36.99414 -0.939453,-1.32226 -35.271485,-49.67774 z m 6.435547,29.76172 14.070313,19.81641 -41.011719,0 13.90625,-19.58399 13.035156,-0.23242 z m 125.326172,0 14.070312,19.81641 -41.011718,0 13.904297,-19.58399 13.037109,-0.23242 z m -62.84960938,14.00781 14.07031238,19.81446 -41.009765,0 13.904296,-19.58399 13.03515662,-0.23047 z m -93.30664062,15.79493 19.451172,0 0,65.49609 -19.451172,-9.18945 0,-56.30664 z m 29.4375,0 19.353516,0 -0.002,79.35546 -19.353515,-9.14257 0.002,-70.21289 z m 95.886719,0 19.453125,0 -0.002,70.14648 -19.449219,9.1875 -0.002,-79.33398 z m 29.4375,0 19.353515,0 0,56.28515 -19.353515,9.14258 0,-65.42773 z m -92.285157,14.00586 19.451172,0 0,81.0039 -19.451172,-9.18945 0,-71.81445 z m 29.4375005,0 19.3535155,0 -0.002,71.9707 -19.35351562,9.14453 0.001953,-81.11523 z m 94.1835935,21.52539 17.125004,7.00195 -17.125004,8.08984 0,-15.09179 z m -198.080076,0.0254 0,15.08984 -17.12305,-8.08984 17.12305,-7 z m -16.85938,23.80859 108.335941,51.17773 0,155.58985 -108.335941,-51.17774 0,-155.58984 z m 231.75586,0 0,155.58984 -108.335935,51.17774 0,-155.58985 108.335935,-51.17773 z"/>
          </g>
        </svg>
        <svg class="ps-bar__check" width="20" height="20" viewBox="0 0 20 20">
          <path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor"
            d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"/>
        </svg>
        <div class="ps-bar__body">
          <div class="ps-bar__track">
            <div class="ps-bar__slide"></div>
          </div>
        </div>
      </div>
    </div>`;

  // Apply dynamic properties via DOM (no innerHTML with dynamic values)
  const barEl = shadow.querySelector(".ps-bar");
  const dockEl = shadow.querySelector(".ps-bar__dock");
  if (variant === "success") barEl.setAttribute("data-done", "");
  if (hideOnHover) dockEl.classList.add("ps-bar__dock--hide-on-hover");
  shadow.querySelectorAll(".ps-bar__icon, .ps-bar__check").forEach((el) => (el.style.color = ICON_COLOR));
  if (showProgressBar) {
    const meter = document.createElement("div");
    meter.className = "ps-bar__meter ps-bar__meter--sweep";
    barEl.appendChild(meter);
  }

  // Set message text safely (no innerHTML)
  const slideEl = shadow.querySelector(".ps-bar__slide");
  if (slideEl) slideEl.textContent = message;

  // Measure initial message width once fonts are ready
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const wr = shadow.querySelector(".ps-bar__track");
      const it = shadow.querySelector(".ps-bar__slide");
      if (wr && it) {
        const w = Math.max(it.offsetWidth, it.getBoundingClientRect().width);
        if (w > 0) wr.style.width = w + "px";
      }
    }),
  );

  if (duration > 0) {
    host.dataset.toastTimer = String(setTimeout(dismiss, duration));
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONTENT SCRIPT: processing indicator
// Shows a static border over the picked element while capture is in progress.
// Blocks interaction via a fixed blanket.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function showPickedIndicator(selector) {
  const IDS = {
    blanket: "ps-blanket",
    spinner: "ps-spinner",
    styles: "ps-indicator-styles",
  };
  Object.values(IDS).forEach((id) => document.getElementById(id)?.remove());

  const el = document.querySelector(selector);
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const top = Math.max(0, rect.top + window.scrollY);
  const left = Math.max(0, rect.left + window.scrollX);
  const w = Math.min(rect.width, document.body.clientWidth - left);
  const h = Math.min(rect.height, document.body.clientHeight - top);
  const br = getComputedStyle(el).borderRadius;

  const style = document.createElement("style");
  style.id = IDS.styles;
  style.textContent = [
    "@keyframes ps-fade-in{from{opacity:0}to{opacity:1}}",
    "@keyframes ps-fade-out{from{opacity:1}to{opacity:0}}",
  ].join("");
  document.head?.appendChild(style);

  // Static border around the picked element while capture runs
  const spinner = document.createElement("div");
  spinner.id = IDS.spinner;
  Object.assign(spinner.style, {
    position: "absolute",
    top: top + "px",
    left: left + "px",
    width: w + "px",
    height: h + "px",
    borderRadius: br || "0px",
    boxSizing: "border-box",
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: "2147483646",
    animation: "ps-fade-in 250ms ease-out forwards",
    border: "2px solid #7c5cbf",
    background: "rgba(124,92,191,0.04)",
  });

  // Interaction-blocking blanket while processing
  const blanket = document.createElement("div");
  blanket.id = IDS.blanket;
  Object.assign(blanket.style, {
    position: "fixed",
    inset: "0",
    zIndex: "2147483646",
    cursor: "wait",
  });

  document.body.appendChild(blanket);
  document.body.appendChild(spinner);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONTENT SCRIPT: hide processing indicator
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function hidePickedIndicator() {
  const spinner = document.getElementById("ps-spinner");
  if (!spinner) return;
  spinner.style.animation = "ps-fade-out 200ms ease-in forwards";
  const cleanup = () => {
    ["ps-spinner", "ps-blanket", "ps-indicator-styles"].forEach((id) =>
      document.getElementById(id)?.remove(),
    );
  };
  spinner.addEventListener("animationend", cleanup, { once: true });
  setTimeout(cleanup, 350);
}

// checkAndNudgePlugin removed — no longer needed
// (function body below deleted)
function checkAndNudgePlugin() { return; }
/*
  const NUDGE_ID = "penpot-vf-nudge";

  if (document.getElementById(NUDGE_ID)) return;

  chrome.storage.local.get(STORAGE_KEY, (data) => {
    if (data[STORAGE_KEY]) return;
    if (document.getElementById(NUDGE_ID)) return;

    // Detect if plugin is already configured: check localStorage for our URL
    let detected = false;
    for (const key of Object.keys(localStorage)) {
      try {
        const val = localStorage.getItem(key);
        if (val && val.includes("localhost:7654")) {
          detected = true;
          break;
        }
      } catch {
        // ignore
      }
    }
    // Also check for an open plugin iframe
    if (!detected) {
      for (const el of document.querySelectorAll("iframe")) {
        if ((el.src || "").includes("localhost:7654")) {
          detected = true;
          break;
        }
      }
    }
    if (detected) return;

    // ── Build nudge UI (all styles via element.style — no <style> tags) ───────
    const wrap = document.createElement("div");
    wrap.id = NUDGE_ID;
    wrap.style.cssText = [
      "position:fixed",
      "bottom:80px",
      "right:16px",
      "z-index:2147483647",
      "background:rgba(255,255,255,0.97)",
      "border-radius:14px",
      "max-width:300px",
      "min-width:260px",
      "box-shadow:0 8px 32px rgba(0,0,0,0.12),0 0 0 1px rgba(0,0,0,0.06)",
      "font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif",
      "-webkit-font-smoothing:antialiased",
      "overflow:hidden",
    ].join(";");

    const inner = document.createElement("div");
    inner.style.cssText =
      "padding:14px 16px;display:flex;flex-direction:column;gap:10px;";

    // ── Top row: icon + message + close btn ──────────────────────────────────
    const topRow = document.createElement("div");
    topRow.style.cssText = "display:flex;gap:8px;align-items:flex-start;";

    // Icon
    const iconSpan = document.createElement("span");
    iconSpan.style.cssText =
      "display:inline-flex;align-items:center;flex-shrink:0;margin-top:2px;";
    iconSpan.innerHTML =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 261.92 345.94" width="12" height="16">` +
      `<g transform="translate(136.64258,-280.3457)">` +
      `<path fill="#000000" d="m -68.324219,280.3457 -36.376951,51.23633 0,28.96289 -31.65625,15.05664 -0.28516,-0.13476 0,11.90234 0,177.05078 123.417971,58.30664 7.5429684,3.56055 7.5410156,-3.56055 123.419925,-58.30664 0,-188.95312 -0.23242,0.10937 -31.666021,-15.06055 0,-28.93359 -1.107421,-1.55859 -35.271485,-49.67774 -36.378906,51.23633 0,0.0508 -26.4707032,-37.28125 -26.2656248,36.99414 -0.939453,-1.32226 -35.271485,-49.67774 z m 6.435547,29.76172 14.070313,19.81641 -41.011719,0 13.90625,-19.58399 13.035156,-0.23242 z m 125.326172,0 14.070312,19.81641 -41.011718,0 13.904297,-19.58399 13.037109,-0.23242 z m -62.84960938,14.00781 14.07031238,19.81446 -41.009765,0 13.904296,-19.58399 13.03515662,-0.23047 z m -93.30664062,15.79493 19.451172,0 0,65.49609 -19.451172,-9.18945 0,-56.30664 z m 29.4375,0 19.353516,0 -0.002,79.35546 -19.353515,-9.14257 0.002,-70.21289 z m 95.886719,0 19.453125,0 -0.002,70.14648 -19.449219,9.1875 -0.002,-79.33398 z m 29.4375,0 19.353515,0 0,56.28515 -19.353515,9.14258 0,-65.42773 z m -92.285157,14.00586 19.451172,0 0,81.0039 -19.451172,-9.18945 0,-71.81445 z m 29.4375005,0 19.3535155,0 -0.002,71.9707 -19.35351562,9.14453 0.001953,-81.11523 z m 94.1835935,21.52539 17.125004,7.00195 -17.125004,8.08984 0,-15.09179 z m -198.080076,0.0254 0,15.08984 -17.12305,-8.08984 17.12305,-7 z m -16.85938,23.80859 108.335941,51.17773 0,155.58985 -108.335941,-51.17774 0,-155.58984 z m 231.75586,0 0,155.58984 -108.335935,51.17774 0,-155.58985 108.335935,-51.17773 z"/>` +
      `</g></svg>`;

    const msg = document.createElement("div");
    msg.style.cssText =
      "flex:1;font-size:13px;line-height:1.5;color:rgba(0,0,0,0.65);";

    const title = document.createElement("span");
    title.textContent = "Penpot Visual Fetch Plugin";
    title.style.cssText =
      "display:block;font-weight:600;font-size:13px;color:rgba(0,0,0,0.85);margin-bottom:4px;";

    const body = document.createElement("span");
    body.textContent =
      "To paste captured elements, install the plugin. Open the plugin manager in Penpot and add this URL:";

    const urlBox = document.createElement("div");
    urlBox.textContent = PLUGIN_URL;
    urlBox.style.cssText = [
      "margin-top:7px",
      "font-size:11px",
      "font-family:monospace,monospace",
      "color:#7c5cbf",
      "background:rgba(124,92,191,0.07)",
      "padding:5px 8px",
      "border-radius:6px",
      "word-break:break-all",
      "border:1px solid rgba(124,92,191,0.18)",
    ].join(";");

    msg.appendChild(title);
    msg.appendChild(body);
    msg.appendChild(urlBox);

    const closeBtn = document.createElement("button");
    closeBtn.textContent = "✕";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.style.cssText = [
      "flex-shrink:0",
      "background:none",
      "border:none",
      "color:rgba(0,0,0,0.3)",
      "cursor:pointer",
      "font-size:13px",
      "line-height:1",
      "padding:2px 5px",
      "border-radius:4px",
      "align-self:flex-start",
      "margin-top:1px",
    ].join(";");
    closeBtn.onmouseenter = () => {
      closeBtn.style.color = "rgba(0,0,0,0.75)";
      closeBtn.style.background = "rgba(0,0,0,0.06)";
    };
    closeBtn.onmouseleave = () => {
      closeBtn.style.color = "rgba(0,0,0,0.3)";
      closeBtn.style.background = "none";
    };
    closeBtn.onclick = () => wrap.remove();

    topRow.appendChild(iconSpan);
    topRow.appendChild(msg);
    topRow.appendChild(closeBtn);

    // ── Bottom: "don't remind me" button ─────────────────────────────────────
    const dismissBtn = document.createElement("button");
    dismissBtn.textContent = "Don't show again";
    dismissBtn.style.cssText = [
      "background:none",
      "border:1px solid rgba(0,0,0,0.1)",
      "color:rgba(0,0,0,0.45)",
      "cursor:pointer",
      "font:12px -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif",
      "padding:6px 12px",
      "border-radius:8px",
      "width:100%",
      "text-align:center",
      "-webkit-font-smoothing:antialiased",
    ].join(";");
    dismissBtn.onmouseenter = () => {
      dismissBtn.style.borderColor = "rgba(0,0,0,0.22)";
      dismissBtn.style.color = "rgba(0,0,0,0.7)";
    };
    dismissBtn.onmouseleave = () => {
      dismissBtn.style.borderColor = "rgba(0,0,0,0.1)";
      dismissBtn.style.color = "rgba(0,0,0,0.45)";
    };
    dismissBtn.onclick = () => {
      chrome.storage.local.set({ [STORAGE_KEY]: true });
      wrap.remove();
    };

    inner.appendChild(topRow);
    inner.appendChild(dismissBtn);
    wrap.appendChild(inner);
    document.body.appendChild(wrap);
  });
}
*/

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SERVICE WORKER
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
chrome.runtime.onInstalled.addListener(() => {});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SERVICE WORKER: image prefetch
// Fetches every image URL in the capture tree and inlines it as a base64
// data URL.  The service-worker fetch context bypasses CORS restrictions that
// would block the same request from a content script.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function prefetchImageUrls(jsonStr) {
  let tree;
  try {
    tree = JSON.parse(jsonStr);
  } catch {
    return jsonStr;
  }

  // Collect all unique HTTP(S) image URLs from the tree
  const urls = new Set();
  function collect(node) {
    if (!node) return;
    if (node.src && typeof node.src === "string" && node.src.startsWith("http"))
      urls.add(node.src);
    if (Array.isArray(node.imgFills))
      node.imgFills.forEach((f) => {
        const u = typeof f === "string" ? f : f?.url;
        if (typeof u === "string" && u.startsWith("http")) urls.add(u);
      });
    if (Array.isArray(node.children)) node.children.forEach(collect);
    if (Array.isArray(node.texts)) {
    } // texts have no image URLs
  }
  collect(tree.tree ?? tree);

  if (!urls.size) return jsonStr;

  // Fetch each URL and encode as base64 data URL
  const cache = new Map();
  await Promise.all(
    [...urls].map(async (url) => {
      try {
        const resp = await fetch(url, { credentials: "omit" });
        if (!resp.ok) return;
        const blob = await resp.blob();
        const ab = await blob.arrayBuffer();
        const bytes = new Uint8Array(ab);
        let binary = "";
        const CHUNK = 32768;
        for (let i = 0; i < bytes.length; i += CHUNK)
          binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
        const mime = blob.type || "image/jpeg";
        cache.set(url, `data:${mime};base64,${btoa(binary)}`);
      } catch (_) {
        /* keep original URL */
      }
    }),
  );

  if (!cache.size) return jsonStr;

  // Replace URLs in the tree with data URLs
  function replace(node) {
    if (!node) return;
    if (node.src && cache.has(node.src)) node.src = cache.get(node.src);
    if (Array.isArray(node.imgFills))
      node.imgFills = node.imgFills.map((f) => {
        if (typeof f === "string") return cache.get(f) ?? f;
        const mapped = cache.get(f.url);
        return mapped ? { ...f, url: mapped } : f;
      });
    if (Array.isArray(node.children)) node.children.forEach(replace);
  }
  replace(tree.tree ?? tree);
  return JSON.stringify(tree);
}

chrome.action.onClicked.addListener(async (tab) => {
  await chrome.action.disable(tab.id);

  // Element picker — CALLBACK FORM, never awaited.
  // Fire-and-forget callback form: if the user navigates away, Chrome simply
  // calls the callback with empty results rather than rejecting a dangling
  // Promise. pickElement renders its own hint toast, so no showToast here.
  chrome.scripting.executeScript(
    { target: { tabId: tab.id, allFrames: true }, func: pickElement },
    async (results) => {
      // Suppress "Frame with ID X was removed" — expected on SPAs like Reddit
      void chrome.runtime.lastError;

      const picked = (results ?? []).find((r) => r.result != null);
      const selector = picked?.result;
      const frameId = picked?.frameId ?? null;

      if (!selector) {
        // User cancelled or navigated — re-enable action silently
        await chrome.action.enable(tab.id);
        return;
      }

      // 3. Processing indicator over picked element (visual-only, non-fatal)
      await chrome.scripting
        .executeScript({
          target: {
            tabId: tab.id,
            ...(frameId != null ? { frameIds: [frameId] } : {}),
          },
          func: showPickedIndicator,
          args: [selector],
        })
        .catch(() => {});

      // 4. "Capturing…" progress toast
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: showToast,
        args: [
          "Capturing…",
          0,
          "default",
          { showProgressBar: true, iconColor: "#CCCCCC" },
        ],
      });

      // 5. Capture DOM → JSON
      const [captureResult] = await chrome.scripting.executeScript({
        target: {
          tabId: tab.id,
          ...(frameId != null ? { frameIds: [frameId] } : {}),
        },
        func: captureElement,
        args: [selector],
      });
      const data = captureResult?.result;

      // 6. Hide processing indicator
      await chrome.scripting
        .executeScript({
          target: {
            tabId: tab.id,
            ...(frameId != null ? { frameIds: [frameId] } : {}),
          },
          func: hidePickedIndicator,
        })
        .catch(() => {});

      if (data?.status === "aborted") {
        await chrome.scripting
          .executeScript({
            target: { tabId: tab.id },
            func: showToast,
            args: ["Cancelled.", 2000],
          })
          .catch(() => {});
      } else if (!data || data.status !== "success") {
        const errMsg = data?.error ?? "unknown";
        console.error("[Penpot VF] Capture failed:", errMsg);
        await chrome.scripting
          .executeScript({
            target: { tabId: tab.id },
            func: showToast,
            args: ["Error: " + errMsg],
          })
          .catch(() => {});
      } else {
        // 7. Write to clipboard
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: writeToClipboard,
          args: [data.json],
        });

        // 8. Success toast
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: showToast,
          args: ["Copied! Paste into Penpot.", 4000, "success"],
        });
      }

      await chrome.action.enable(tab.id);
    },
  );
  // ← listener returns here, before callback fires
});


