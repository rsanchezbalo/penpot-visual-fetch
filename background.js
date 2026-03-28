"use strict";
(() => {
  // src/background.js
  async function writeToClipboard(jsonStr) {
    const payload = JSON.stringify({
      format: "penpot-visual-fetch",
      version: "2",
      tree: JSON.parse(jsonStr),
      capturedAt: Date.now()
    });
    if (!document.hasFocus()) {
      await Promise.race([
        new Promise((resolve) => {
          window.addEventListener("focus", resolve, { once: true });
        }),
        new Promise((resolve) => setTimeout(resolve, 2e3))
        // max 2s wait
      ]);
    }
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = payload;
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none;";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }
  async function pickElement() {
    const isTop = window === window.top;
    const childWindows = [];
    const pos = { x: 0, y: 0 };
    const overlay = document.createElement("div");
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483646;overflow:hidden;cursor:crosshair;";
    const outlineWrap = document.createElement("div");
    outlineWrap.style.cssText = "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483645;";
    const outline = document.createElement("div");
    outline.style.cssText = "position:absolute;border:2px solid #7c5cbf;box-sizing:border-box;background:rgba(124,92,191,0.06);border-radius:2px;top:0;left:0;opacity:0;transition:translate .08s ease,width .08s ease,height .08s ease;";
    outlineWrap.appendChild(outline);
    let toastEl = null;
    if (isTop) {
      let makeKbd = function(label) {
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
          "flex-shrink:0"
        ].join(";");
        return kbd;
      }, makeDot = function() {
        const dot = document.createElement("span");
        dot.textContent = "\xB7";
        dot.style.cssText = "color:rgba(0,0,0,0.2);font-size:14px;flex-shrink:0;";
        return dot;
      }, makeText = function(str) {
        const span = document.createElement("span");
        span.textContent = str;
        return span;
      };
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
        "letter-spacing:-0.01em"
      ].join(";");
      const iconWrap = document.createElement("span");
      iconWrap.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;flex-shrink:0;";
      iconWrap.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 261.92 345.94" width="14" height="18"><g transform="translate(136.64258,-280.3457)"><path fill="#000000" d="m -68.324219,280.3457 -36.376951,51.23633 0,28.96289 -31.65625,15.05664 -0.28516,-0.13476 0,11.90234 0,177.05078 123.417971,58.30664 7.5429684,3.56055 7.5410156,-3.56055 123.419925,-58.30664 0,-188.95312 -0.23242,0.10937 -31.666021,-15.06055 0,-28.93359 -1.107421,-1.55859 -35.271485,-49.67774 -36.378906,51.23633 0,0.0508 -26.4707032,-37.28125 -26.2656248,36.99414 -0.939453,-1.32226 -35.271485,-49.67774 z m 6.435547,29.76172 14.070313,19.81641 -41.011719,0 13.90625,-19.58399 13.035156,-0.23242 z m 125.326172,0 14.070312,19.81641 -41.011718,0 13.904297,-19.58399 13.037109,-0.23242 z m -62.84960938,14.00781 14.07031238,19.81446 -41.009765,0 13.904296,-19.58399 13.03515662,-0.23047 z m -93.30664062,15.79493 19.451172,0 0,65.49609 -19.451172,-9.18945 0,-56.30664 z m 29.4375,0 19.353516,0 -0.002,79.35546 -19.353515,-9.14257 0.002,-70.21289 z m 95.886719,0 19.453125,0 -0.002,70.14648 -19.449219,9.1875 -0.002,-79.33398 z m 29.4375,0 19.353515,0 0,56.28515 -19.353515,9.14258 0,-65.42773 z m -92.285157,14.00586 19.451172,0 0,81.0039 -19.451172,-9.18945 0,-71.81445 z m 29.4375005,0 19.3535155,0 -0.002,71.9707 -19.35351562,9.14453 0.001953,-81.11523 z m 94.1835935,21.52539 17.125004,7.00195 -17.125004,8.08984 0,-15.09179 z m -198.080076,0.0254 0,15.08984 -17.12305,-8.08984 17.12305,-7 z m -16.85938,23.80859 108.335941,51.17773 0,155.58985 -108.335941,-51.17774 0,-155.58984 z m 231.75586,0 0,155.58984 -108.335935,51.17774 0,-155.58985 108.335935,-51.17773 z"/></g></svg>`;
      toastEl.appendChild(iconWrap);
      toastEl.appendChild(makeText("Click or"));
      toastEl.appendChild(makeKbd("\u21B5"));
      toastEl.appendChild(makeText("to capture"));
      toastEl.appendChild(makeDot());
      toastEl.appendChild(makeKbd("\u2191"));
      toastEl.appendChild(makeKbd("\u2193"));
      toastEl.appendChild(makeText("to fine-tune target"));
      toastEl.appendChild(makeDot());
      toastEl.appendChild(makeKbd("esc"));
      toastEl.appendChild(makeText("to cancel"));
      document.body.appendChild(toastEl);
    }
    document.body.appendChild(overlay);
    document.body.appendChild(outlineWrap);
    const skipEls = /* @__PURE__ */ new Set([
      document.body,
      document.documentElement,
      overlay,
      outlineWrap
    ]);
    let state = "wait";
    let pinned = null;
    let currentEl = null;
    const navBack = [];
    const navFwd = [];
    function getHovered() {
      return document.elementsFromPoint(pos.x, pos.y).find(
        (el) => el instanceof HTMLElement && !skipEls.has(el) && !el.hasAttribute("slot")
      ) ?? null;
    }
    function highlightEl(el) {
      if (!el) {
        outline.style.opacity = "0";
        return;
      }
      const r = el.getBoundingClientRect();
      outline.style.opacity = "1";
      outline.style.translate = `${r.left}px ${r.top}px`;
      outline.style.width = r.width + "px";
      outline.style.height = r.height + "px";
      currentEl = el;
    }
    function findVisibleParent(el) {
      let p = el.parentElement;
      while (p) {
        if (p.checkVisibility() && p.clientWidth > 0 && p.clientHeight > 0 && p !== document.body && p !== document.documentElement)
          return p;
        p = p.parentElement;
      }
      return null;
    }
    function findVisibleChild(el) {
      let s = el.nextElementSibling;
      while (s) {
        if (s instanceof HTMLElement && s.checkVisibility() && s.clientWidth && s.clientHeight)
          return s;
        s = s.nextElementSibling;
      }
      for (const c of el.children) {
        if (c instanceof HTMLElement && c.checkVisibility() && c.clientWidth && c.clientHeight)
          return c;
      }
      return null;
    }
    function tick() {
      if (state === "complete") return;
      requestAnimationFrame(tick);
      if (state === "wait") {
        outline.style.opacity = "0";
        return;
      }
      if (state === "move-to-child-document") {
        outline.style.opacity = "0";
        overlay.style.pointerEvents = "none";
        state = "run";
        currentEl = null;
        return;
      }
      if (!document.hasFocus() || document.activeElement?.tagName === "IFRAME")
        window.focus();
      const el = pinned ?? getHovered();
      if (!el) {
        outline.style.opacity = "0";
        return;
      }
      if (el.tagName === "IFRAME" || el.tagName === "FRAME") {
        state = "move-to-child-document";
        return;
      }
      overlay.style.pointerEvents = "auto";
      highlightEl(el);
    }
    const onPointerMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (state === "wait") state = "run";
    };
    window.addEventListener("pointermove", onPointerMove);
    tick();
    return new Promise((resolve) => {
      function cleanup() {
        if (state === "complete") return;
        state = "complete";
        overlay.remove();
        outlineWrap.remove();
        toastEl?.remove();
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
        const el = pinned ?? currentEl;
        if (!el) {
          finish(null);
          return;
        }
        const attr = "data-penpot-pick";
        const id = Date.now();
        el.setAttribute(attr, String(id));
        finish(`[${attr}="${id}"]`);
      }
      function onClick(e) {
        e.stopPropagation();
        pick();
      }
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
          const sibling = e.key === "ArrowRight" ? (pinned ?? currentEl)?.nextElementSibling : (pinned ?? currentEl)?.previousElementSibling;
          if (sibling) {
            navBack.length = 0;
            navFwd.length = 0;
            pinned = sibling;
            highlightEl(pinned);
          }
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
  async function captureElement(selector) {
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
        const hex = "#" + [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, "0")).join("");
        return { hex, a: +(d[3] / 255).toFixed(3) };
      } catch {
        return null;
      }
    }
    function mapFontFamily(css) {
      if (!css) return "Source Sans Pro";
      const first = css.split(",")[0].trim().replace(/^"|"$/g, "").replace(/^'|'$/g, "");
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
        symbol: "Source Sans Pro"
      };
      return SYSTEM[key] ?? (first || "Source Sans Pro");
    }
    function splitTopLevel(str) {
      const parts = [];
      let depth = 0, start = 0;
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
      "to left top": 315
    };
    function cssAngleDeg(token) {
      if (token in TO_ANGLE) return TO_ANGLE[token];
      const deg = token.match(/^(-?[\d.]+)deg$/i);
      if (deg) return +deg[1];
      const turn = token.match(/^(-?[\d.]+)turn$/i);
      if (turn) return +turn[1] * 360;
      const rad = token.match(/^(-?[\d.]+)rad$/i);
      if (rad) return +rad[1] * 180 / Math.PI;
      return null;
    }
    function gradientPoints(angleDeg) {
      const r = angleDeg * Math.PI / 180;
      return {
        startX: +(0.5 - 0.5 * Math.sin(r)).toFixed(4),
        startY: +(0.5 + 0.5 * Math.cos(r)).toFixed(4),
        endX: +(0.5 + 0.5 * Math.sin(r)).toFixed(4),
        endY: +(0.5 - 0.5 * Math.cos(r)).toFixed(4)
      };
    }
    function parseGradientStops(tokens) {
      const stops = [];
      for (const tok of tokens) {
        const posPct = tok.match(/\s+([\d.]+)%\s*$/);
        const pos = posPct ? +posPct[1] / 100 : null;
        const colorStr = posPct ? tok.slice(0, tok.lastIndexOf(posPct[0])).trim() : tok.trim();
        const c = colorToHexA(colorStr);
        if (c) stops.push({ color: c.hex, opacity: c.a, position: pos });
      }
      if (stops.length > 0) {
        if (stops[0].position === null) stops[0].position = 0;
        if (stops[stops.length - 1].position === null)
          stops[stops.length - 1].position = 1;
        for (let i = 1; i < stops.length - 1; i++) {
          if (stops[i].position === null) {
            let lo = i - 1, hi = i + 1;
            while (hi < stops.length && stops[hi].position === null) hi++;
            const step = (stops[hi].position - stops[lo].position) / (hi - lo);
            stops[i].position = +(stops[lo].position + step * (i - lo)).toFixed(
              4
            );
          }
        }
      }
      return stops;
    }
    function parseLinearGradient(content) {
      const parts = splitTopLevel(content);
      let angleDeg = 180;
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
          stops
        },
        fillOpacity: 1
      };
    }
    function parseRadialGradient(content) {
      const parts = splitTopLevel(content);
      let stopStart = 0;
      if (parts.length > 1 && /^(circle|ellipse|closest|farthest|at\b)/.test(parts[0]))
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
          stops
        },
        fillOpacity: 1
      };
    }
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
    function parseFills(st) {
      const fills = [];
      const bc = colorToHexA(st.backgroundColor);
      if (bc) fills.push({ fillColor: bc.hex, fillOpacity: bc.a });
      const bgImg = st.backgroundImage;
      if (bgImg && bgImg !== "none") {
        const layers = splitTopLevel(bgImg);
        for (const layer of layers.reverse()) {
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
            repeat: (repList[i] || repList[0] || "repeat").trim()
          });
        }
      });
      return fills;
    }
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
        solid: "solid"
      };
      return {
        strokeColor: c.hex,
        strokeOpacity: c.a,
        strokeWidth: w,
        strokePosition: "inner",
        strokeStyle: styleMap[style] ?? "solid"
      };
    }
    function parseStrokes(st) {
      const strokes = [];
      const sides = [
        [st.borderTopWidth, st.borderTopStyle, st.borderTopColor],
        [st.borderRightWidth, st.borderRightStyle, st.borderRightColor],
        [st.borderBottomWidth, st.borderBottomStyle, st.borderBottomColor],
        [st.borderLeftWidth, st.borderLeftStyle, st.borderLeftColor]
      ];
      const seen = /* @__PURE__ */ new Set();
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
        strokeStyle: "solid"
      };
    }
    function parseShadowList(str) {
      if (!str || str === "none") return [];
      const shadows = [];
      const parts = splitTopLevel(str);
      for (const part of parts) {
        const p = part.trim();
        if (!p || p === "none") continue;
        const isInset = p.includes("inset");
        let s = p.replace("inset", "").trim();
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
          a: c.a
        });
      }
      return shadows;
    }
    function parseBorderRadius(st) {
      const tl = parseFloat(st.borderTopLeftRadius) || 0;
      const tr = parseFloat(st.borderTopRightRadius) || 0;
      const br = parseFloat(st.borderBottomRightRadius) || 0;
      const bl = parseFloat(st.borderBottomLeftRadius) || 0;
      if (!tl && !tr && !br && !bl) return null;
      if (tl === tr && tr === br && br === bl) return { all: tl };
      return { tl, tr, br, bl };
    }
    function parseBlur(st) {
      const m = (st.filter || "").match(/blur\(([\d.]+)px\)/);
      return m ? parseFloat(m[1]) : null;
    }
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
        sepia: 0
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
    function parseBackdropFilter(st) {
      const bdf = st.backdropFilter || st.webkitBackdropFilter || "";
      const m = bdf.match(/blur\(([\d.]+)px\)/);
      return m ? parseFloat(m[1]) : null;
    }
    function parseFilterDropShadows(st) {
      const filter = st.filter || "";
      if (!filter || filter === "none") return [];
      const shadows = [];
      let i = 0;
      while (i < filter.length) {
        const idx = filter.indexOf("drop-shadow(", i);
        if (idx === -1) break;
        let depth = 0, start = idx + 12, end = start;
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
        const parts = inner.split(/\s+(?![^(]*\))/);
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
          a: c.a
        });
      }
      return shadows;
    }
    function parseRotation(st) {
      const tf = st.transform || "";
      if (!tf || tf === "none") return 0;
      const m2d = tf.match(/matrix\(([^)]+)\)/);
      if (m2d) {
        const [a, b] = m2d[1].split(",").map(Number);
        const deg = -Math.round(Math.atan2(b, a) * (180 / Math.PI));
        return deg !== 0 ? deg : 0;
      }
      const m3d = tf.match(/matrix3d\(([^)]+)\)/);
      if (m3d) {
        const vals = m3d[1].split(",").map(Number);
        const deg = -Math.round(Math.atan2(vals[1], vals[0]) * (180 / Math.PI));
        return deg !== 0 ? deg : 0;
      }
      const rot = tf.match(/rotate(?:Z)?\(([-\d.]+)(deg|rad|turn)?\)/);
      if (rot) {
        let val = parseFloat(rot[1]);
        const unit = rot[2] || "deg";
        if (unit === "rad") val = val * 180 / Math.PI;
        else if (unit === "turn") val = val * 360;
        return -Math.round(val) || 0;
      }
      return 0;
    }
    function parseLayout(el, st) {
      const disp = st.display;
      const isFlex = disp === "flex" || disp === "inline-flex";
      const isGrid = disp === "grid" || disp === "inline-grid";
      if (!isFlex && !isGrid) return null;
      let pTop = parseFloat(st.paddingTop) || 0;
      let pRight = parseFloat(st.paddingRight) || 0;
      let pBottom = parseFloat(st.paddingBottom) || 0;
      let pLeft = parseFloat(st.paddingLeft) || 0;
      if ((st.scrollbarGutter || "").includes("stable") && el instanceof HTMLElement) {
        const borderLeft = parseFloat(st.borderLeftWidth) || 0;
        const borderRight = parseFloat(st.borderRightWidth) || 0;
        const gutterWidth = el.offsetWidth - el.clientWidth - borderLeft - borderRight;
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
      const cw = st.width;
      const ch = st.height;
      const isHug = disp === "inline-flex" || disp === "inline-grid" || cw === "fit-content" || cw === "max-content" || cw === "min-content";
      const isVHug = ch === "fit-content" || ch === "max-content" || ch === "min-content";
      if (isFlex) {
        const raw = st.flexDirection || "row";
        const dirMap = {
          row: "row",
          "row-reverse": "row-reverse",
          column: "column",
          "column-reverse": "column-reverse"
        };
        const normFlex = (v, def) => !v || v === "normal" ? def : v;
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
          verticalSizing: isVHug ? "auto" : "fix"
        };
      }
      if (isGrid) {
        const parseTrack = (tmpl) => (tmpl || "").split(/\s+/).filter(Boolean).map((v) => {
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
          paddingLeft: pLeft
        };
      }
      return null;
    }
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
      const w = st.width, h = st.height;
      const flexGrow = parseFloat(st.flexGrow) || 0;
      const hugW = w === "fit-content" || w === "max-content" || w === "min-content" || w === "auto";
      const hugH = h === "fit-content" || h === "max-content" || h === "min-content" || h === "auto";
      if (inFlex) {
        const dir = parentSt.flexDirection || "row";
        const isRow = dir === "row" || dir === "row-reverse";
        if (isRow) {
          lc.horizontalSizing = flexGrow > 0 ? "fill" : hugW ? "auto" : "fix";
          lc.verticalSizing = st.alignSelf === "stretch" ? "fill" : hugH ? "auto" : "fix";
        } else {
          lc.horizontalSizing = st.alignSelf === "stretch" ? "fill" : hugW ? "auto" : "fix";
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
              textFill: f
            };
        }
      }
      return { color: { hex: "#000000", a: 1 }, textFill: null };
    }
    function captureTextNodes(el, st, elRect) {
      const texts = [];
      const scrollLeft2 = window.scrollX;
      const scrollTop2 = window.scrollY;
      for (const node of el.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE) continue;
        const content = node.textContent.replace(/\s+/g, " ").trim();
        if (!content) continue;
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
          x: r.left + scrollLeft2 - elRect.left,
          y: r.top + scrollTop2 - elRect.top,
          w: r.width || elRect.width,
          h: r.height || fs * lineHeightRatio,
          fontFamily: mapFontFamily(st.fontFamily),
          fontSize: fs,
          fontWeight: st.fontWeight,
          fontStyle: st.fontStyle || "normal",
          color: c.color.hex,
          colorOpacity: c.color.a,
          ...c.textFill ? { textFill: c.textFill } : {},
          lineHeight: lineHeightRatio,
          letterSpacing: ls,
          textDecoration: st.textDecorationLine || st.textDecoration || "none",
          textTransform: st.textTransform || "none",
          textAlign: st.textAlign || "left",
          textShadows: parseShadowList(st.textShadow),
          whiteSpace: st.whiteSpace || "normal",
          textStrokes: textStroke ? [textStroke] : [],
          ...st.textOverflow && st.textOverflow !== "clip" ? { textOverflow: st.textOverflow } : {},
          ...st.wordBreak && st.wordBreak !== "normal" ? { wordBreak: st.wordBreak } : {},
          ...parseInt(st.webkitLineClamp, 10) > 0 ? { lineClamp: parseInt(st.webkitLineClamp, 10) } : {}
        });
      }
      return texts;
    }
    function collectInlineTexts(el, elRect) {
      const scrollLeft2 = window.scrollX;
      const scrollTop2 = window.scrollY;
      const texts = [];
      for (const child of el.children) {
        const cst = window.getComputedStyle(child);
        const disp = cst.display;
        if (disp !== "inline" && disp !== "inline-block") continue;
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
            x: r.left + scrollLeft2 - elRect.left,
            y: r.top + scrollTop2 - elRect.top,
            w: r.width || 10,
            h: r.height || fs * lineHeightRatio,
            fontFamily: mapFontFamily(cst.fontFamily),
            fontSize: fs,
            fontWeight: cst.fontWeight,
            fontStyle: cst.fontStyle || "normal",
            color: c.color.hex,
            colorOpacity: c.color.a,
            ...c.textFill ? { textFill: c.textFill } : {},
            lineHeight: lineHeightRatio,
            letterSpacing: parseFloat(cst.letterSpacing) || 0,
            textDecoration: cst.textDecorationLine || cst.textDecoration || "none",
            textTransform: cst.textTransform || "none",
            textAlign: cst.textAlign || "left"
          });
        }
      }
      return texts;
    }
    function mergeTextRuns(el, st, elRect, rawTexts) {
      if (rawTexts.length <= 1) return rawTexts;
      for (const child of el.children) {
        const cst = window.getComputedStyle(child);
        const d = cst.display;
        if (d !== "inline" && d !== "inline-block" && d !== "contents" && d !== "none") {
          return rawTexts;
        }
      }
      const fullText = (el.innerText || "").replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ").trim();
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
          letterSpacing: t.letterSpacing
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
          ...c.textFill ? { textFill: c.textFill } : {},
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
          ...st.textOverflow && st.textOverflow !== "clip" ? { textOverflow: st.textOverflow } : {},
          ...st.wordBreak && st.wordBreak !== "normal" ? { wordBreak: st.wordBreak } : {},
          ...parseInt(st.webkitLineClamp, 10) > 0 ? { lineClamp: parseInt(st.webkitLineClamp, 10) } : {},
          ...runs.length > 1 ? { runs } : {}
        }
      ];
    }
    const SKIP_TAGS = /* @__PURE__ */ new Set([
      "script",
      "style",
      "meta",
      "link",
      "noscript",
      "head",
      "template"
    ]);
    function shouldSkip(el, st) {
      if (!el || !(el instanceof Element)) return true;
      if (SKIP_TAGS.has(el.tagName.toLowerCase())) return true;
      if (st.display === "none") return true;
      if (st.visibility === "hidden" || st.visibility === "collapse") return true;
      if (st.opacity === "0") {
        const pos2 = st.position;
        const isAbsOrFixed2 = pos2 === "absolute" || pos2 === "fixed";
        const isOnlyChild = !!el.parentElement && el.parentElement.childElementCount === 1;
        if (isAbsOrFixed2 || isOnlyChild) return true;
      }
      const rect = el.getBoundingClientRect();
      if (st.display === "contents") return false;
      if (el instanceof HTMLImageElement && el.parentElement?.tagName === "PICTURE")
        return false;
      const pos = st.position;
      const isAbsOrFixed = pos === "absolute" || pos === "fixed";
      const parentDisp = el.parentElement ? window.getComputedStyle(el.parentElement).display : "";
      const isBlockParent = parentDisp === "block" || parentDisp === "inline-block";
      if ((rect.width === 0 || rect.height === 0) && (isAbsOrFixed || isBlockParent))
        return true;
      if (rect.width === 0 && rect.height === 0 && !(el instanceof SVGElement)) {
        if (el.shadowRoot || el.tagName.includes("-")) return false;
        return true;
      }
      return false;
    }
    const ZERO_TRANSFORMS = /* @__PURE__ */ new Set([
      "matrix(0, 0, 0, 1, 0, 0)",
      "matrix(0, 0, 0, 0, 0, 0)",
      "scaleX(0)",
      "scale(0)",
      "scaleY(0)"
    ]);
    function isZeroTransform(st) {
      return ZERO_TRANSFORMS.has(st.transform || "") && (st.position === "absolute" || st.position === "fixed");
    }
    function serializeSvgWithDefs(svgEl) {
      const uses = svgEl.querySelectorAll("use");
      let raw = svgEl.outerHTML;
      if (uses.length) {
        const extraDefs = /* @__PURE__ */ new Map();
        for (const useEl of uses) {
          const ref = useEl.getAttribute("href") || useEl.getAttribute("xlink:href") || "";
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
      if (raw.includes("currentColor") || raw.includes("currentcolor")) {
        const computedColor = window.getComputedStyle(svgEl).color;
        const colorHex = colorToHexA(computedColor);
        if (colorHex) {
          raw = raw.replace(/currentColor/gi, colorHex.hex);
        }
      }
      return raw;
    }
    function capturePseudo(el, pseudo) {
      const cs = window.getComputedStyle(el, pseudo);
      const content = cs.content;
      if (!content || content === "none") return null;
      if (cs.display === "none") return null;
      if (isZeroTransform(cs)) return null;
      const w = parseFloat(cs.width) || 0;
      const h = parseFloat(cs.height) || 0;
      if (w < 1 && h < 1) return null;
      const isEmptyContent = content === '""' || content === "''" || content === "normal";
      if (isEmptyContent) {
        const hasFill = cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent";
        const hasBgImage = cs.backgroundImage && cs.backgroundImage !== "none";
        const hasBorder = parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderRightWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0;
        if (!hasFill && !hasBgImage && !hasBorder) return null;
      }
      const pos = cs.position;
      let x = 0, y = 0;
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
        h: Math.max(1, h)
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
            textTransform: cs.textTransform || "none"
          }
        ];
      }
      return node;
    }
    function hasBoxDecoration(cst) {
      const bg = cst.backgroundColor;
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return true;
      if (cst.backgroundImage && cst.backgroundImage !== "none") return true;
      const bw = parseFloat(cst.borderTopWidth) + parseFloat(cst.borderRightWidth) + parseFloat(cst.borderBottomWidth) + parseFloat(cst.borderLeftWidth);
      if (bw > 0) return true;
      const br = cst.borderRadius;
      if (br && br !== "0px" && br !== "0") return true;
      return false;
    }
    const scrollLeft = window.scrollX;
    const scrollTop = window.scrollY;
    const walkedElements = /* @__PURE__ */ new WeakSet();
    function walk(el, parentAbsLeft, parentAbsTop, parentSt) {
      if (!(el instanceof Element)) return null;
      if (el instanceof HTMLBRElement) return null;
      if (walkedElements.has(el)) return null;
      walkedElements.add(el);
      const st = window.getComputedStyle(el);
      if (shouldSkip(el, st)) return null;
      const rect = el.getBoundingClientRect();
      const absLeft = rect.left + scrollLeft;
      const absTop = rect.top + scrollTop;
      if (el instanceof HTMLSlotElement) {
        const assigned = el.assignedElements();
        const source = assigned.length > 0 ? assigned : [...el.children];
        const kids = [];
        for (const child of source) {
          const node2 = walk(child, parentAbsLeft, parentAbsTop, parentSt);
          if (node2) kids.push(node2);
        }
        if (!kids.length) return null;
        if (kids.length === 1) return kids[0];
        return { kind: "passthrough", children: kids, texts: [] };
      }
      const disp = st.display;
      const tagUpper = el.tagName.toUpperCase();
      const isPassthrough = disp === "contents" || disp === "inline" && !["IMG", "SVG", "CANVAS", "VIDEO"].includes(tagUpper) && !hasBoxDecoration(st);
      if (isPassthrough) {
        const children2 = [];
        const childSource = [
          ...el.shadowRoot ? [...el.shadowRoot.children] : [],
          ...el.children
        ];
        for (const child of childSource) {
          const node2 = walk(child, parentAbsLeft, parentAbsTop, parentSt);
          if (node2) children2.push(node2);
        }
        const texts = collectInlineTexts(el, {
          left: parentAbsLeft,
          top: parentAbsTop,
          width: rect.width,
          height: rect.height
        });
        if (texts.length && !children2.length) {
          return { kind: "inline-texts", texts };
        }
        if (!children2.length && !texts.length) return null;
        return { kind: "passthrough", children: children2, texts };
      }
      if (el.tagName === "SVG" || el.tagName === "svg" || el instanceof SVGElement) {
        const svgEl = el.tagName === "SVG" || el.tagName === "svg" ? el : el.closest("svg");
        const svgTitle = svgEl ? svgEl.querySelector("title")?.textContent?.trim() : null;
        return {
          kind: "svg",
          name: el.getAttribute("aria-label") || el.getAttribute("data-name") || el.id || svgTitle || "svg",
          x: absLeft - parentAbsLeft,
          y: absTop - parentAbsTop,
          w: Math.max(1, rect.width),
          h: Math.max(1, rect.height),
          svgContent: svgEl ? serializeSvgWithDefs(svgEl) : ""
        };
      }
      if (el instanceof HTMLImageElement) {
        const imgSrc = el.currentSrc || el.src || "";
        if (imgSrc.startsWith("data:image/svg+xml") && el.parentElement?.querySelector("picture img")) {
          return null;
        }
      }
      let effectiveRect = rect;
      if (el instanceof HTMLImageElement && el.parentElement?.tagName === "PICTURE" && rect.width === 0 && rect.height === 0) {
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
      const textSnippet = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) || null;
      const node = {
        kind: isVideoEl ? "video" : isMediaEl ? "image" : "frame",
        name: el.getAttribute("aria-label") || el.getAttribute("alt") || el.getAttribute("data-name") || el.getAttribute("data-testid") || el.getAttribute("title") || el.id || textSnippet || el.tagName.toLowerCase(),
        x: effectiveRect.left + scrollLeft - parentAbsLeft,
        y: effectiveRect.top + scrollTop - parentAbsTop,
        w: Math.max(1, effectiveRect.width),
        h: Math.max(1, effectiveRect.height)
      };
      if (el instanceof HTMLImageElement) {
        const cur = el.currentSrc || "";
        const base = el.src || "";
        const curIsWebp = cur.includes("f=webp") || cur.includes("format=webp") || cur.includes(".webp");
        node.src = curIsWebp && base && !base.startsWith("data:") && base !== cur ? base : cur || base;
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
          } catch (_) {
          }
        }
      } else if (el instanceof HTMLCanvasElement) {
        if (rect.width * rect.height < 2e6) {
          try {
            node.src = el.toDataURL("image/png");
          } catch (_) {
          }
        }
      }
      const opacity = parseFloat(st.opacity);
      if (!isNaN(opacity) && opacity < 1) node.opacity = +opacity.toFixed(3);
      if (st.overflow === "hidden" || st.overflow === "clip")
        node.clipContent = true;
      const blur = parseBlur(st);
      if (blur) node.blur = blur;
      const fills = parseFills(st);
      if (fills.length) {
        node.fills = fills;
      } else if (parentSt === null) {
        const inherited = resolveAncestorBgColor(el);
        if (inherited)
          node.fills = [{ fillColor: inherited.hex, fillOpacity: inherited.a }];
      }
      const imgFills = parseImgFills(st);
      if (imgFills.length) node.imgFills = imgFills;
      const strokes = parseStrokes(st);
      if (strokes.length) node.strokes = strokes;
      const shadows = [
        ...parseShadowList(st.boxShadow),
        ...parseFilterDropShadows(st)
      ];
      if (shadows.length) node.shadows = shadows;
      const br = parseBorderRadius(st);
      if (br) node.borderRadius = br;
      const rot = parseRotation(st);
      if (rot) node.rotation = rot;
      const blend = st.mixBlendMode;
      if (blend && blend !== "normal") node.blendMode = blend;
      const layout = parseLayout(el, st);
      if (layout) node.layout = layout;
      const lc = parseLayoutChild(el, st, parentSt);
      if (lc) node.layoutChild = lc;
      const rawTexts = captureTextNodes(el, st, {
        left: absLeft,
        top: absTop,
        width: rect.width,
        height: rect.height
      });
      const inlineTexts = collectInlineTexts(el, {
        left: absLeft,
        top: absTop,
        width: rect.width,
        height: rect.height
      });
      const allTexts = [...rawTexts, ...inlineTexts];
      if (allTexts.length) {
        node.texts = mergeTextRuns(el, st, rect, allTexts);
      }
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        const value = el.value;
        if (value) {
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
              rect.width - (parseFloat(st.paddingLeft) || 0) - (parseFloat(st.paddingRight) || 0)
            ),
            h: Math.max(
              1,
              rect.height - (parseFloat(st.paddingTop) || 0) - (parseFloat(st.paddingBottom) || 0)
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
            textTransform: "none"
          });
        } else if (el.placeholder) {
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
              rect.width - (parseFloat(st.paddingLeft) || 0) - (parseFloat(st.paddingRight) || 0)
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
            textTransform: "none"
          });
        }
      }
      if (el instanceof HTMLSelectElement) {
        const selected = el.options[el.selectedIndex];
        const text = selected ? selected.text : el.options[0]?.text ?? "";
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
            textTransform: "none"
          });
        }
      }
      const children = [];
      const beforeNode = capturePseudo(el, "::before");
      if (beforeNode) children.push(beforeNode);
      const shadowChildren = el.shadowRoot ? [...el.shadowRoot.children] : [];
      const lightChildren = [...el.children];
      const allChildren = [...shadowChildren, ...lightChildren];
      for (const child of allChildren) {
        const cst = window.getComputedStyle(child);
        const cDisp = cst.display;
        if ((cDisp === "inline" || cDisp === "inline-block") && child.children.length === 0 && child.childNodes.length === 1 && child.childNodes[0]?.nodeType === Node.TEXT_NODE && !hasBoxDecoration(cst)) {
          continue;
        }
        if (child.tagName === "A" && child.hasAttribute("slot") && cst.position === "absolute") {
          continue;
        }
        const childNode = walk(child, absLeft, absTop, st);
        if (childNode) children.push(childNode);
      }
      const afterNode = capturePseudo(el, "::after");
      if (afterNode) children.push(afterNode);
      if (children.length) node.children = children;
      return node;
    }
    function updateProgress(ratio) {
      const host = document.getElementById("penpot-snap-toast");
      if (!host) return;
      const bar = host.shadowRoot?.querySelector(".ps-bar__meter");
      if (!bar) return;
      if (ratio === null) {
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
      if (el.hasAttribute("slot") && el.parentElement) {
        el = el.parentElement;
      }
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
        let countNodes = function(node) {
          if (!(node instanceof Element)) return;
          totalNodes++;
          for (const child of node.children) countNodes(child);
        };
        let totalNodes = 0;
        countNodes(el);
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
  function showToast(message, duration = 3e3, variant = "default", { showProgressBar = false, iconColor = null, hideOnHover = false } = {}) {
    const HOST_ID = "penpot-snap-toast";
    const ICON_COLOR = iconColor ?? "#000000";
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
    const existing = document.getElementById(HOST_ID);
    if (existing?.hasAttribute("data-removing")) {
      existing.remove();
    }
    if (existing?.shadowRoot) {
      const shadow2 = existing.shadowRoot;
      const wrapper = shadow2.querySelector(".ps-bar__track");
      const oldItem = shadow2.querySelector(".ps-bar__slide");
      if (oldItem) {
        oldItem.addEventListener("transitionend", () => oldItem.remove(), {
          once: true
        });
        Object.assign(oldItem.style, {
          transform: "translate(-50%, -20px)",
          opacity: "0",
          filter: "blur(3px)"
        });
      }
      const newItem = document.createElement("div");
      newItem.className = "ps-bar__slide";
      newItem.innerHTML = message;
      wrapper?.appendChild(newItem);
      requestAnimationFrame(
        () => requestAnimationFrame(() => {
          if (wrapper && newItem) {
            const w = Math.max(
              newItem.offsetWidth,
              newItem.getBoundingClientRect().width
            );
            if (w > 0) wrapper.style.width = w + "px";
          }
        })
      );
      const toastEl = shadow2.querySelector(".ps-bar");
      if (variant === "success") toastEl?.setAttribute("data-done", "");
      else toastEl?.removeAttribute("data-done");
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

      ${hideOnHover ? `
      .ps-bar__dock:hover .ps-bar {
        opacity: 0;
        pointer-events: none;
        transition: opacity 180ms ease;
      }` : ""}
    </style>
    <div class="ps-bar__dock">
      <div class="ps-bar"${variant === "success" ? " data-done" : ""}>
        <svg class="ps-bar__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 261.92 345.94" width="14" height="18">
          <g transform="translate(136.64258,-280.3457)">
            <path fill="${ICON_COLOR}" d="m -68.324219,280.3457 -36.376951,51.23633 0,28.96289 -31.65625,15.05664 -0.28516,-0.13476 0,11.90234 0,177.05078 123.417971,58.30664 7.5429684,3.56055 7.5410156,-3.56055 123.419925,-58.30664 0,-188.95312 -0.23242,0.10937 -31.666021,-15.06055 0,-28.93359 -1.107421,-1.55859 -35.271485,-49.67774 -36.378906,51.23633 0,0.0508 -26.4707032,-37.28125 -26.2656248,36.99414 -0.939453,-1.32226 -35.271485,-49.67774 z m 6.435547,29.76172 14.070313,19.81641 -41.011719,0 13.90625,-19.58399 13.035156,-0.23242 z m 125.326172,0 14.070312,19.81641 -41.011718,0 13.904297,-19.58399 13.037109,-0.23242 z m -62.84960938,14.00781 14.07031238,19.81446 -41.009765,0 13.904296,-19.58399 13.03515662,-0.23047 z m -93.30664062,15.79493 19.451172,0 0,65.49609 -19.451172,-9.18945 0,-56.30664 z m 29.4375,0 19.353516,0 -0.002,79.35546 -19.353515,-9.14257 0.002,-70.21289 z m 95.886719,0 19.453125,0 -0.002,70.14648 -19.449219,9.1875 -0.002,-79.33398 z m 29.4375,0 19.353515,0 0,56.28515 -19.353515,9.14258 0,-65.42773 z m -92.285157,14.00586 19.451172,0 0,81.0039 -19.451172,-9.18945 0,-71.81445 z m 29.4375005,0 19.3535155,0 -0.002,71.9707 -19.35351562,9.14453 0.001953,-81.11523 z m 94.1835935,21.52539 17.125004,7.00195 -17.125004,8.08984 0,-15.09179 z m -198.080076,0.0254 0,15.08984 -17.12305,-8.08984 17.12305,-7 z m -16.85938,23.80859 108.335941,51.17773 0,155.58985 -108.335941,-51.17774 0,-155.58984 z m 231.75586,0 0,155.58984 -108.335935,51.17774 0,-155.58985 108.335935,-51.17773 z"/>
          </g>
        </svg>
        <svg class="ps-bar__check" width="20" height="20" viewBox="0 0 20 20">
          <path fill-rule="evenodd" clip-rule="evenodd" fill="${ICON_COLOR}"
            d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"/>
        </svg>
        <div class="ps-bar__body">
          <div class="ps-bar__track">
            <div class="ps-bar__slide">${message}</div>
          </div>
        </div>
        ${showProgressBar ? `<div class="ps-bar__meter ps-bar__meter--sweep"></div>` : ""}
      </div>
    </div>`;
    requestAnimationFrame(
      () => requestAnimationFrame(() => {
        const wr = shadow.querySelector(".ps-bar__track");
        const it = shadow.querySelector(".ps-bar__slide");
        if (wr && it) {
          const w = Math.max(it.offsetWidth, it.getBoundingClientRect().width);
          if (w > 0) wr.style.width = w + "px";
        }
      })
    );
    if (duration > 0) {
      host.dataset.toastTimer = String(setTimeout(dismiss, duration));
    }
  }
  function showPickedIndicator(selector) {
    const IDS = {
      blanket: "ps-blanket",
      spinner: "ps-spinner",
      fade: "ps-picker-fade",
      styles: "ps-indicator-styles"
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
      "@keyframes ps-rotate{to{rotate:360deg}}",
      "@keyframes ps-fade-in{from{opacity:0}to{opacity:1}}",
      "@keyframes ps-fade-out{from{opacity:1}to{opacity:0}}"
    ].join("");
    document.head?.appendChild(style);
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
      animation: "ps-fade-in 250ms ease-out forwards"
    });
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.style.cssText = "position:absolute;inset:0;";
    const rectEl = document.createElementNS(svgNS, "rect");
    const perimeter = 2 * (w + h);
    rectEl.setAttribute("x", "1");
    rectEl.setAttribute("y", "1");
    rectEl.setAttribute("width", String(Math.max(1, w - 2)));
    rectEl.setAttribute("height", String(Math.max(1, h - 2)));
    rectEl.setAttribute("rx", String(parseFloat(br) || 0));
    rectEl.setAttribute("fill", "none");
    rectEl.setAttribute("stroke", "#7c5cbf");
    rectEl.setAttribute("stroke-width", "2");
    rectEl.setAttribute(
      "stroke-dasharray",
      `${perimeter * 0.25} ${perimeter * 0.75}`
    );
    rectEl.style.cssText = `animation: ps-rotate 2s linear infinite; transform-origin: center;`;
    rectEl.animate([{ strokeDashoffset: perimeter }, { strokeDashoffset: 0 }], {
      duration: 1800,
      iterations: Infinity,
      easing: "linear"
    });
    svg.appendChild(rectEl);
    spinner.appendChild(svg);
    const fade = document.createElement("div");
    fade.id = IDS.fade;
    Object.assign(fade.style, {
      position: "absolute",
      top: top + "px",
      left: left + "px",
      width: w + "px",
      height: h + "px",
      borderRadius: br || "0px",
      border: "2px solid #7c5cbf",
      boxSizing: "border-box",
      pointerEvents: "none",
      animation: "ps-fade-out 300ms ease-out forwards",
      zIndex: "2147483646"
    });
    const blanket = document.createElement("div");
    blanket.id = IDS.blanket;
    Object.assign(blanket.style, {
      position: "fixed",
      inset: "0",
      zIndex: "2147483646",
      cursor: "wait"
    });
    document.body.appendChild(blanket);
    document.body.appendChild(fade);
    document.body.appendChild(spinner);
  }
  function hidePickedIndicator() {
    const spinner = document.getElementById("ps-spinner");
    if (!spinner) return;
    spinner.style.animation = "ps-fade-out 200ms ease-in forwards";
    const cleanup = () => {
      [
        "ps-spinner",
        "ps-blanket",
        "ps-picker-fade",
        "ps-indicator-styles"
      ].forEach((id) => document.getElementById(id)?.remove());
    };
    spinner.addEventListener("animationend", cleanup, { once: true });
    setTimeout(cleanup, 350);
  }
  function checkAndNudgePlugin() {
    const STORAGE_KEY = "penpotVisualFetchNudgeDismissed";
    const PLUGIN_URL = "http://localhost:7654/manifest.json";
    const NUDGE_ID = "penpot-vf-nudge";
    if (document.getElementById(NUDGE_ID)) return;
    chrome.storage.local.get(STORAGE_KEY, (data) => {
      if (data[STORAGE_KEY]) return;
      if (document.getElementById(NUDGE_ID)) return;
      let detected = false;
      for (const key of Object.keys(localStorage)) {
        try {
          const val = localStorage.getItem(key);
          if (val && val.includes("localhost:7654")) {
            detected = true;
            break;
          }
        } catch {
        }
      }
      if (!detected) {
        for (const el of document.querySelectorAll("iframe")) {
          if ((el.src || "").includes("localhost:7654")) {
            detected = true;
            break;
          }
        }
      }
      if (detected) return;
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
        "overflow:hidden"
      ].join(";");
      const inner = document.createElement("div");
      inner.style.cssText = "padding:14px 16px;display:flex;flex-direction:column;gap:10px;";
      const topRow = document.createElement("div");
      topRow.style.cssText = "display:flex;gap:8px;align-items:flex-start;";
      const iconSpan = document.createElement("span");
      iconSpan.style.cssText = "display:inline-flex;align-items:center;flex-shrink:0;margin-top:2px;";
      iconSpan.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 261.92 345.94" width="12" height="16"><g transform="translate(136.64258,-280.3457)"><path fill="#000000" d="m -68.324219,280.3457 -36.376951,51.23633 0,28.96289 -31.65625,15.05664 -0.28516,-0.13476 0,11.90234 0,177.05078 123.417971,58.30664 7.5429684,3.56055 7.5410156,-3.56055 123.419925,-58.30664 0,-188.95312 -0.23242,0.10937 -31.666021,-15.06055 0,-28.93359 -1.107421,-1.55859 -35.271485,-49.67774 -36.378906,51.23633 0,0.0508 -26.4707032,-37.28125 -26.2656248,36.99414 -0.939453,-1.32226 -35.271485,-49.67774 z m 6.435547,29.76172 14.070313,19.81641 -41.011719,0 13.90625,-19.58399 13.035156,-0.23242 z m 125.326172,0 14.070312,19.81641 -41.011718,0 13.904297,-19.58399 13.037109,-0.23242 z m -62.84960938,14.00781 14.07031238,19.81446 -41.009765,0 13.904296,-19.58399 13.03515662,-0.23047 z m -93.30664062,15.79493 19.451172,0 0,65.49609 -19.451172,-9.18945 0,-56.30664 z m 29.4375,0 19.353516,0 -0.002,79.35546 -19.353515,-9.14257 0.002,-70.21289 z m 95.886719,0 19.453125,0 -0.002,70.14648 -19.449219,9.1875 -0.002,-79.33398 z m 29.4375,0 19.353515,0 0,56.28515 -19.353515,9.14258 0,-65.42773 z m -92.285157,14.00586 19.451172,0 0,81.0039 -19.451172,-9.18945 0,-71.81445 z m 29.4375005,0 19.3535155,0 -0.002,71.9707 -19.35351562,9.14453 0.001953,-81.11523 z m 94.1835935,21.52539 17.125004,7.00195 -17.125004,8.08984 0,-15.09179 z m -198.080076,0.0254 0,15.08984 -17.12305,-8.08984 17.12305,-7 z m -16.85938,23.80859 108.335941,51.17773 0,155.58985 -108.335941,-51.17774 0,-155.58984 z m 231.75586,0 0,155.58984 -108.335935,51.17774 0,-155.58985 108.335935,-51.17773 z"/></g></svg>`;
      const msg = document.createElement("div");
      msg.style.cssText = "flex:1;font-size:13px;line-height:1.5;color:rgba(0,0,0,0.65);";
      const title = document.createElement("span");
      title.textContent = "Penpot Visual Fetch Plugin";
      title.style.cssText = "display:block;font-weight:600;font-size:13px;color:rgba(0,0,0,0.85);margin-bottom:4px;";
      const body = document.createElement("span");
      body.textContent = "To paste captured elements, install the plugin. Open the plugin manager in Penpot and add this URL:";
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
        "border:1px solid rgba(124,92,191,0.18)"
      ].join(";");
      msg.appendChild(title);
      msg.appendChild(body);
      msg.appendChild(urlBox);
      const closeBtn = document.createElement("button");
      closeBtn.textContent = "\u2715";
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
        "margin-top:1px"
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
        "-webkit-font-smoothing:antialiased"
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
  chrome.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === "install") {
      chrome.tabs.create({ url: "https://penpot.app" });
    }
  });
  chrome.action.onClicked.addListener(async (tab) => {
    await chrome.action.disable(tab.id);
    chrome.scripting.executeScript(
      { target: { tabId: tab.id, allFrames: true }, func: pickElement },
      async (results) => {
        void chrome.runtime.lastError;
        const picked = (results ?? []).find((r) => r.result != null);
        const selector = picked?.result;
        const frameId = picked?.frameId ?? null;
        if (!selector) {
          await chrome.action.enable(tab.id);
          return;
        }
        await chrome.scripting.executeScript({
          target: {
            tabId: tab.id,
            ...frameId != null ? { frameIds: [frameId] } : {}
          },
          func: showPickedIndicator,
          args: [selector]
        }).catch(() => {
        });
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: showToast,
          args: [
            "Capturing\u2026",
            0,
            "default",
            { showProgressBar: true, iconColor: "#CCCCCC" }
          ]
        });
        const [captureResult] = await chrome.scripting.executeScript({
          target: {
            tabId: tab.id,
            ...frameId != null ? { frameIds: [frameId] } : {}
          },
          func: captureElement,
          args: [selector]
        });
        const data = captureResult?.result;
        await chrome.scripting.executeScript({
          target: {
            tabId: tab.id,
            ...frameId != null ? { frameIds: [frameId] } : {}
          },
          func: hidePickedIndicator
        }).catch(() => {
        });
        if (data?.status === "aborted") {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: showToast,
            args: ["Cancelled.", 2e3]
          }).catch(() => {
          });
        } else if (!data || data.status !== "success") {
          const errMsg = data?.error ?? "unknown";
          console.error("[Penpot VF] Capture failed:", errMsg);
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: showToast,
            args: ["Error: " + errMsg]
          }).catch(() => {
          });
        } else {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: writeToClipboard,
            args: [data.json]
          });
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: showToast,
            args: ["Copied! Paste into Penpot.", 4e3, "success"]
          });
        }
        await chrome.action.enable(tab.id);
      }
    );
  });
  function isPenpotTab(url) {
    try {
      const { hostname } = new URL(url);
      return hostname === "penpot.app" || hostname.endsWith(".penpot.app");
    } catch {
      return false;
    }
  }
  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status !== "complete") return;
    if (!tab.url || !isPenpotTab(tab.url)) return;
    chrome.scripting.executeScript({ target: { tabId }, func: checkAndNudgePlugin }).catch(() => {
    });
  });
  chrome.tabs.onActivated.addListener(async ({ tabId }) => {
    const tab = await chrome.tabs.get(tabId).catch(() => null);
    if (!tab?.url || !isPenpotTab(tab.url)) return;
    chrome.scripting.executeScript({ target: { tabId }, func: checkAndNudgePlugin }).catch(() => {
    });
  });
})();
//# sourceMappingURL=background.js.map
