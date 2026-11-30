<?php defined( 'ABSPATH' ) || exit; ?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>KDP Metadata Checker: title, keywords and description</title><meta name="description" content="Check your KDP title, subtitle, seven keywords and description for length limits and terms that get books rejected.">
<link rel="stylesheet" href="site.css"><link rel="stylesheet" href="tools.css"></head>
<body><main>
<header class="top"><b><a href="index.html" style="text-decoration:none;color:inherit">ideatoapps</a></b><nav><a href="index.html">Tools</a><a href="cover-creator.html">Cover creator</a><a href="pdf-to-image.html">PDF to image</a><a href="file-checker.html">File checker</a><a href="royalty.html">Royalty</a><a href="metadata.html">Metadata</a></nav></header>
<h1>Metadata checker</h1>
<p class="note">Paste what you plan to enter in KDP. The checks flag length limits and common rejection reasons. They are guidance from KDP's metadata guidelines as we know them, not a guarantee of approval.</p>
<div class="cc"><div class="panel">
<fieldset><legend>Title</legend><label>Title<input id="title" type="text"></label><label>Subtitle<input id="subtitle" type="text"></label><div class="note" id="tcount"></div></fieldset>
<fieldset><legend>Seven keywords (50 characters each)</legend><div id="kws"></div></fieldset>
<fieldset><legend>Description (4,000 characters)</legend><label>Description<textarea id="desc" rows="8"></textarea></label><div class="note" id="dcount"></div></fieldset>
</div><div><div id="result" aria-live="polite"><p class="note">Results appear as you type.</p></div></div></div>
<footer>© ideatoapps. Not affiliated with Amazon. Amazon and KDP are trademarks of Amazon.com, Inc.</footer></main>
<script src="kdp-rules.js"></script><script src="metadata.js"></script></body></html>
