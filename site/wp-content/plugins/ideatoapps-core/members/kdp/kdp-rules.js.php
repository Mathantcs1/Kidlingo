<?php defined( 'ABSPATH' ) || exit; ?>
/*
 * KDP helper rules (pure, no DOM): image header reading, cover file checks, metadata checks,
 * royalty maths and a minimal JPEG-to-PDF writer. Exposed as KDPRules / module.exports.
 *
 * Every limit below is written from memory of KDP's help pages and is UNVERIFIED against the
 * current site. They are shown to users as "check KDP" guidance, never as guarantees.
 */
(function (root) {
  "use strict";

  const MB = 1024 * 1024;
  const item = (level, text) => ({ level, text });
  const verdict = (items) => ({ items, pass: !items.some((i) => i.level === "fail"), warnings: items.filter((i) => i.level === "warn").length });

  // ---- Reading image headers (JPEG / PNG) -----------------------------------------------------
  function imageInfo(b) {
    if (!b || b.length < 24) return { type: "unknown" };
    if (b[0] === 0xff && b[1] === 0xd8) return jpegInfo(b);
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return pngInfo(b);
    if ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 0x2a) || (b[0] === 0x4d && b[1] === 0x4d && b[3] === 0x2a)) return { type: "tiff" };
    return { type: "unknown" };
  }

  function jpegInfo(b) {
    const info = { type: "jpeg", width: null, height: null, dpi: null, components: null };
    let i = 2;
    while (i + 4 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m === 0xff) { i++; continue; }
      if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) { i += 2; continue; }
      const len = (b[i + 2] << 8) | b[i + 3];
      if (m === 0xe0 && b[i + 4] === 0x4a && b[i + 5] === 0x46 && b[i + 6] === 0x49 && b[i + 7] === 0x46) {
        const units = b[i + 11], xd = (b[i + 12] << 8) | b[i + 13];
        if (units === 1 && xd > 1) info.dpi = xd;
        else if (units === 2 && xd > 1) info.dpi = Math.round(xd * 2.54);
      }
      if ((m >= 0xc0 && m <= 0xc3) || (m >= 0xc5 && m <= 0xc7) || (m >= 0xc9 && m <= 0xcb) || (m >= 0xcd && m <= 0xcf)) {
        info.height = (b[i + 5] << 8) | b[i + 6];
        info.width = (b[i + 7] << 8) | b[i + 8];
        info.components = b[i + 9];
        break;
      }
      i += 2 + len;
    }
    return info;
  }

  function pngInfo(b) {
    const u32 = (o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
    const info = { type: "png", width: u32(16), height: u32(20), dpi: null, components: null };
    let i = 8;
    while (i + 12 <= b.length) {
      const len = u32(i), name = String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7]);
      if (name === "pHYs" && b[i + 16] === 1) info.dpi = Math.round(u32(i + 8) * 0.0254);
      if (name === "IDAT" || name === "IEND") break;
      i += 12 + len;
    }
    return info;
  }

  // ---- Cover file checks ----------------------------------------------------------------------
  // Ebook cover: JPEG or TIFF, ideal 1,600 x 2,560 px (1:1.6), shortest side at least 625 px, under 50 MB.
  function ebookCoverCheck(info, bytes) {
    const out = [];
    if (info.type === "jpeg" || info.type === "tiff") out.push(item("pass", `File type ${info.type.toUpperCase()} is accepted.`));
    else if (info.type === "png") out.push(item("fail", "PNG is not accepted for ebook covers. Export a JPEG (the PDF to image tool and the cover creator can do this)."));
    else out.push(item("fail", "Could not read this file as JPEG, PNG or TIFF."));
    if (info.width && info.height) {
      const short = Math.min(info.width, info.height), long = Math.max(info.width, info.height), ratio = info.height / info.width;
      out.push(item("pass", `Size ${info.width} x ${info.height} px.`));
      if (short < 625) out.push(item("fail", `Shortest side is ${short} px; KDP needs at least 625 px.`));
      if (long > 10000) out.push(item("fail", `Longest side is ${long} px; KDP allows at most 10,000 px.`));
      if (long < 2560) out.push(item("warn", `Longest side is ${long} px. KDP recommends 2,560 px for best quality.`));
      if (Math.abs(ratio - 1.6) > 0.03) out.push(item("warn", `Height to width is ${ratio.toFixed(2)}. KDP recommends 1.6 (for example 1,600 x 2,560).`));
      else out.push(item("pass", "Proportions match the recommended 1:1.6."));
    }
    if (info.type === "tiff" && !info.width) out.push(item("warn", "TIFF size is not read by this tool. Check the pixel size in an image editor: shortest side 625 px or more, ideally 1,600 x 2,560."));
    if (info.components === 4) out.push(item("warn", "CMYK JPEG detected. RGB is recommended for ebook covers."));
    if (bytes != null) {
      if (bytes > 50 * MB) out.push(item("fail", `File is ${(bytes / MB).toFixed(1)} MB; the limit is 50 MB.`));
      else out.push(item("pass", `File size ${(bytes / MB).toFixed(2)} MB is within 50 MB.`));
    }
    return verdict(out);
  }

  // Print cover image (before you put it in a PDF): size should match the template, 300 dpi.
  function printCoverCheck(info, expected) {
    const out = [];
    if (!info.width) return verdict([item("fail", "Could not read this image.")]);
    out.push(item("pass", `Size ${info.width} x ${info.height} px.`));
    if (expected) {
      const dw = Math.abs(info.width - expected.w) / expected.w, dh = Math.abs(info.height - expected.h) / expected.h;
      if (dw <= 0.01 && dh <= 0.01) out.push(item("pass", `Matches the template size ${expected.w} x ${expected.h} px.`));
      else out.push(item("fail", `Template size is ${expected.w} x ${expected.h} px. This image is ${info.width} x ${info.height} px, so it would be stretched or cropped.`));
    }
    if (info.dpi == null) out.push(item("warn", "No resolution tag found. Pixel size is what counts; make sure it matches the template at 300 dpi."));
    else if (info.dpi >= 300) out.push(item("pass", `Resolution tag ${info.dpi} dpi.`));
    else if (info.dpi >= 150) out.push(item("warn", `Resolution tag ${info.dpi} dpi. KDP recommends 300 dpi.`));
    else out.push(item("fail", `Resolution tag ${info.dpi} dpi is too low.`));
    out.push(item("warn", "KDP wants the final print cover as a single PDF. Use the cover creator or PDF tool to make one."));
    return verdict(out);
  }

  // Print cover as a PDF: one page at the template size (inches), under 650 MB.
  function printCoverPdfCheck(pdf, dims) {
    const out = [], tol = 0.02;
    out.push(pdf.pages === 1 ? item("pass", "PDF has a single page.") : item("fail", `PDF has ${pdf.pages} pages. KDP wants the cover as one page.`));
    out.push(item("pass", `Page size ${pdf.wIn.toFixed(3)}" x ${pdf.hIn.toFixed(3)}".`));
    if (dims) {
      if (Math.abs(pdf.wIn - dims.width) <= tol && Math.abs(pdf.hIn - dims.height) <= tol) out.push(item("pass", `Matches the template ${dims.width}" x ${dims.height}" (trim plus spine plus bleed).`));
      else out.push(item("fail", `Template size is ${dims.width}" x ${dims.height}" for these settings, but the PDF is ${pdf.wIn.toFixed(3)}" x ${pdf.hIn.toFixed(3)}". Check trim size, page count and paper type.`));
    }
    if (pdf.bytes != null) out.push(pdf.bytes > 650 * MB ? item("fail", `File is ${(pdf.bytes / MB).toFixed(0)} MB; the limit is 650 MB.`) : item("pass", `File size ${(pdf.bytes / MB).toFixed(2)} MB is within 650 MB.`));
    out.push(item("warn", "This tool cannot see fonts or transparency. Embed all fonts and flatten transparency when you export."));
    return verdict(out);
  }

  // ---- Metadata check -------------------------------------------------------------------------
  const PROMO = /\b(free|bestsell(?:er|ers|ing)|best[- ]sell(?:er|ing)|number one|#\s?1|no\.? ?1|new release|on sale|sale|discount|limited time|cheap|bargain|award[- ]winning|kindle unlimited|kindle|amazon|kdp)\b/i;
  const words = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter((w) => w.length > 2);

  function metadataCheck(m) {
    const out = [];
    const title = String(m.title || "").trim(), sub = String(m.subtitle || "").trim();
    const kws = (m.keywords || []).map((k) => String(k || "").trim());
    const desc = String(m.description || "");
    if (!title) out.push(item("fail", "Title is empty."));
    const full = title + (sub ? ": " + sub : "");
    if (full.length > 200) out.push(item("fail", `Title plus subtitle is ${full.length} characters; the limit is 200.`));
    else if (title) out.push(item("pass", `Title plus subtitle is ${full.length} of 200 characters.`));
    const promo = full.match(PROMO);
    if (promo) out.push(item("fail", `"${promo[0]}" in the title or subtitle can be rejected. KDP disallows promotional claims, prices and references to Amazon programs in titles.`));
    if (full.length > 6 && full === full.toUpperCase() && /[A-Z]/.test(full)) out.push(item("warn", "Title is all capitals. Use normal title case."));
    if (/[!?]{2,}/.test(full) || /[*_~]{2,}/.test(full)) out.push(item("warn", "Repeated punctuation or symbols in the title can be flagged."));
    if (title && !sub) out.push(item("warn", "No subtitle. A subtitle is a good place for the topic and the reader promise."));

    const filled = kws.filter(Boolean);
    if (filled.length < 7) out.push(item("warn", `${filled.length} of 7 keyword slots are used. Unused slots are lost chances to be found.`));
    else out.push(item("pass", "All 7 keyword slots are used."));
    if (kws.length > 7) out.push(item("fail", "KDP allows 7 keyword slots."));
    kws.forEach((k, i) => {
      if (k.length > 50) out.push(item("fail", `Keyword ${i + 1} is ${k.length} characters; the limit is 50.`));
      if (PROMO.test(k)) out.push(item("warn", `Keyword ${i + 1} ("${k}") contains a term KDP discourages (promotion or Amazon program).`));
    });
    const seen = new Set();
    filled.forEach((k) => { const key = k.toLowerCase(); if (seen.has(key)) out.push(item("warn", `Keyword "${k}" is repeated.`)); seen.add(key); });
    const tw = new Set(words(full));
    const echo = filled.filter((k) => words(k).length && words(k).every((w) => tw.has(w)));
    if (echo.length) out.push(item("warn", `Already covered by your title, so they add nothing: ${echo.map((k) => `"${k}"`).join(", ")}.`));

    if (desc.length > 4000) out.push(item("fail", `Description is ${desc.length} characters; the limit is 4,000.`));
    else if (desc.length && desc.length < 150) out.push(item("warn", `Description is only ${desc.length} characters. A fuller description helps readers decide.`));
    else if (desc.length) out.push(item("pass", `Description is ${desc.length} of 4,000 characters.`));
    if (PROMO.test(desc)) out.push(item("warn", "The description mentions a term KDP discourages (price, promotion or Amazon program)."));
    return verdict(out);
  }

  // ---- Royalties ------------------------------------------------------------------------------
  // Ebook (US): 70% for list prices 2.99-9.99 minus a delivery fee per MB; otherwise 35%.
  function royaltyEbook(o) {
    const price = Number(o.price), mb = Math.max(0, Number(o.mb) || 0);
    if (!(price >= 0.99)) throw new Error("List price must be at least 0.99.");
    const eligible70 = price >= 2.99 && price <= 9.99;
    const delivery = +(0.15 * mb).toFixed(2);
    const r70 = eligible70 ? +(0.7 * (price - delivery)).toFixed(2) : null;
    const r35 = +(0.35 * price).toFixed(2);
    return { price, eligible70, delivery, r70, r35, best: r70 != null && r70 > r35 ? { rate: 70, royalty: r70 } : { rate: 35, royalty: r35 } };
  }

  // Paperback: 60% of list price minus printing cost. Printing cost is an ESTIMATE for amazon.com
  // unless overridden: always confirm with KDP's own calculator.
  const PRINT_EST = { bw: { fixed: 1.0, perPage: 0.012 }, color: { fixed: 1.0, perPage: 0.07 } };
  function printCostEstimate(pages, ink) {
    const r = PRINT_EST[ink];
    if (!r) throw new Error("Unknown ink type.");
    if (!Number.isFinite(pages) || pages < 24 || pages > 828) throw new Error("Page count must be 24-828 for paperback.");
    return +(r.fixed + r.perPage * pages).toFixed(2);
  }
  function royaltyPaperback(o) {
    const price = Number(o.price);
    if (!(price > 0)) throw new Error("Enter a list price.");
    const printCost = o.printCost != null && o.printCost !== "" ? Number(o.printCost) : printCostEstimate(o.pages, o.ink || "bw");
    const royalty = +(0.6 * price - printCost).toFixed(2);
    return { price, printCost, royalty, minPrice: +(printCost / 0.6).toFixed(2), estimated: o.printCost == null || o.printCost === "" };
  }

  // ---- Minimal PDF writer: one page that is exactly one JPEG ----------------------------------
  function jpegToPdf(jpeg, wpx, hpx, wIn, hIn) {
    const info = jpegInfo(jpeg);
    const cs = info.components === 1 ? "/DeviceGray" : info.components === 4 ? "/DeviceCMYK" : "/DeviceRGB";
    const pw = +(wIn * 72).toFixed(2), ph = +(hIn * 72).toFixed(2);
    const enc = (s) => new TextEncoder().encode(s);
    const parts = [], offs = [];
    let len = 0;
    const push = (u) => { parts.push(u); len += u.length; };
    const obj = (n, body) => { offs[n] = len; push(enc(`${n} 0 obj\n`)); body.forEach(push); push(enc("\nendobj\n")); };
    push(enc("%PDF-1.4\n"));
    obj(1, [enc("<< /Type /Catalog /Pages 2 0 R >>")]);
    obj(2, [enc("<< /Type /Pages /Kids [3 0 R] /Count 1 >>")]);
    obj(3, [enc(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`)]);
    obj(4, [enc(`<< /Type /XObject /Subtype /Image /Width ${wpx} /Height ${hpx} /ColorSpace ${cs} /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`), jpeg, enc("\nendstream")]);
    const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(5, [enc(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)]);
    const xref = len;
    let x = "xref\n0 6\n0000000000 65535 f \n";
    for (let n = 1; n <= 5; n++) x += String(offs[n]).padStart(10, "0") + " 00000 n \n";
    push(enc(x + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
    const out = new Uint8Array(len);
    let p = 0;
    parts.forEach((u) => { out.set(u, p); p += u.length; });
    return out;
  }

  // ---- Page ranges and a store-only ZIP writer (for the PDF to image tool) --------------------
  // "1-3, 5" with n pages -> [1,2,3,5]. Empty string means all pages. Throws on bad input.
  function parseRange(str, n) {
    const t = String(str || "").trim();
    if (!t) return Array.from({ length: n }, (_, i) => i + 1);
    const set = new Set();
    t.split(",").forEach((part) => {
      const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
      if (!m) throw new Error(`"${part.trim()}" is not a page or range.`);
      const a = parseInt(m[1], 10), b = m[2] ? parseInt(m[2], 10) : a;
      if (a < 1 || b < a || b > n) throw new Error(`Pages must be between 1 and ${n}.`);
      for (let i = a; i <= b; i++) set.add(i);
    });
    return Array.from(set).sort((x, y) => x - y);
  }

  let CRC_T = null;
  function crc32(u8) {
    if (!CRC_T) { CRC_T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC_T[n] = c >>> 0; } }
    let x = 0xffffffff;
    for (let i = 0; i < u8.length; i++) x = CRC_T[(x ^ u8[i]) & 255] ^ (x >>> 8);
    return (x ^ 0xffffffff) >>> 0;
  }
  // files: [{ name, data: Uint8Array }] -> Uint8Array (no compression; images are already compressed)
  function zipStore(files) {
    const enc = new TextEncoder(), local = [], central = [];
    let off = 0;
    files.forEach((f) => {
      const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, size, true); h.setUint32(22, size, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      local.push(new Uint8Array(h.buffer), name, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true);
      c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + size;
    });
    const cdSize = central.reduce((a, u) => a + u.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
    const parts = local.concat(central, [new Uint8Array(e.buffer)]);
    const out = new Uint8Array(parts.reduce((a, u) => a + u.length, 0));
    let p = 0; parts.forEach((u) => { out.set(u, p); p += u.length; });
    return out;
  }

  const api = { imageInfo, ebookCoverCheck, printCoverCheck, printCoverPdfCheck, metadataCheck, royaltyEbook, royaltyPaperback, printCostEstimate, jpegToPdf, parseRange, zipStore, crc32, PROMO };
  root.KDPRules = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
