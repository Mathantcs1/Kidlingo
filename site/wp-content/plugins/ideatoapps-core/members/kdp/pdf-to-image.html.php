<?php defined( 'ABSPATH' ) || exit; ?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PDF to JPEG or PNG for KDP: free, private converter</title>
<meta name="description" content="Convert PDF pages to JPEG or PNG in your browser, at the resolution you choose. Nothing is uploaded. Useful for KDP ebook covers, previews and picture-book pages.">
<link rel="stylesheet" href="site.css"><link rel="stylesheet" href="tools.css"></head>
<body><main>
<header class="top"><b><a href="index.html" style="text-decoration:none;color:inherit">ideatoapps</a></b><nav><a href="index.html">Tools</a><a href="cover-creator.html">Cover creator</a><a href="file-checker.html">File checker</a><a href="royalty.html">Royalty</a><a href="metadata.html">Metadata</a></nav></header>
<h1>PDF to JPEG or PNG</h1>
<p class="note">Turn a PDF (a cover, a book interior, a picture book) into images. The file never leaves your device. KDP ebook covers must be JPEG or TIFF, so this is the quick way to convert a cover PDF.</p>
<div class="drop" id="drop"><p><b>Drop a PDF here</b> or choose one</p><input type="file" id="file" accept="application/pdf,.pdf"></div>
<div class="row">
  <label>Format<select id="fmt"><option value="jpeg">JPEG</option><option value="png">PNG</option></select></label>
  <label>Resolution<select id="dpi"><option value="72">72 dpi (screen)</option><option value="150">150 dpi</option><option value="300" selected>300 dpi (print)</option></select></label>
  <label>JPEG quality<input id="q" type="range" min="0.5" max="1" step="0.01" value="0.92"></label>
  <label>Pages (blank = all)<input id="range" type="text" placeholder="e.g. 1-3, 5"></label>
  <button type="button" id="go" disabled>Convert</button>
</div>
<p class="note" id="status" aria-live="polite">Choose a PDF to begin.</p>
<div class="row"><button type="button" id="zip" class="ghost" hidden>Download all as ZIP</button></div>
<div id="out"></div>
<footer>© ideatoapps. PDF reading by pdf.js (Apache-2.0), bundled in this page. Not affiliated with Amazon.</footer>
</main>
<script src="lib/pdf.min.js"></script><script src="kdp-rules.js"></script><script src="pdf-to-image.js"></script>
</body></html>
