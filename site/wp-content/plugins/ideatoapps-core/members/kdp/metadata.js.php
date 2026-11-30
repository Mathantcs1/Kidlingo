<?php defined( 'ABSPATH' ) || exit; ?>
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id), R = KDPRules;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  for (let i = 1; i <= 7; i++) $("kws").insertAdjacentHTML("beforeend", `<label>Keyword ${i}<input type="text" data-kw="${i}" maxlength="80"></label>`);
  function run() {
    const kws = Array.from(document.querySelectorAll("[data-kw]")).map((e) => e.value);
    const m = { title: $("title").value, subtitle: $("subtitle").value, keywords: kws, description: $("desc").value };
    $("tcount").textContent = `${(m.title + (m.subtitle ? ": " + m.subtitle : "")).length} of 200 characters`;
    $("dcount").textContent = `${m.description.length} of 4,000 characters`;
    const r = R.metadataCheck(m);
    $("result").innerHTML = `<h2>Review <span class="badge ${r.pass ? "pass" : "fail"}">${r.pass ? "No blocking issues" : "Needs fixing"}</span>${r.warnings ? ` <span class="note">${r.warnings} to check</span>` : ""}</h2>
      <ul class="chk">${r.items.map((i) => `<li class="${i.level}"><b>${i.level === "pass" ? "OK" : i.level === "warn" ? "Check" : "Fix"}:</b> ${esc(i.text)}</li>`).join("")}</ul>`;
  }
  document.addEventListener("input", run);
  run();
})();
