// Copies the KDP tool pages into the plugin as guarded PHP files (members/kdp/<name>.php).
// Usage: node scripts/sync-kdp-tools.mjs <path to the kdp-free-tools folder>
// Each file starts with the guard line, so a direct request prints nothing (even where .htaccess is ignored).
// The route in includes/members-tools.php strips the guard and serves the real bytes to subscribers only.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = resolve(process.argv[2] ?? '');
if (!process.argv[2] || !existsSync(join(src, 'cover-creator.html'))) {
  console.error('Usage: node scripts/sync-kdp-tools.mjs <path to kdp-free-tools>');
  process.exit(1);
}
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'wp-content/plugins/ideatoapps-core/members/kdp');
const GUARD = "<?php defined( 'ABSPATH' ) || exit; ?>\n";
const FILES = [
  'index.html', 'cover-creator.html', 'cover-creator.js', 'pdf-to-image.html', 'pdf-to-image.js', 'file-checker.html', 'file-checker.js',
  'royalty.html', 'royalty.js', 'metadata.html', 'metadata.js', 'methodology.html', 'kdp-rules.js', 'cover.js', 'site.css', 'tools.css',
  'vendor/pdf.min.js', 'vendor/pdf.worker.min.js', // stored under lib/ (the packager never ships a folder named vendor)
];

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'lib'), { recursive: true });
for (const f of FILES) {
  let text = readFileSync(join(src, f), 'utf8');
  if (/\.(html|js)$/.test(f) && !f.startsWith('vendor/')) text = text.replaceAll('vendor/pdf', 'lib/pdf');
  if (f.endsWith('.html')) {
    text = text.replace(/<script src="config\.js"><\/script>\s*/g, '').replace(/href="privacy\.html"/g, 'href="/privacy/"');
  }
  if (/<\?php|<\?=/.test(text)) throw new Error(`${f} contains a PHP open tag; refusing to wrap it`);
  writeFileSync(join(out, `${f.replace(/^vendor\//, 'lib/')}.php`), GUARD + text);
}
writeFileSync(join(out, 'index.php'), '<?php // Silence is golden.\n');
writeFileSync(join(out, '.htaccess'), '# Tool files are served by the plugin to subscribers only.\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nOrder allow,deny\nDeny from all\n</IfModule>\n');
writeFileSync(join(out, 'lib/index.php'), '<?php // Silence is golden.\n');
console.log(`wrote ${FILES.length} guarded files to ${out}`);
