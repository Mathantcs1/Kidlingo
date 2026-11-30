<?php defined( 'ABSPATH' ) || exit; ?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>KDP Cover Creator: print-ready paperback wrap and ebook cover</title>
<meta name="description" content="Design a KDP paperback cover with spine, bleed and safe-area guides, then export a print PDF, PNG and an ebook JPEG. Runs in your browser; nothing is uploaded.">
<link rel="stylesheet" href="site.css"><link rel="stylesheet" href="tools.css"></head>
<body><main class="wide">
<header class="top"><b><a href="index.html" style="text-decoration:none;color:inherit">ideatoapps</a></b><nav><a href="index.html">Tools</a><a href="pdf-to-image.html">PDF to image</a><a href="file-checker.html">File checker</a><a href="royalty.html">Royalty</a><a href="metadata.html">Metadata</a></nav></header>
<h1>Cover creator</h1>
<p class="note">Design a paperback wrap (back, spine, front) at true KDP size. Red = trim, blue = safe area, green = spine folds, white box = barcode area. Guides show on screen only, never in the export. Paperback only. Compare with KDP's own template before you upload.</p>
<div class="cc">
  <div class="panel">
    <fieldset><legend>Book</legend>
      <div class="row"><label>Trim size<select data-k="trim" id="trim"></select></label>
      <label>Pages<input data-k="pages" type="number" min="24" max="828" value="120"></label>
      <label>Paper<select data-k="paper"><option value="white">White</option><option value="cream">Cream</option></select></label></div>
      <div id="dims" class="note" aria-live="polite"></div>
    </fieldset>
    <fieldset><legend>Colour and image</legend>
      <label>Palette<select data-k="preset" id="preset"></select></label>
      <div class="row"><label>Top colour<input data-k="bg1" type="color" value="#1f2a44"></label>
      <label>Bottom colour<input data-k="bg2" type="color" value="#0b1020"></label>
      <label>Text colour<input data-k="fg" type="color" value="#f5f1e6"></label>
      <label>Accent<input data-k="accent" type="color" value="#d4a84b"></label></div>
      <label>Image (optional)<input type="file" id="img" accept="image/png,image/jpeg,image/webp"></label>
      <div class="row"><label>Image covers<select data-k="imgMode"><option value="front">Front only</option><option value="full">Full wrap</option></select></label>
      <label>Darken image <input data-k="overlay" type="range" min="0" max="0.7" step="0.05" value="0.25"></label>
      <button type="button" id="imgClear" class="ghost">Remove image</button></div>
    </fieldset>
    <fieldset><legend>Front</legend>
      <label>Title<input data-k="title" type="text" value="Your Book Title" maxlength="80"></label>
      <label>Subtitle<input data-k="subtitle" type="text" value="A clear promise to the reader" maxlength="120"></label>
      <label>Author<input data-k="author" type="text" value="Author Name" maxlength="60"></label>
      <div class="row"><label>Font<select data-k="font" id="font"></select></label>
      <label>Title size (pt)<input data-k="titleSize" type="number" min="12" max="140" value="54"></label></div>
      <p class="note">Drag the title, subtitle, author or back text on the preview to move them.</p>
    </fieldset>
    <fieldset><legend>Back and spine</legend>
      <label>Back cover text<textarea data-k="blurb" rows="5" maxlength="900">Write your book description here. Say who it is for, what problem it solves, and why they should read it.</textarea></label>
      <label>Spine text<input data-k="spine" type="text" value="" placeholder="defaults to title and author" maxlength="90"></label>
      <label class="chk"><input data-k="guides" type="checkbox" checked> Show guides</label>
    </fieldset>
    <fieldset><legend>Export</legend>
      <div class="row"><button type="button" id="expPdf">Print PDF (wrap)</button><button type="button" id="expPng" class="ghost">PNG (wrap)</button><button type="button" id="expEbook" class="ghost">Ebook JPEG</button></div>
      <p class="note" id="status" aria-live="polite">Print PDF is the full wrap at 300 dpi with bleed. Ebook JPEG is the front at 1,600 x 2,560 px. If you use AI-generated images, KDP asks you to disclose it when you publish.</p>
    </fieldset>
  </div>
  <div class="stage"><canvas id="cv" aria-label="Cover preview"></canvas></div>
</div>
<footer>© ideatoapps. Not affiliated with Amazon. Amazon and KDP are trademarks of Amazon.com, Inc.</footer>
</main>
<script src="cover.js"></script><script src="kdp-rules.js"></script><script src="cover-creator.js"></script>
</body></html>
