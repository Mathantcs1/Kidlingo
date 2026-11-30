<?php defined( 'ABSPATH' ) || exit; ?>
/* PDF to JPEG/PNG using the bundled pdf.js. Everything runs locally. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX_SIDE = 12000; // keep canvases within browser limits
  pdfjsLib.GlobalWorkerOptions.workerSrc = "lib/pdf.worker.min.js";
  let doc = null, name = "document", results = [];

  const status = (t) => { $("status").textContent = t; };
  function save(blob, filename) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

  async function load(file) {
    if (!file) return;
    if (file.size > 300 * 1024 * 1024) { status("That file is over 300 MB. Split it first."); return; }
    $("go").disabled = true; $("zip").hidden = true; $("out").textContent = ""; results = [];
    name = file.name.replace(/\.pdf$/i, "").replace(/[^\w.-]+/g, "_") || "document";
    try {
      doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
      status(`${file.name}: ${doc.numPages} page${doc.numPages === 1 ? "" : "s"}. Choose options and press Convert.`);
      $("go").disabled = false;
    } catch (e) { doc = null; status("Could not read that file as a PDF" + (e && e.name === "PasswordException" ? " (it is password protected)." : ".")); }
  }

  async function convert() {
    if (!doc) return;
    let pages;
    try { pages = KDPRules.parseRange($("range").value, doc.numPages); } catch (e) { status(e.message); return; }
    const fmt = $("fmt").value, type = "image/" + fmt, ext = fmt === "jpeg" ? "jpg" : "png", dpi = parseInt($("dpi").value, 10), q = parseFloat($("q").value);
    $("go").disabled = true; $("out").textContent = ""; results = [];
    for (let i = 0; i < pages.length; i++) {
      status(`Converting page ${pages[i]} (${i + 1} of ${pages.length})…`);
      const pg = await doc.getPage(pages[i]);
      const base = pg.getViewport({ scale: 1 }); // 1 unit = 1/72 inch
      let scale = dpi / 72;
      const side = Math.max(base.width, base.height) * scale;
      let note = "";
      if (side > MAX_SIDE) { scale *= MAX_SIDE / side; note = " (reduced to fit browser limits)"; }
      const vp = pg.getViewport({ scale });
      const c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); // JPEG has no transparency
      await pg.render({ canvasContext: ctx, viewport: vp }).promise;
      const blob = await new Promise((res) => c.toBlob(res, type, q));
      const fname = `${name}-p${String(pages[i]).padStart(3, "0")}.${ext}`;
      results.push({ name: fname, blob });
      const url = URL.createObjectURL(blob);
      const d = document.createElement("div"); d.className = "thumb";
      d.innerHTML = `<img alt=""><div></div><a>Download</a>`;
      d.querySelector("img").src = url;
      d.querySelector("div").textContent = `Page ${pages[i]} · ${c.width} x ${c.height} px · ${(blob.size / 1024).toFixed(0)} KB${note}`;
      const a = d.querySelector("a"); a.href = url; a.download = fname;
      $("out").appendChild(d);
    }
    status(`Done: ${results.length} image${results.length === 1 ? "" : "s"}. Files stay on your device.`);
    $("zip").hidden = results.length < 2; $("go").disabled = false;
  }

  $("file").addEventListener("change", (e) => load(e.target.files[0]));
  $("go").addEventListener("click", convert);
  $("zip").addEventListener("click", async () => {
    const files = [];
    for (const r of results) files.push({ name: r.name, data: new Uint8Array(await r.blob.arrayBuffer()) });
    save(new Blob([KDPRules.zipStore(files)], { type: "application/zip" }), `${name}-images.zip`);
  });
  const drop = $("drop");
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => load(e.dataTransfer.files[0]));
})();
