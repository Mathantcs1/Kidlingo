import { test, expect, type APIRequestContext } from '@playwright/test';
import { axeProblems } from './helpers/a11y';
import { adminApi, capturedMails, cleanup, resetContent, saveSettings, type Api } from './helpers/wp';

// Members-only KDP tools at /tools/kdp/ on a real site: a visitor gets the sign-up card (403, never cached, nothing of the tools in
// the page), sign-up -> captured mail -> Confirm opens the tools in that browser (real files, correct types, no-store), and
// unsubscribing locks them again. Closed while the newsletter switch is off. The owner (logged in) always gets in.
test.describe.configure({ mode: 'serial' });
test.setTimeout(120_000);

const base = `http://localhost:${process.env.WP_PORT ?? '8888'}`;
const email = `tools${Date.now()}@example.com`;
let api: Api;

const FILES: Array<[string, RegExp, string]> = [
  ['/tools/kdp/', /Free KDP tools/i, 'text/html'],
  ['/tools/kdp/cover-creator.html', /Cover creator/, 'text/html'],
  ['/tools/kdp/cover-creator.js', /KDP paperback wrap|drawWrap/, 'application/javascript'],
  ['/tools/kdp/site.css', /--accent/, 'text/css'],
  ['/tools/kdp/lib/pdf.min.js', /pdfjsLib|pdf\.js/i, 'application/javascript'],
  ['/tools/kdp/lib/pdf.worker.min.js', /pdfjs|WorkerMessageHandler/i, 'application/javascript'],
];
const SECRET = ['drawWrap', 'jpegToPdf', 'metadataCheck'];

const noTools = (text: string) => { for (const s of SECRET) expect(text, s).not.toContain(s); };
const mailsTo = async (to: string) => {
  await expect.poll(async () => (await capturedMails(api)).filter((m) => m.to.includes(to)).length, { timeout: 15_000 }).toBeGreaterThanOrEqual(1);
  return (await capturedMails(api)).filter((m) => m.to.includes(to));
};
const linkIn = (body: string, re: RegExp) => re.exec(body)![0];

test.beforeAll(async () => {
  api = await adminApi();
  await resetContent(api);
  await saveSettings(api, { newsletter: true });
  await capturedMails(api, true);
});
test.afterAll(async () => { await cleanup(api); await resetContent(api); });

test('a visitor gets the sign-up card: 403, never cached, nothing of the tools in the page or in any tool URL', async ({ page, request }) => {
  const res = await page.goto('/tools/kdp/');
  expect(res?.status()).toBe(403);
  expect(res?.headers()['cache-control']).toMatch(/no-store/);
  expect(res?.headers()['cache-control']).toMatch(/private/);
  expect(res?.headers()['vary']).toMatch(/Cookie/i);
  expect(res?.headers()['x-robots-tag']).toMatch(/noindex/);
  await expect(page.getByTestId('tools-gate')).toBeVisible();
  await expect(page.getByTestId('tools-email')).toBeVisible();
  noTools(await page.content());
  for (const [path] of FILES) {
    const r = await request.get(path);
    expect(r.status(), path).toBe(403);
    noTools(await r.text());
  }
  // an unknown name reveals nothing either: the same 403 as a real file.
  expect((await request.get('/tools/kdp/nope.html')).status()).toBe(403);
  // direct requests to the packaged files print nothing.
  for (const f of ['cover-creator.js.php', 'lib/pdf.min.js.php', 'index.html.php']) {
    const r = await request.get(`/wp-content/plugins/ideatoapps-core/members/kdp/${f}`);
    noTools(await r.text());
    expect((await r.text()).trim(), f).toBe('');
  }
});

for (const theme of ['light', 'dark'] as const) {
  test(`sign-up card: axe clean and no sideways scroll at 360px, ${theme} theme`, async ({ browser }) => {
    const ctx = await browser.newContext({ baseURL: base, viewport: { width: 360, height: 900 }, colorScheme: theme });
    const page = await ctx.newPage();
    await page.goto('/tools/kdp/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await page.getByTestId('tools-gate').scrollIntoViewIfNeeded();
    expect(await axeProblems(page)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await ctx.close();
  });
}

test('while the newsletter switch is off the tools are closed and the card says so (no form)', async ({ page }) => {
  await saveSettings(api, { newsletter: false });
  const res = await page.goto('/tools/kdp/');
  expect(res?.status()).toBe(403);
  await expect(page.getByTestId('tools-gate-soon')).toBeVisible();
  await expect(page.getByTestId('tools-email')).toHaveCount(0);
  await saveSettings(api, { newsletter: true });
});

test('sign up and confirm: the tools open, every file is served with the right type, reload stays open, unsubscribing locks again', async ({ browser }) => {
  const ctx = await browser.newContext({ baseURL: base });
  const page = await ctx.newPage();
  await page.goto('/tools/kdp/');
  const card = page.getByTestId('tools-gate');
  await card.getByTestId('tools-email').fill(email);
  await card.getByRole('checkbox').check();
  await card.getByRole('button', { name: 'Subscribe' }).click();
  await expect(card.getByTestId('form-status')).toContainText('Your sign-up only counts once you click it', { timeout: 20_000 });
  const mail = (await mailsTo(email))[0];
  await page.goto(linkIn(mail.message, /https?:\/\/\S+ita_newsletter=confirm\S*/));
  await page.getByTestId('newsletter-confirm-button').click();
  await expect(page.getByTestId('newsletter-page')).toContainText('You are confirmed');

  const hub = await page.goto('/tools/kdp/');
  expect(hub?.status()).toBe(200);
  expect(hub?.headers()['content-type']).toContain('text/html');
  expect(hub?.headers()['cache-control']).toMatch(/no-store/);
  expect(hub?.headers()['x-robots-tag']).toMatch(/noindex/);
  await expect(page.getByRole('heading', { name: 'Will your next book work?' })).toBeVisible();
  for (const [path, re, type] of FILES) {
    const r = await ctx.request.get(path);
    expect(r.status(), path).toBe(200);
    expect(r.headers()['content-type'], path).toContain(type);
    expect(await r.text(), path).toMatch(re);
  }
  expect((await ctx.request.get('/tools/kdp/nope.html')).status()).toBe(404);
  for (const evil of ['/tools/kdp/..%2f..%2fwp-config.php', '/tools/kdp/%2e%2e/%2e%2e/wp-config.php', '/tools/kdp/..%5c..%5cwp-config.php']) {
    const r = await ctx.request.get(evil);
    const t = await r.text();
    console.log('TRAVERSAL', evil, r.status(), r.headers()['content-type'], t.slice(0, 120).replace(/\s+/g, ' '));
    expect(t, evil).not.toMatch(/DB_NAME|DB_PASSWORD|table_prefix|<\?php/);
  }
  {
    const r = await ctx.request.get('/tools/kdp/index.php');
    const t = await r.text();
    console.log('INDEXPHP', r.status(), r.headers()['content-type'], t.slice(0, 160).replace(/\s+/g, ' '));
    expect(r.status() === 404 || !/Silence is golden|drawWrap|jpegToPdf/.test(t), 'index.php is never served as a tool file').toBe(true);
  }

  // a real tool works end to end through the route (its scripts and styles load from /tools/kdp/ too)
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/tools/kdp/cover-creator.html');
  await page.waitForFunction(() => (document.getElementById('cv') as HTMLCanvasElement | null)?.width! > 300);
  await expect(page.locator('#dims')).toContainText('Spine 0.27"');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#expPdf')]);
  expect((await dl.createReadStream()).readable).toBe(true);
  expect(errors).toEqual([]);

  await page.reload();
  await expect(page.locator('#dims')).toContainText('Spine');
  await page.goto(linkIn(mail.message, /https?:\/\/\S+ita_newsletter=unsubscribe\S*/));
  await page.getByTestId('newsletter-unsubscribe-button').click();
  await expect(page.getByTestId('newsletter-page')).toContainText('You are unsubscribed');
  const locked = await page.goto('/tools/kdp/cover-creator.html');
  expect(locked?.status()).toBe(403);
  await expect(page.getByTestId('tools-gate')).toBeVisible();
  noTools(await page.content());
  await ctx.close();
});

test('the owner (logged in) always gets in', async () => {
  const admin: APIRequestContext = api.ctx;
  const r = await admin.get('/tools/kdp/royalty.html');
  expect(r.status()).toBe(200);
  expect(await r.text()).toMatch(/Royalty calculator/);
});
