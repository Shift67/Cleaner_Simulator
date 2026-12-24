// 部署前檢查：每次部署都會蓋掉整個 pages.dev，線上有的東西新版少一個就停止。
// 用法：node tools/check-deploy.mjs dist
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] || 'dist', LIVE = process.env.LIVE_URL || 'https://cleaner-simulator.pages.dev';
const errors = [], isFile = (p) => existsSync(p) && statSync(p).isFile() && statSync(p).size > 0;
const find = (path) => { const p = decodeURIComponent(path).replace(/^\/+/, ''); return [p, p + '.html', join(p, 'index.html')].map((q) => join(dist, q)).find(isFile); };
const need = (path, why) => { if (find(path)) console.log(`有　${path}（${why}）`); else errors.push(`少了 ${path}（${why}）`); };
async function get(path) {
  for (let i = 0; ; i++) {
    try { const r = await fetch(new URL(path, LIVE), { signal: AbortSignal.timeout(20000) }); if (r.status >= 500) throw new Error(`HTTP ${r.status}`); return { status: r.status, body: await r.text() }; }
    catch (e) { if (i === 2) throw new Error(`讀不到線上的 ${path}：${e.message}`); await new Promise((r) => setTimeout(r, 3000)); }
  }
}
// 線上對不存在的網址也會回 200 並給首頁，所以要拿一個假網址的內容來比
const missing = await get(`/__check-${Date.now()}`);
const live = async (path) => { const r = await get(path); return r.status === 200 && r.body !== missing.body ? r.body : null; };

for (const f of ['index.html', 'ev.js', 'privacy', 'ads.txt']) need(f, '必備');
for (const f of ['robots.txt', 'sitemap.xml', 'app-ads.txt', 'sw.js']) if (await live('/' + f)) need(f, '線上有');

const seen = new Set();
async function sitemap(path) {
  if (seen.has(path)) return; seen.add(path);
  const xml = await live(path); if (!xml) { console.log(`線上沒有 ${path}`); return; }
  for (const [, loc] of xml.matchAll(/<loc>\s*(.*?)\s*<\/loc>/gs)) {
    const u = new URL(loc.replaceAll('&amp;', '&'), LIVE).pathname;
    if (/<sitemapindex/.test(xml)) { need(u, 'sitemap 索引'); await sitemap(u); } else need(u, 'sitemap 列出');
  }
}
await sitemap('/sitemap.xml');

const home = (await get('/')).body, next = isFile(join(dist, 'index.html')) ? readFileSync(join(dist, 'index.html'), 'utf8') : '';
for (const [, url] of home.replace(/<!--.*?-->/gs, '').matchAll(/<(?:a|link|script|img)\b[^>]*?\s(?:href|src)="([^"#]+)"/g)) {
  const u = new URL(url, LIVE + '/'); if (u.origin === new URL(LIVE).origin) need(u.pathname, '線上首頁用到');
}
const marks = [...new Set(home.match(/ca-pub-\d+|https:\/\/4388\.fun\/g\/\d+|<meta[^>]+google-site-verification[^>]*>/g) || [])];
for (const m of marks) if (next.includes(m)) console.log(`有　${m}`); else errors.push(`首頁少了 ${m}`);
const ads = await live('/ads.txt');
if (ads && isFile(join(dist, 'ads.txt'))) { const mine = readFileSync(join(dist, 'ads.txt'), 'utf8'); for (const l of ads.split('\n').map((x) => x.trim()).filter(Boolean)) if (!mine.includes(l)) errors.push(`ads.txt 少了一行：${l}`); }

if (errors.length) { for (const e of errors) console.log(`::error::${e}`); console.log('停止部署。'); process.exit(1); }
console.log('檢查通過，可以部署。');
