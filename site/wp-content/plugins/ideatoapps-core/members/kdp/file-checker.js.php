<?php defined( 'ABSPATH' ) || exit; ?>
/* Cover file checker: ebook cover and print cover (PDF or image). Local only. */
(function () {
  "use strict";
  const C = NQV.cover, R = KDPRules;
  const $ = (id) => document.getElementById(id);
  pdfjsLib.GlobalWorkerOptions.workerSrc = "lib/pdf.worker.min.js";
  C.TRIMS.forEach((t) => $("trim").add(new Option(t.label + " in", t.label, false, t.label === "6 x 9")));
  let last = null;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function show(name, res, extra) {
    $("result").innerHTML = `<h2>${esc(name)} <span class="badge ${res.pass ? "pass" : "fail"}">${res.pass ? "Looks OK" : "Needs fixing"}</span>${res.warnings ? ` <span class="note">${res.warnings} warning${res.warnings > 1 ? "s" : ""}</span>` : ""}</h2>
      <ul class="chk">${res.items.map((i) => `<li class="${i.level}"><b>${i.level === "pass" ? "OK" : i.level === "warn" ? "Check" : "Fix"}:</b> ${esc(i.text)}</li>`).join("")}</ul>${extra || ""}`;
  }
  function expectedDims() {
    try { return C.coverDims(C.TRIMS.find((t) => t.label === $("trim").value), parseInt($("pages").value, 10), $("paper").value); } catch (e) { return { error: e.message }; }
  }

  async function check(file) {
    if (!file) return;
    last = file;
    const mode = $("mode").value, buf = new Uint8Array(await file.arrayBuffer());
    const isPdf = buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46;
    if (mode === "ebook") {
      if (isPdf) return show(file.name, { pass: false, warnings: 0, items: [{ level: "fail", text: "Ebook covers must be JPEG or TIFF, not PDF. Use the PDF to image tool to convert it." }] });
      const info = R.imageInfo(buf);
      return show(file.name, R.ebookCoverCheck(info, file.size), previewHtml(file));
    }
    const d = expectedDims();
    if (d.error) return show(file.name, { pass: false, warnings: 0, items: [{ level: "fail", text: d.error }] });
    if (isPdf) {
      try {
        const doc = await pdfjsLib.getDocument({ data: buf }).promise, pg = await doc.getPage(1), v = pg.getViewport({ scale: 1 });
        return show(file.name, R.printCoverPdfCheck({ pages: doc.numPages, wIn: v.width / 72, hIn: v.height / 72, bytes: file.size }, d));
      } catch (e) { return show(file.name, { pass: false, warnings: 0, items: [{ level: "fail", text: "Could not read this PDF." }] }); }
    }
    show(file.name, R.printCoverCheck(R.imageInfo(buf), { w: d.px.w, h: d.px.h }), previewHtml(file));
  }
  function previewHtml(file) {
    return /^image\/(jpeg|png)$/.test(file.type) ? `<div class="thumb"><img alt="Preview of your cover" src="${URL.createObjectURL(file)}"></div>` : "";
  }

  $("file").addEventListener("change", (e) => check(e.target.files[0]));
  $("mode").addEventListener("change", () => { $("printOpts").hidden = $("mode").value !== "print"; if (last) check(last); });
  ["trim", "pages", "paper"].forEach((id) => $(id).addEventListener("change", () => { if (last) check(last); }));
  const drop = $("drop");
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => check(e.dataTransfer.files[0]));
})();
