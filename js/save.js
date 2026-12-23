const KEY = 'cleaner-simulator-v1';
export function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d === 'object' ? d : {}; } catch { return {}; } }
export function save(id, patch) { try { const d = load(); d[id] = { ...d[id], ...patch }; localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 無痕模式等情況就不存 */ } }
