<?php defined( 'ABSPATH' ) || exit; ?>
/* Cover creator: draws a KDP paperback wrap on a canvas in INCH units, exports PDF/PNG/ebook JPEG. */
(function () {
  "use strict";
  const C = NQV.cover, R = KDPRules;
  const $ = (id) => document.getElementById(id);
  const FONTS = ["Georgia", "Times New Roman", "Palatino Linotype", "Arial", "Verdana", "Trebuchet MS", "Impact", "Courier New", "Brush Script MT", "Copperplate"];
  const PRESETS = [
    ["Midnight gold", "#1f2a44", "#0b1020", "#f5f1e6", "#d4a84b"], ["Romance blush", "#f4c6cf", "#c9506d", "#ffffff", "#fff2c6"],
    ["Thriller noir", "#2b2b2b", "#050505", "#f2f2f2", "#d62828"], ["Fantasy twilight", "#3a2a6b", "#12082e", "#f3e9ff", "#e0b3ff"],
    ["Cozy sage", "#dfe8d5", "#a6bf98", "#2b3a2b", "#7a5c3a"], ["Business navy", "#16325c", "#0a1a33", "#ffffff", "#f2a900"],
    ["Kids sunshine", "#ffe066", "#ff9f1c", "#1d3557", "#e63946"], ["Journal cream", "#f6efe0", "#e4d7bb", "#3b2f23", "#a4572f"],
    ["Mystery teal", "#14565c", "#082b2e", "#eaf7f5", "#f4b942"],
  ];
  const S = {
    trim: "6 x 9", pages: 120, paper: "white", preset: "0", bg1: "#1f2a44", bg2: "#0b1020", fg: "#f5f1e6", accent: "#d4a84b",
    imgMode: "front", overlay: 0.25, title: "Your Book Title", subtitle: "A clear promise to the reader", author: "Author Name",
    font: "Georgia", titleSize: 54, blurb: "Write your book description here. Say who it is for, what problem it solves, and why they should read it.", spine: "", guides: true,
    pos: { title: [0.5, 0.3], subtitle: [0.5, 0.5], author: [0.5, 0.9], blurb: [0.5, 0.4] },
  };
  let img = null, boxes = {}, drag = null, dims = null;

  // ---- setup of selects and saved state ----
  C.TRIMS.forEach((t) => $("trim").add(new Option(t.label + " in", t.label, false, t.label === S.trim)));
  FONTS.forEach((f) => $("font").add(new Option(f, f, false, f === S.font)));
  PRESETS.forEach((p, i) => $("preset").add(new Option(p[0], String(i))));
  try {
    const saved = JSON.parse(localStorage.getItem("kdp_cover_v1") || "null");
    if (saved && saved.v === 1) Object.assign(S, saved.s, { pos: Object.assign(S.pos, saved.s.pos) });
  } catch (e) { /* storage blocked */ }
  const m = /pal=([0-9a-f,#]+)/i.exec(location.hash || "");
  if (m) { // palette handed over from the Niche Quick View extension
    const c = m[1].split(",").map((x) => "#" + x.replace("#", "")).filter((x) => /^#[0-9a-f]{6}$/i.test(x));
    if (c[0]) { S.bg1 = c[0]; S.bg2 = c[1] || c[0]; S.fg = lum(S.bg1) > 0.5 ? "#1a1a1a" : "#f5f5f5"; if (c[2]) S.accent = c[2]; }
  }
  function lum(hex) { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
  function syncInputs() {
    document.querySelectorAll("[data-k]").forEach((el) => {
      const k = el.dataset.k;
      if (el.type === "checkbox") el.checked = !!S[k]; else if (S[k] != null) el.value = S[k];
    });
  }
  syncInputs();

  // ---- drawing (all coordinates in inches) ----
  function gradient(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, S.bg1); g.addColorStop(1, S.bg2);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  function drawImageCover(ctx, x, y, w, h) {
    if (!img) return;
    const k = Math.max(w / img.width, h / img.height), iw = img.width * k, ih = img.height * k;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
    if (S.overlay > 0) { ctx.fillStyle = `rgba(0,0,0,${S.overlay})`; ctx.fillRect(x, y, w, h); }
    ctx.restore();
  }
  function wrap(ctx, text, maxW) {
    const lines = [];
    String(text).split("\n").forEach((para) => {
      let line = "";
      para.split(/\s+/).filter(Boolean).forEach((w) => {
        const t = line ? line + " " + w : w;
        if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
      });
      lines.push(line);
    });
    return lines;
  }
  // Draws centred, wrapped text in a rect using fractional position; returns its bounding box.
  function textBlock(ctx, id, text, rect, sizePt, o) {
    if (!text) return null;
    const sizeIn = sizePt / 72, maxW = rect.w * (o.width || 0.8);
    ctx.font = `${o.bold ? "700 " : ""}${sizeIn}px "${S.font}", serif`;
    ctx.fillStyle = o.color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const lines = wrap(ctx, text, maxW), lh = sizeIn * 1.15;
    const cx = rect.x + S.pos[id][0] * rect.w, cy = rect.y + S.pos[id][1] * rect.h;
    lines.forEach((l, i) => ctx.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lh));
    const bw = Math.min(maxW, Math.max(...lines.map((l) => ctx.measureText(l).width))), bh = lines.length * lh;
    return { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh };
  }
  function frontPanel(ctx, rect, rec) {
    const t = S.titleSize;
    rec.title = textBlock(ctx, "title", S.title, rect, t, { color: S.fg, bold: true, width: 0.82 });
    rec.subtitle = textBlock(ctx, "subtitle", S.subtitle, rect, Math.max(10, t * 0.38), { color: S.accent, width: 0.8 });
    rec.author = textBlock(ctx, "author", S.author, rect, Math.max(10, t * 0.42), { color: S.fg, bold: true, width: 0.8 });
  }
  function drawWrap(ctx, d, guides) {
    boxes = {};
    gradient(ctx, 0, 0, d.width, d.height);
    if (img && S.imgMode === "full") drawImageCover(ctx, 0, 0, d.width, d.height);
    if (img && S.imgMode === "front") drawImageCover(ctx, d.front.x, 0, d.front.w + d.bleed, d.height);
    frontPanel(ctx, d.front, boxes);
    boxes.blurb = textBlock(ctx, "blurb", S.blurb, d.back, 12, { color: S.fg, width: 0.78 });
    if (d.spineText) {
      const text = S.spine || [S.title, S.author].filter(Boolean).join("   ·   ");
      const size = Math.min(26, Math.max(7, d.spine * 72 * 0.55));
      ctx.save(); ctx.translate(d.back.x + d.back.w + d.spine / 2, d.height / 2); ctx.rotate(Math.PI / 2);
      ctx.font = `700 ${size / 72}px "${S.font}", serif`; ctx.fillStyle = S.fg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 0, d.height - 1.5); ctx.restore();
    }
    if (guides) drawGuides(ctx, d);
  }
  function drawGuides(ctx, d) {
    const line = (c, dash) => { ctx.strokeStyle = c; ctx.lineWidth = 0.015; ctx.setLineDash(dash); };
    const B = d.bleed, sp = d.spine, tw = d.trim.w, th = d.trim.h, sx = B + tw;
    line("#e11d48", [0.06, 0.04]); ctx.strokeRect(B, B, d.width - 2 * B, d.height - 2 * B);
    line("#2563eb", [0.04, 0.03]);
    ctx.strokeRect(B + C.SAFE, B + C.SAFE, tw - 2 * C.SAFE, th - 2 * C.SAFE);
    ctx.strokeRect(sx + sp + C.SAFE, B + C.SAFE, tw - 2 * C.SAFE, th - 2 * C.SAFE);
    line("#16a34a", []); [sx, sx + sp].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, d.height); ctx.stroke(); });
    ctx.setLineDash([]); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.lineWidth = 0.01;
    const bx = B + tw - C.SAFE - 2, by = B + th - C.SAFE - 1.2;
    ctx.fillRect(bx, by, 2, 1.2); ctx.strokeRect(bx, by, 2, 1.2);
    ctx.fillStyle = "#111"; ctx.font = "0.14px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("KDP barcode area", bx + 1, by + 0.6);
  }

  const cv = $("cv");
  function current() {
    try {
      const trim = C.TRIMS.find((t) => t.label === S.trim) || C.TRIMS[3];
      dims = C.coverDims(trim, parseInt(S.pages, 10), S.paper);
      $("dims").textContent = `Spine ${dims.spine}" · full wrap ${dims.width}" x ${dims.height}" · ${dims.px.w} x ${dims.px.h} px at 300 dpi${dims.spineText ? "" : " · no spine text under 80 pages"}`;
      return dims;
    } catch (e) { dims = null; $("dims").textContent = e.message; return null; }
  }
  function render() {
    const d = current();
    if (!d) return;
    const w = Math.min(1100, Math.max(300, cv.parentElement.clientWidth - 24 || 900)), ppi = w / d.width;
    cv.width = Math.round(w); cv.height = Math.round(d.height * ppi);
    const ctx = cv.getContext("2d");
    ctx.setTransform(ppi, 0, 0, ppi, 0, 0);
    drawWrap(ctx, d, S.guides);
    try { localStorage.setItem("kdp_cover_v1", JSON.stringify({ v: 1, s: S })); } catch (e) { /* storage blocked */ }
  }

  // ---- inputs ----
  document.addEventListener("input", (e) => {
    const k = e.target.dataset && e.target.dataset.k;
    if (!k) return;
    S[k] = e.target.type === "checkbox" ? e.target.checked : e.target.type === "range" ? parseFloat(e.target.value) : e.target.value;
    if (k === "titleSize") S.titleSize = parseInt(e.target.value, 10) || 12;
    if (k === "preset") {
      const p = PRESETS[parseInt(e.target.value, 10)];
      if (p) { [S.bg1, S.bg2, S.fg, S.accent] = p.slice(1); syncInputs(); }
    }
    render();
  });
  document.addEventListener("change", (e) => { if (e.target.dataset && ["trim", "paper", "pages"].includes(e.target.dataset.k)) render(); });
  $("img").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { img = im; render(); };
    im.onerror = () => { $("status").textContent = "Could not read that image."; };
    im.src = url;
  });
  $("imgClear").addEventListener("click", () => { img = null; $("img").value = ""; render(); });
  window.addEventListener("resize", render);

  // ---- dragging text ----
  function toInches(ev) {
    const r = cv.getBoundingClientRect();
    return [(ev.clientX - r.left) / r.width * dims.width, (ev.clientY - r.top) / r.height * dims.height];
  }
  cv.addEventListener("pointerdown", (ev) => {
    if (!dims) return;
    const [x, y] = toInches(ev);
    const hit = ["title", "subtitle", "author", "blurb"].find((id) => { const b = boxes[id]; return b && x >= b.x - 0.1 && x <= b.x + b.w + 0.1 && y >= b.y - 0.1 && y <= b.y + b.h + 0.1; });
    if (hit) { drag = hit; cv.setPointerCapture(ev.pointerId); cv.style.cursor = "grabbing"; }
  });
  cv.addEventListener("pointermove", (ev) => {
    if (!drag) return;
    const [x, y] = toInches(ev), rect = drag === "blurb" ? dims.back : dims.front;
    S.pos[drag] = [Math.min(0.98, Math.max(0.02, (x - rect.x) / rect.w)), Math.min(0.98, Math.max(0.02, (y - rect.y) / rect.h))];
    render();
  });
  cv.addEventListener("pointerup", () => { drag = null; cv.style.cursor = "grab"; });

  // ---- export ----
  function offscreen(w, h, paint) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    paint(c.getContext("2d")); return c;
  }
  const blob = (c, type, q) => new Promise((res) => c.toBlob(res, type, q));
  function save(b, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  const wrapCanvas = () => offscreen(dims.px.w, dims.px.h, (ctx) => { ctx.scale(dims.px.w / dims.width, dims.px.h / dims.height); drawWrap(ctx, dims, false); });
  const base = () => (S.title || "cover").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "cover";

  $("expPdf").addEventListener("click", async () => {
    if (!dims) return;
    const j = await blob(wrapCanvas(), "image/jpeg", 0.93);
    const pdf = KDPRules.jpegToPdf(new Uint8Array(await j.arrayBuffer()), dims.px.w, dims.px.h, dims.width, dims.height);
    save(new Blob([pdf], { type: "application/pdf" }), `${base()}-wrap-${dims.width}x${dims.height}in.pdf`);
    $("status").textContent = `Saved print PDF at ${dims.width}" x ${dims.height}" (${dims.px.w} x ${dims.px.h} px). Upload it as your paperback cover.`;
  });
  $("expPng").addEventListener("click", async () => {
    if (!dims) return;
    save(await blob(wrapCanvas(), "image/png"), `${base()}-wrap.png`);
    $("status").textContent = "Saved the full wrap as PNG. KDP wants the final print cover as a PDF.";
  });
  $("expEbook").addEventListener("click", async () => {
    if (!dims) return;
    const k = 2560 / dims.front.h, rect = { x: 0, y: 0, w: 1600 / k, h: dims.front.h };
    const c = offscreen(1600, 2560, (ctx) => {
      ctx.scale(k, k); gradient(ctx, 0, 0, rect.w, rect.h);
      if (img) drawImageCover(ctx, 0, 0, rect.w, rect.h);
      frontPanel(ctx, rect, {});
    });
    save(await blob(c, "image/jpeg", 0.92), `${base()}-ebook-1600x2560.jpg`);
    $("status").textContent = "Saved the ebook cover as a 1,600 x 2,560 JPEG, the size KDP recommends.";
  });

  render();
  window.__cover = { S, render };
})();
