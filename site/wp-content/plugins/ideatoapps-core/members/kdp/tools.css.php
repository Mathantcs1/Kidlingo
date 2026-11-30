<?php defined( 'ABSPATH' ) || exit; ?>
main.wide{max-width:1200px}
.cc{display:grid;grid-template-columns:minmax(300px,380px) 1fr;gap:18px;align-items:start}
.panel fieldset{border:1px solid var(--line);border-radius:12px;margin:0 0 12px;padding:10px 12px;background:var(--card)}
.panel legend{font-weight:700;padding:0 6px}
.panel label{margin:6px 0}
.panel input[type=text],.panel input[type=number],.panel select,.panel textarea{width:100%}
.panel input[type=color]{padding:0;height:34px;width:64px}
.panel .row{gap:10px}.panel .row label{flex:1;min-width:90px}
label.chk{flex-direction:row;align-items:center;gap:8px}
button.ghost{background:transparent;color:var(--accent)}
.stage{position:sticky;top:8px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px;overflow:auto}
.stage canvas{display:block;max-width:100%;height:auto;touch-action:none;cursor:grab}
.drop{border:2px dashed var(--line);border-radius:12px;padding:24px;text-align:center;background:var(--card)}
.drop.over{border-color:var(--accent)}
.results{display:grid;gap:8px;margin-top:12px}
.thumb{display:inline-block;margin:6px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:6px;text-align:center;font-size:12px}
.thumb img,.thumb canvas{display:block;max-width:150px;height:auto;margin:0 auto 4px}
ul.chk{list-style:none;padding:0;margin:8px 0}
ul.chk li{padding:6px 10px;border-radius:8px;margin:4px 0;border-left:4px solid #94a3b8;background:var(--bg)}
ul.chk li.pass{border-color:#22c55e}ul.chk li.warn{border-color:#f59e0b}ul.chk li.fail{border-color:#ef4444}
.badge{display:inline-block;padding:2px 10px;border-radius:999px;font-weight:700;font-size:13px}
.badge.pass{background:#bbf7d0;color:#14532d}.badge.fail{background:#fecaca;color:#7f1d1d}
textarea{font:inherit;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink)}
@media(max-width:860px){.cc{grid-template-columns:1fr}.stage{position:static}}
