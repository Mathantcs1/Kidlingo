<?php defined( 'ABSPATH' ) || exit; ?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Free KDP Tools: Spine Width and BSR Sales Range</title>
<meta name="description" content="Free KDP paperback spine and cover-size calculator, and an honest BSR to sales range estimator with the method shown.">
<link rel="stylesheet" href="site.css"></head><body><main>
<header class="top"><b>ideatoapps</b><nav><a href="cover-creator.html">Cover creator</a><a href="pdf-to-image.html">PDF to image</a><a href="file-checker.html">File checker</a><a href="royalty.html">Royalty</a><a href="metadata.html">Metadata</a><a href="methodology.html">How it works</a><a href="/privacy/">Privacy</a></nav></header>
<div class="hero"><h1>Will your next book work?</h1><p>Honest research tools for authors of every book type: fiction, non-fiction, low-content and children's. Sales shown as ranges with the method in the open. Everything below runs in your browser; nothing is uploaded.</p></div>

<section id="tools"><h2>More free tools</h2><div class="out">
<div><b><a href="cover-creator.html">Cover creator</a></b><span>Design a print-ready paperback wrap and ebook cover</span></div>
<div><b><a href="pdf-to-image.html">PDF to JPEG/PNG</a></b><span>Convert pages locally, at the resolution you choose</span></div>
<div><b><a href="file-checker.html">Cover file checker</a></b><span>Check ebook and print covers before upload</span></div>
<div><b><a href="royalty.html">Royalty calculator</a></b><span>Ebook and paperback earnings</span></div>
<div><b><a href="metadata.html">Metadata checker</a></b><span>Title, keywords and description review</span></div></div></section>
<section id="spine"><h2>Paperback spine and cover size</h2>
<div class="row">
<label>Trim size<select id="trim"></select></label>
<label>Pages<input id="pages" type="number" min="24" max="828" value="120"></label>
<label>Paper<select id="paper"><option value="white">White</option><option value="cream">Cream</option></select></label>
<button id="spineBtn" type="button">Calculate</button></div>
<div class="out" id="spineOut" aria-live="polite"></div>
<p class="note">Spine = pages × 0.002252" (white) or × 0.0025" (cream); bleed 0.125". Paperback only, black-and-white or standard interiors. The 0.25" safe margin is a working assumption: always check KDP's own cover template before you upload.</p></section>

<section id="bsr"><h2>BSR to monthly sales range</h2>
<div class="row"><label>Best Sellers Rank<input id="bsrIn" type="number" min="1" value="25000"></label><button id="bsrBtn" type="button">Estimate</button></div>
<div class="out" id="bsrOut" aria-live="polite"></div>
<p class="note"><b>Method.</b> The mid-point comes from a power curve fitted to a few public rank-to-sales reference points (monthly sales ≈ 839,000 × rank^-0.76). Amazon does not publish its formula, so the range widens with rank: roughly 0.6× to 1.6× up to rank 100,000, wider up to 500,000, and unreliable beyond that. Treat it as a way to compare niches, not as measured sales. Calibrated for amazon.com; Kindle Unlimited page reads are not included.</p></section>

<section id="waitlist" hidden><h2>Get the niche verdict</h2>
<p>The Chrome extension reads the Amazon search you are already looking at and gives a go, caution or no-go call with sales ranges, hurdles, leaders and cover patterns. Join the list for early access.</p>
<form class="wl" id="wl"><div class="row">
<label>Email<input type="email" name="email" required autocomplete="email"></label>
<label>Which would you pick?<select name="plan"><option value="monthly">$12 a month</option><option value="once">$79 once</option><option value="free">Free with limits only</option></select></label>
<label>You mostly write<select name="type"><option>Non-fiction</option><option>Fiction</option><option>Low-content</option><option>Children's</option></select></label>
<button type="submit">Join the list</button></div><p class="note" id="wlmsg" aria-live="polite">One email when it opens, and nothing else. See the <a href="/privacy/">privacy page</a>.</p></form></section>
<footer>© ideatoapps. Estimates are directional, not measured sales. Not affiliated with Amazon. Amazon and KDP are trademarks of Amazon.com, Inc.</footer>
</main>
<script src="parsers.js"></script><script src="modes.js"></script><script src="cover.js"></script>
<script>
(function(){
  var C=NQV.cover,M=NQV.modes,$=function(i){return document.getElementById(i)};
  C.TRIMS.forEach(function(t){var o=document.createElement("option");o.value=t.label;o.textContent=t.label+" in";if(t.label==="6 x 9")o.selected=true;$("trim").appendChild(o)});
  var f=function(n){return Math.round(n).toLocaleString()};
  function cell(l,v){return "<div><span>"+l+"</span><b>"+v+"</b></div>"}
  function spine(){
    try{
      var t=C.TRIMS.filter(function(x){return x.label===$("trim").value})[0];
      var d=C.coverDims(t,parseInt($("pages").value,10),$("paper").value);
      $("spineOut").innerHTML=cell("Spine",d.spine+'"')+cell("Full cover with bleed",d.width+'" × '+d.height+'"')+cell("At 300 dpi",d.px.w+" × "+d.px.h+" px")+cell("Spine text",d.spineText?"fits (80+ pages)":"not allowed under 80 pages");
    }catch(e){$("spineOut").innerHTML='<p class="err">'+e.message+"</p>"}
  }
  function bsr(){
    var r=M.salesRange(parseInt($("bsrIn").value,10));
    $("bsrOut").innerHTML=r?cell("Likely range / month",f(r.lo)+" – "+f(r.hi))+cell("Mid-point",f(r.mid))+cell("Reliability",r.unreliable?"low (rank above 500,000)":"directional"):'<p class="err">Enter a rank of 1 or more.</p>';
  }
  if(window.SITE_CONFIG&&SITE_CONFIG.waitlistEndpoint){
    $("waitlist").hidden=false;
    $("wl").addEventListener("submit",function(e){e.preventDefault();
      var d=new FormData($("wl"));
      fetch(SITE_CONFIG.waitlistEndpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:d.get("email"),plan:d.get("plan"),type:d.get("type"),at:new Date().toISOString()})})
        .then(function(r){if(!r.ok)throw 0;$("wlmsg").className="ok";$("wlmsg").textContent="You are on the list."})
        .catch(function(){$("wlmsg").textContent="Could not send. Please try again later."})});
  }
  $("spineBtn").onclick=spine;$("bsrBtn").onclick=bsr;spine();bsr();
})();
</script></body></html>
