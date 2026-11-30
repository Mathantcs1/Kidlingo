<?php defined( 'ABSPATH' ) || exit; ?>
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id), R = KDPRules;
  const cell = (l, v) => `<div><span>${l}</span><b>${v}</b></div>`, usd = (n) => "$" + n.toFixed(2);
  const err = (m) => `<p class="err">${m}</p>`;
  function ebook() {
    try {
      const r = R.royaltyEbook({ price: parseFloat($("ePrice").value), mb: parseFloat($("eMb").value) });
      $("eOut").innerHTML = cell("You earn per sale", usd(r.best.royalty) + ` (${r.best.rate}%)`) + cell("70% option", r.eligible70 ? usd(r.r70) + ` after ${usd(r.delivery)} delivery` : "not available at this price") + cell("35% option", usd(r.r35));
    } catch (e) { $("eOut").innerHTML = err(e.message); }
  }
  function paper() {
    try {
      const r = R.royaltyPaperback({ price: parseFloat($("pPrice").value), pages: parseInt($("pPages").value, 10), ink: $("pInk").value, printCost: $("pCost").value });
      $("pOut").innerHTML = cell("You earn per sale", r.royalty < 0 ? "-" + usd(-r.royalty) : usd(r.royalty)) + cell("Printing cost" + (r.estimated ? " (estimate)" : ""), usd(r.printCost)) + cell("Lowest list price that breaks even", usd(r.minPrice));
    } catch (e) { $("pOut").innerHTML = err(e.message); }
  }
  ["ePrice", "eMb"].forEach((id) => $(id).addEventListener("input", ebook));
  ["pPrice", "pPages", "pInk", "pCost"].forEach((id) => $(id).addEventListener("input", paper));
  ebook(); paper();
})();
