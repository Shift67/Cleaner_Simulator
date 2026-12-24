// 署名、版本號與更新紀錄視窗。只出現在開始畫面和暫停選單，遊戲進行中不顯示。
import { VERSION, CHANGELOG } from './version.js';

const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
const log = document.getElementById('log');

document.getElementById('logList').replaceChildren(...CHANGELOG.flatMap(({ version, notes }) => {
  const ul = el('ul'); ul.append(...notes.map((n) => el('li', n)));
  return [el('h3', `v${version}`), ul];
}));
for (const box of document.querySelectorAll('.credit')) {
  const b = el('button', `v${VERSION}`);
  b.type = 'button'; b.setAttribute('aria-label', `v${VERSION}，查看更新紀錄`);
  b.addEventListener('click', () => log.showModal());
  box.append(el('span', 'by 大鼻子哥布林'), b);
}
document.getElementById('logClose').addEventListener('click', () => log.close());
log.addEventListener('click', (e) => { if (e.target === log) log.close(); });   // 點視窗外面也能關
