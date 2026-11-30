<?php defined( 'ABSPATH' ) || exit; ?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>KDP Royalty Calculator: ebook and paperback</title><meta name="description" content="Estimate KDP ebook and paperback royalties from list price, page count and print cost. Rules and estimates shown openly.">
<link rel="stylesheet" href="site.css"><link rel="stylesheet" href="tools.css"></head>
<body><main>
<header class="top"><b><a href="index.html" style="text-decoration:none;color:inherit">ideatoapps</a></b><nav><a href="index.html">Tools</a><a href="cover-creator.html">Cover creator</a><a href="pdf-to-image.html">PDF to image</a><a href="file-checker.html">File checker</a><a href="royalty.html">Royalty</a><a href="metadata.html">Metadata</a></nav></header>
<h1>Royalty calculator</h1>
<p class="note">Estimates for amazon.com. KDP's rates and print costs change, so confirm with KDP's own calculator before you set a price.</p>
<section><h2>Ebook</h2>
<div class="row"><label>List price ($)<input id="ePrice" type="number" step="0.01" min="0.99" value="4.99"></label><label>File size (MB)<input id="eMb" type="number" step="0.1" min="0" value="1"></label></div>
<div class="out" id="eOut" aria-live="polite"></div>
<p class="note">70% applies to list prices from $2.99 to $9.99 after a delivery fee of about $0.15 per MB; other prices earn 35%. Enrollment in KDP Select and other conditions apply.</p></section>
<section><h2>Paperback</h2>
<div class="row"><label>List price ($)<input id="pPrice" type="number" step="0.01" min="0" value="12.99"></label><label>Pages<input id="pPages" type="number" min="24" max="828" value="120"></label>
<label>Interior<select id="pInk"><option value="bw">Black and white</option><option value="color">Colour</option></select></label>
<label>Print cost (optional)<input id="pCost" type="number" step="0.01" min="0" placeholder="from KDP"></label></div>
<div class="out" id="pOut" aria-live="polite"></div>
<p class="note">Royalty = 60% of the list price minus printing cost. The printing cost here is a rough estimate (fixed $1.00 plus per-page: $0.012 black and white, $0.07 colour). <b>Enter your real print cost from KDP</b> for an exact figure.</p></section>
<footer>© ideatoapps. Not affiliated with Amazon. Amazon and KDP are trademarks of Amazon.com, Inc.</footer></main>
<script src="kdp-rules.js"></script><script src="royalty.js"></script></body></html>
