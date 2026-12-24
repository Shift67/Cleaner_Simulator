// 部署後檢查：兩個網址的版本號都要跟 repo 一樣，最多等 6 分鐘
import { readFileSync } from 'node:fs';
const ver = (s) => s.match(/version: '([\d.]+)'/)?.[1], want = ver(readFileSync('js/version.js', 'utf8'));
const sites = ['https://shift67.github.io/Cleaner_Simulator/', 'https://cleaner-simulator.pages.dev/'];
const read = async (u) => { try { const r = await fetch(`${u}js/version.js?t=${Date.now()}`, { signal: AbortSignal.timeout(15000) }); return ver(await r.text()) || '讀不到'; } catch { return '讀不到'; } };
const end = Date.now() + 6 * 60000; let got;
for (;;) { got = await Promise.all(sites.map(read)); if (got.every((v) => v === want) || Date.now() > end) break; await new Promise((r) => setTimeout(r, 10000)); }
sites.forEach((u, i) => console.log(`${got[i] === want ? '' : '::error::'}${u} 是 v${got[i]}，應該是 v${want}`));
process.exit(got.every((v) => v === want) ? 0 : 1);
