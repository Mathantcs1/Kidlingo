<?php defined( 'ABSPATH' ) || exit; ?>
/*
 * Cover tools (pure): KDP paperback geometry, template SVG, and niche cover-convention summary.
 * Exposed as NQV.cover. Facts used: spine = pages x 0.002252" (white) or 0.0025" (cream); bleed 0.125";
 * paperback 24-828 pages. Safe margin 0.25" is a working assumption: always check KDP's own template.
 */
(function (root) {
  "use strict";

  const PAPER = { white: 0.002252, cream: 0.0025 };
  const BLEED = 0.125;
  const SAFE = 0.25;
  const MIN_PAGES = 24, MAX_PAGES = 828, SPINE_TEXT_MIN = 80;
  const DPI = 300;
  const TRIMS = [
    ["5 x 8", 5, 8], ["5.25 x 8", 5.25, 8], ["5.5 x 8.5", 5.5, 8.5], ["6 x 9", 6, 9], ["7 x 10", 7, 10],
    ["8 x 10", 8, 10], ["8.5 x 8.5", 8.5, 8.5], ["8.5 x 11", 8.5, 11], ["8.25 x 8.25", 8.25, 8.25],
  ].map(([label, w, h]) => ({ label, w, h }));

  const round3 = (x) => Math.round(x * 1000) / 1000;

  function spineWidth(pages, paper) {
    const per = PAPER[paper];
    if (!per) throw new Error("Unknown paper type: " + paper);
    if (!Number.isFinite(pages) || pages < MIN_PAGES || pages > MAX_PAGES) throw new Error(`Page count must be ${MIN_PAGES}-${MAX_PAGES} for paperback.`);
    return round3(pages * per);
  }

  // Full wrap-around cover (back + spine + front) including bleed, in inches and pixels at 300 dpi.
  function coverDims(trim, pages, paper) {
    const spine = spineWidth(pages, paper);
    const width = round3(trim.w * 2 + spine + BLEED * 2);
    const height = round3(trim.h + BLEED * 2);
    return {
      trim, pages, paper, spine, bleed: BLEED, safe: SAFE, width, height,
      px: { w: Math.round(width * DPI), h: Math.round(height * DPI) },
      spineText: pages >= SPINE_TEXT_MIN,
      front: { x: round3(BLEED + trim.w + spine), y: BLEED, w: trim.w, h: trim.h },
      back: { x: BLEED, y: BLEED, w: trim.w, h: trim.h },
    };
  }

  const escXml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // SVG in inches (viewBox) so it opens at true scale in Affinity/Inkscape/Canva imports.
  // opts: { palette: ["#hex",...], title, author, guides }
  function templateSVG(d, opts) {
    opts = opts || {};
    const pal = opts.palette && opts.palette.length ? opts.palette : ["#f2f2f2", "#d9d9d9", "#bfbfbf"];
    const g = opts.guides !== false;
    const W = d.width, H = d.height, sp = d.spine;
    const spineX = BLEED + d.trim.w;
    const frontX = spineX + sp;
    const barcode = { w: 2, h: 1.2, x: BLEED + SAFE + (d.trim.w - SAFE * 2 - 2), y: BLEED + d.trim.h - SAFE - 1.2 };
    const rect = (x, y, w, h, extra) => `<rect x="${round3(x)}" y="${round3(y)}" width="${round3(w)}" height="${round3(h)}" ${extra}/>`;
    const font = Math.max(0.28, d.trim.w * 0.085);
    const parts = [
      rect(0, 0, W, H, `fill="${pal[0]}"`),
      rect(spineX, 0, sp, H, `fill="${pal[1] || pal[0]}"`),
      rect(frontX + 0, 0, W - frontX, H, `fill="${pal[0]}" fill-opacity="0"`),
    ];
    if (opts.title) {
      parts.push(`<text x="${round3(frontX + d.trim.w / 2)}" y="${round3(BLEED + d.trim.h * 0.32)}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${round3(font)}" fill="${pal[2] || "#222"}">${escXml(opts.title)}</text>`);
    }
    if (opts.author) {
      parts.push(`<text x="${round3(frontX + d.trim.w / 2)}" y="${round3(BLEED + d.trim.h - SAFE - 0.2)}" text-anchor="middle" font-family="Georgia,serif" font-size="${round3(font * 0.5)}" fill="${pal[2] || "#222"}">${escXml(opts.author)}</text>`);
    }
    if (g) {
      const line = 'fill="none" stroke-width="0.012"';
      parts.push(
        rect(BLEED, BLEED, W - BLEED * 2, H - BLEED * 2, `${line} stroke="#e11d48" stroke-dasharray="0.06 0.04"`), // trim
        rect(BLEED + SAFE, BLEED + SAFE, d.trim.w - SAFE * 2, d.trim.h - SAFE * 2, `${line} stroke="#2563eb" stroke-dasharray="0.04 0.03"`), // back safe
        rect(frontX + SAFE, BLEED + SAFE, d.trim.w - SAFE * 2, d.trim.h - SAFE * 2, `${line} stroke="#2563eb" stroke-dasharray="0.04 0.03"`), // front safe
        `<line x1="${round3(spineX)}" y1="0" x2="${round3(spineX)}" y2="${round3(H)}" stroke="#16a34a" stroke-width="0.012"/>`,
        `<line x1="${round3(frontX)}" y1="0" x2="${round3(frontX)}" y2="${round3(H)}" stroke="#16a34a" stroke-width="0.012"/>`,
        rect(barcode.x, barcode.y, barcode.w, barcode.h, 'fill="#ffffff" stroke="#111" stroke-width="0.01"'),
        `<text x="${round3(barcode.x + 1)}" y="${round3(barcode.y + 0.7)}" text-anchor="middle" font-family="Arial" font-size="0.14" fill="#111">KDP barcode area (approx.)</text>`
      );
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}in" height="${H}in" viewBox="0 0 ${W} ${H}">${parts.join("")}</svg>`;
  }

  // ---- Niche cover conventions ------------------------------------------------------------------
  // items: [{ stats: imageStats|null, weight }] where weight is higher for better-selling books.
  function aggregate(items) {
    const ok = items.filter((i) => i && i.stats);
    if (ok.length < 3) return { ok: false, count: ok.length };
    const wsum = ok.reduce((s, i) => s + (i.weight || 1), 0);
    const wavg = (f) => ok.reduce((s, i) => s + f(i.stats) * (i.weight || 1), 0) / wsum;
    const fam = {};
    ok.forEach((i) => i.stats.colors.slice(0, 2).forEach((c, idx) => { fam[c.family] = (fam[c.family] || 0) + (i.weight || 1) * c.share * (idx ? 0.5 : 1); }));
    const NEUTRAL = new Set(["black", "white", "grey", "dark grey"]);
    const famTotal = Object.values(fam).reduce((a, b) => a + b, 0) || 1;
    const neutralSum = Object.entries(fam).filter(([k]) => NEUTRAL.has(k)).reduce((a, [, v]) => a + v, 0);
    const chromSum = famTotal - neutralSum;
    // Accent colours are ranked among themselves; backgrounds and text (black/white/grey) are reported separately.
    const families = Object.entries(fam).filter(([k]) => !NEUTRAL.has(k)).map(([name, v]) => ({ name, share: chromSum ? v / chromSum : 0 })).sort((a, b) => b.share - a.share);
    const neutral = neutralSum / famTotal;
    const dark = ok.filter((i) => i.stats.brightness < 0.4).length / ok.length;
    const brightness = wavg((s) => s.brightness), saturation = wavg((s) => s.saturation), busyness = wavg((s) => s.busyness), contrast = wavg((s) => s.contrast);
    const palettes = ok.slice().sort((a, b) => (b.weight || 1) - (a.weight || 1)).slice(0, 3).map((i) => i.stats.colors.slice(0, 3).map((c) => c.hex));
    const all = ["red", "orange", "yellow", "green", "teal", "blue", "purple", "pink"];
    const used = new Set(families.filter((f) => f.share >= 0.06).map((f) => f.name));
    const gaps = all.filter((c) => !used.has(c)).slice(0, 4);
    return {
      ok: true, count: ok.length, families, neutral, palettes, gaps,
      tone: dark >= 0.6 ? "dark" : dark <= 0.25 ? "light" : "mixed",
      darkShare: dark,
      saturation: saturation >= 0.45 ? "vivid" : saturation >= 0.22 ? "moderate" : "muted",
      busyness: busyness >= 0.09 ? "busy / detailed" : busyness >= 0.045 ? "balanced" : "clean / minimal",
      contrast: contrast >= 0.28 ? "high" : contrast >= 0.16 ? "medium" : "low",
      brightness,
    };
  }

  const api = { PAPER, BLEED, SAFE, DPI, TRIMS, MIN_PAGES, MAX_PAGES, SPINE_TEXT_MIN, spineWidth, coverDims, templateSVG, aggregate };
  root.NQV = Object.assign(root.NQV || {}, { cover: api });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
