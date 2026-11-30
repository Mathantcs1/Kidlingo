<?php defined( 'ABSPATH' ) || exit; ?>
:root{--bg:#f7f8ff;--ink:#1b2140;--card:#fff;--dim:#5b6385;--accent:#4f46e5;--line:#d6dafc}
@media(prefers-color-scheme:dark){:root{--bg:#0f1226;--ink:#e8eaff;--card:#1a1e3d;--dim:#9aa3d0;--line:#323873}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:860px;margin:0 auto;padding:24px 16px 64px}h1{font-size:28px;margin:8px 0}h2{margin-top:0}
section{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px;margin:18px 0}
label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--dim)}
.row{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0}
input,select,button{font:inherit;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink)}
button{background:var(--accent);color:#fff;border-color:var(--accent);cursor:pointer;font-weight:600}
.out{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:12px}
.out div{background:var(--bg);border-radius:10px;padding:10px 12px}.out span{display:block;font-size:12px;color:var(--dim)}.out b{font-size:19px}
.note{color:var(--dim);font-size:13px}.err{color:#dc2626}

header.top{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between;padding:6px 0 14px}
header.top b{font-size:18px}nav a{margin-right:16px;color:var(--accent);text-decoration:none;font-weight:600}
.hero{padding:10px 0 4px}.hero p{font-size:18px;color:var(--dim);max-width:640px}
a{color:var(--accent)}footer{margin-top:36px;color:var(--dim);font-size:13px}
form.wl .row{align-items:flex-end}form.wl input[type=email]{min-width:240px}
.ok{color:#15803d;font-weight:600}
