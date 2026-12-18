// Kato as a standalone SVG string: used for the browser tab icon (changes with his mood) and to make the app icon files.
// Pure text, no DOM, so a Node script can use it too. Colours are fixed because an icon cannot read the app's CSS.
const C = { body: '#4cc79a', face: '#14160f', ink: '#ecebe4', cheek: '#ff8a80', spark: '#f0c24b', tear: '#6ec6ff' };
const line = (d, w = 3.4) => `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${w}" stroke-linecap="round"/>`;
const dot = (cx, cy, r = 5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.ink}"/><circle cx="${cx + 1.7}" cy="${cy - 1.8}" r="1.6" fill="#fff"/>`;
const eyes = (m) => [33, 67].map((x) => (m === 'cheer' ? line(`M${x - 5} 40 Q${x} 32 ${x + 5} 40`) : m === 'sleepy' ? line(`M${x - 5} 38 Q${x} 43 ${x + 5} 38`) : m === 'cry' ? line(`M${x - 5} 36 Q${x} 43 ${x + 5} 36`) : dot(x, m === 'sad' ? 40 : 38))).join('');
const mouth = (m) => (m === 'cheer' ? `<path d="M38 50 Q50 66 62 50 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>` : m === 'sleepy' ? line('M44 54 Q50 57 56 54') : m === 'sad' || m === 'cry' ? line('M40 59 Q50 50 60 59') : line('M39 51 Q50 62 61 51'));
const tears = (m) => (m === 'cry' ? [33, 67].map((x) => `<path d="M${x} 44 Q${x + 4} 52 ${x} 57 Q${x - 4} 52 ${x} 44 Z" fill="${C.tear}"/>`).join('') : '');
const cheeks = (m) => (m === 'cheer' || m === 'happy' ? [27, 73].map((x) => `<circle cx="${x}" cy="55" r="4.2" fill="${C.cheek}" opacity=".7"/>`).join('') : '');

/** Kato's head, drawn in a 100 x 100 box. */
export const katoBody = (m = 'happy') =>
  `<line x1="50" y1="12" x2="50" y2="22" stroke="${C.body}" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="9" r="5" fill="${C.spark}"/>` +
  `<rect x="10" y="36" width="8" height="20" rx="4" fill="${C.body}"/><rect x="82" y="36" width="8" height="20" rx="4" fill="${C.body}"/>` +
  `<rect x="15" y="20" width="70" height="58" rx="22" fill="${C.body}"/><rect x="22" y="27" width="56" height="44" rx="16" fill="${C.face}"/>` +
  eyes(m) + cheeks(m) + mouth(m) + tears(m) +
  `<rect x="32" y="82" width="36" height="14" rx="7" fill="${C.body}"/><text x="50" y="92.5" text-anchor="middle" font-size="9.5" font-weight="700" font-family="monospace" fill="${C.face}">&lt;/&gt;</text>`;

/** The app icon: Kato on a deep green rounded square. `scale` leaves room for the maskable safe zone. */
export function katoIconSvg(mood = 'happy', { scale = 0.74, round = true } = {}) {
  const s = 512 * scale / 100;
  const o = (512 - 100 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#15a077"/><stop offset=".55" stop-color="#0b6b4f"/><stop offset="1" stop-color="#06402e"/></linearGradient></defs><rect width="512" height="512" ${round ? 'rx="116"' : ''} fill="url(#g)"/><g transform="translate(${o} ${o}) scale(${s})">${katoBody(mood)}</g></svg>`;
}

/** Point the browser tab's icon at Kato's current mood. */
export function setKatoFavicon(mood) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('link[rel="icon"]:not([type="image/svg+xml"])').forEach((l) => l.remove());
  let link = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
  if (!link) { link = document.createElement('link'); link.rel = 'icon'; link.type = 'image/svg+xml'; document.head.append(link); }
  link.href = `data:image/svg+xml,${encodeURIComponent(katoIconSvg(mood, { scale: 0.9 }))}`;
}
