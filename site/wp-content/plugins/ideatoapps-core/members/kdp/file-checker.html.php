<?php defined( 'ABSPATH' ) || exit; ?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>KDP Cover File Checker: ebook and print cover</title>
<meta name="description" content="Check an ebook cover (JPEG or TIFF) or a print cover (PDF or image) against KDP size, resolution and file rules before you upload. Runs in your browser.">
<link rel="stylesheet" href="site.css"><link rel="stylesheet" href="tools.css"></head>
<body><main>
<header class="top"><b><a href="index.html" style="text-decoration:none;color:inherit">ideatoapps</a></b><nav><a href="index.html">Tools</a><a href="cover-creator.html">Cover creator</a><a href="pdf-to-image.html">PDF to image</a><a href="royalty.html">Royalty</a><a href="metadata.html">Metadata</a></nav></header>
<h1>Cover file checker</h1>
<p class="note">Catch problems before KDP rejects your file. Nothing is uploaded. The limits come from KDP's help pages as we know them: always confirm against KDP's current rules.</p>
<div class="row">
  <label>What are you checking?<select id="mode"><option value="ebook">Ebook cover (JPEG or TIFF)</option><option value="print">Print cover (PDF or image)</option></select></label>
</div>
<div class="row" id="printOpts" hidden>
  <label>Trim size<select id="trim"></select></label>
  <label>Pages<input id="pages" type="number" min="24" max="828" value="120"></label>
  <label>Paper<select id="paper"><option value="white">White</option><option value="cream">Cream</option></select></label>
</div>
<div class="drop" id="drop"><p><b>Drop your cover file here</b> or choose one</p><input type="file" id="file" accept="image/jpeg,image/png,image/tiff,application/pdf,.pdf,.jpg,.jpeg,.png,.tif,.tiff"></div>
<div id="result" aria-live="polite"></div>
<footer>© ideatoapps. PDF reading by pdf.js (Apache-2.0), bundled. Not affiliated with Amazon.</footer>
</main>
<script src="lib/pdf.min.js"></script><script src="cover.js"></script><script src="kdp-rules.js"></script><script src="file-checker.js"></script>
</body></html>
