// Draws a certificate as an image (canvas), so it can be saved, shared or printed from the phone.
// No image files and no web fonts: everything is drawn with code, so it works offline and looks the same on every phone.
// The picture is laid out on a 1200 x 850 grid and drawn at double size (2400 x 1700) so it stays sharp when printed.
const W = 1200;
const H = 850;
const SCALE = 2;

const GOLD = '#b38b2d';
const GOLD_LIGHT = '#e7c868';
const GOLD_DARK = '#8a6513';
const INK = '#1d2433';
const SOFT = '#5b5f6b';
const SIGN_INK = '#13294f';
const SERIF = "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, 'Times New Roman', serif";
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export const SIGNER = { name: 'Steven Sema', role: 'Chief Executive Officer', company: 'SayMyTech Developers' };

/** kind: 'course' (a stage certificate) or 'path'. exam: the path has an exam and the learner passed it. */
export function certificateCanvas({ name, title, kind, parts = [], date = new Date(), color = '#0b6b4f', exam = false }) {
  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const g = canvas.getContext('2d');
  if (!g) return canvas;
  g.scale(SCALE, SCALE);
  g.textBaseline = 'alphabetic';

  paper(g);
  watermark(g, color);
  frame(g, color);

  // Header: logo mark and app name
  logo(g, W / 2, 100, 28, color);
  g.textAlign = 'center';
  g.fillStyle = color;
  spaced(g, 'SAYMACODER', W / 2, 158, `700 22px ${SANS}`, 9);

  // Title
  g.fillStyle = INK;
  spaced(g, 'CERTIFICATE', W / 2, 234, `700 66px ${SERIF}`, 10);
  rule(g, W / 2, 270, kind === 'path' ? 'OF COMPLETION' : 'OF ACHIEVEMENT', color);

  // Name
  g.textAlign = 'center';
  g.fillStyle = SOFT;
  g.font = `italic 25px ${SERIF}`;
  g.fillText(kind === 'path' ? 'This career path certificate is proudly presented to' : 'This stage certificate is proudly presented to', W / 2, 324);
  g.fillStyle = color;
  const shownName = fit(g, name || 'A SayMaCoder learner', 880, 78, SERIF, true, true);
  g.fillText(shownName, W / 2, 404);
  flourish(g, W / 2, 428, 500);

  // What they finished
  g.fillStyle = SOFT;
  g.font = `italic 25px ${SERIF}`;
  g.fillText(kind === 'path' ? (exam ? 'for completing every course and passing the path exam' : 'for successfully completing the career path') : 'for successfully completing the course', W / 2, 474);
  g.fillStyle = INK;
  g.fillText(fit(g, title, 940, 46, SERIF, true), W / 2, 530);
  g.fillStyle = SOFT;
  if (kind === 'path' && parts.length) {
    g.fillText(fit(g, parts.join('   •   '), 940, 22, SANS, false), W / 2, 562);
  } else {
    g.font = `20px ${SANS}`;
    g.fillText('Every lesson read and every exercise solved.', W / 2, 562);
  }

  // Signature (left), seal (centre), date (right)
  signature(g, 270, 660);
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  line(g, 120, 686, 420, 686);
  g.fillStyle = INK;
  g.font = `700 22px ${SERIF}`;
  g.fillText(SIGNER.name, 270, 712);
  g.fillStyle = SOFT;
  g.font = `17px ${SANS}`;
  g.fillText(SIGNER.role, 270, 734);
  g.fillText(SIGNER.company, 270, 755);

  seal(g, W / 2, 650, 66, color);

  g.fillStyle = INK;
  g.font = `600 24px ${SERIF}`;
  g.fillText(formatDate(date), 930, 674);
  g.strokeStyle = INK;
  line(g, 780, 686, 1080, 686);
  g.fillStyle = SOFT;
  g.font = `17px ${SANS}`;
  g.fillText('Date of completion', 930, 712);

  // Footer
  g.fillStyle = '#8b8a85';
  g.font = `13px ${SANS}`;
  g.fillText(kind === 'path' ? (exam ? 'Self-study certificate from the SayMaCoder app by SayMyTech Developers. Every course finished and every project marked by the app.' : 'Self-study certificate from the SayMaCoder app by SayMyTech Developers. Every exercise was solved by the learner.') : 'Stage certificate from the SayMaCoder app. The full certificate comes with the career path exam.', W / 2, 779);
  return canvas;
}

const formatDate = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/* ------------------------------------------------------------------ paper, frame, ornaments */

function paper(g) {
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fffefa');
  bg.addColorStop(0.5, '#fbf6e6');
  bg.addColorStop(1, '#f6eed6');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
}

/** A large faint rosette behind the text, like the security patterns on banknotes and diplomas. */
function watermark(g, color) {
  g.save();
  g.translate(W / 2, H / 2 + 10);
  g.globalAlpha = 0.07;
  g.strokeStyle = color;
  g.lineWidth = 1;
  for (let ring = 0; ring < 5; ring++) {
    const base = 120 + ring * 52;
    g.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.01) {
      const r = base + 16 * Math.sin(a * (12 + ring * 3));
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r * 0.9;
      if (a === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  // fine rays
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    g.beginPath();
    g.moveTo(Math.cos(a) * 60, Math.sin(a) * 60);
    g.lineTo(Math.cos(a) * 140, Math.sin(a) * 140);
    g.stroke();
  }
  g.restore();
}

function frame(g, color) {
  // Solid coloured band
  g.fillStyle = color;
  g.fillRect(18, 18, W - 36, H - 36);
  // Paper inside the band
  const inner = g.createLinearGradient(0, 0, W, H);
  inner.addColorStop(0, '#fffefa');
  inner.addColorStop(0.5, '#fbf6e6');
  inner.addColorStop(1, '#f6eed6');
  g.fillStyle = inner;
  g.fillRect(34, 34, W - 68, H - 68);

  // Gold lines
  g.strokeStyle = gold(g);
  g.lineWidth = 5;
  g.strokeRect(44, 44, W - 88, H - 88);
  g.lineWidth = 1.5;
  g.strokeRect(54, 54, W - 108, H - 108);

  // Pattern band between the gold lines and the content: small diamonds
  g.save();
  g.fillStyle = color;
  g.globalAlpha = 0.5;
  for (let x = 110; x <= W - 110; x += 22) {
    diamond(g, x, 66, 4);
    diamond(g, x, H - 66, 4);
  }
  for (let y = 110; y <= H - 110; y += 22) {
    diamond(g, 66, y, 4);
    diamond(g, W - 66, y, 4);
  }
  g.restore();

  // Corner ornaments
  corner(g, 54, 54, 1, 1, color);
  corner(g, W - 54, 54, -1, 1, color);
  corner(g, 54, H - 54, 1, -1, color);
  corner(g, W - 54, H - 54, -1, -1, color);
}

function corner(g, x, y, sx, sy, color) {
  g.save();
  g.translate(x, y);
  g.scale(sx, sy);
  g.strokeStyle = gold(g);
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, 50, 0, Math.PI / 2);
  g.stroke();
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(0, 0, 40, 0, Math.PI / 2);
  g.stroke();
  g.fillStyle = color;
  g.beginPath();
  g.arc(0, 0, 26, 0, Math.PI / 2);
  g.lineTo(0, 0);
  g.fill();
  g.fillStyle = gold(g);
  g.beginPath();
  g.arc(0, 0, 14, 0, Math.PI / 2);
  g.lineTo(0, 0);
  g.fill();
  g.fillStyle = color;
  diamond(g, 52, 52, 7);
  g.fillStyle = gold(g);
  diamond(g, 52, 52, 4);
  g.restore();
}

function logo(g, x, y, r, color) {
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = gold(g);
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, y, r + 5, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.font = `700 ${Math.round(r * 0.78)}px ui-monospace, Menlo, Consolas, monospace`;
  g.fillText('</>', x, y + r * 0.27);
  g.restore();
}

/** A heading with a line and a small diamond on each side. */
function rule(g, cx, y, text, color) {
  g.save();
  g.fillStyle = color;
  g.textAlign = 'center';
  const width = spaced(g, text, cx, y, `700 22px ${SANS}`, 8);
  const half = width / 2 + 22;
  g.strokeStyle = gold(g);
  g.lineWidth = 2;
  line(g, cx - half - 200, y - 8, cx - half, y - 8);
  line(g, cx + half, y - 8, cx + half + 200, y - 8);
  g.fillStyle = gold(g);
  diamond(g, cx - half - 210, y - 8, 5);
  diamond(g, cx + half + 210, y - 8, 5);
  g.restore();
}

/** A gold line with a diamond in the middle, drawn under the learner's name. */
function flourish(g, cx, y, width) {
  g.save();
  const half = width / 2;
  const fade = g.createLinearGradient(cx - half, 0, cx + half, 0);
  fade.addColorStop(0, 'rgba(179,139,45,0)');
  fade.addColorStop(0.25, GOLD);
  fade.addColorStop(0.75, GOLD);
  fade.addColorStop(1, 'rgba(179,139,45,0)');
  g.strokeStyle = fade;
  g.lineWidth = 2;
  line(g, cx - half, y, cx - 14, y);
  line(g, cx + 14, y, cx + half, y);
  g.fillStyle = gold(g);
  diamond(g, cx, y, 7);
  g.restore();
}

/* ------------------------------------------------------------------ signature */

/** A hand-signed look for "Steven Sema", drawn with curves so it looks the same on every phone. */
function signature(g, cx, baseY) {
  g.save();
  g.translate(cx - 120, baseY - 62);
  g.rotate(-0.05);
  g.strokeStyle = SIGN_INK;
  g.fillStyle = SIGN_INK;
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const stroke = (width, draw) => {
    g.lineWidth = width;
    g.beginPath();
    draw();
    g.stroke();
  };

  // S: a big looping capital
  stroke(4.2, () => {
    g.moveTo(58, 10);
    g.bezierCurveTo(20, -4, -4, 20, 30, 34);
    g.bezierCurveTo(70, 50, 44, 82, 6, 68);
  });
  // tail of S running into "teven"
  stroke(3.2, () => {
    g.moveTo(6, 68);
    g.bezierCurveTo(34, 60, 52, 44, 66, 44);
  });
  // t
  stroke(3.2, () => {
    g.moveTo(80, 18);
    g.bezierCurveTo(78, 34, 74, 52, 86, 56);
  });
  stroke(2.6, () => {
    g.moveTo(68, 34);
    g.lineTo(100, 32);
  });
  // eve: small waves
  stroke(2.8, () => {
    g.moveTo(88, 52);
    g.bezierCurveTo(98, 36, 110, 38, 104, 50);
    g.bezierCurveTo(100, 58, 112, 56, 120, 46);
    g.bezierCurveTo(124, 40, 130, 44, 126, 52);
    g.bezierCurveTo(132, 58, 140, 40, 146, 40);
    g.bezierCurveTo(148, 52, 154, 56, 160, 46);
  });
  // n
  stroke(2.8, () => {
    g.moveTo(160, 46);
    g.bezierCurveTo(164, 36, 170, 36, 170, 46);
    g.bezierCurveTo(172, 56, 176, 40, 184, 44);
    g.bezierCurveTo(188, 52, 194, 54, 200, 40);
  });
  // S of Sema: second big capital
  stroke(4.2, () => {
    g.moveTo(236, 6);
    g.bezierCurveTo(196, -10, 180, 18, 214, 30);
    g.bezierCurveTo(252, 44, 232, 80, 192, 70);
  });
  // ema
  stroke(2.8, () => {
    g.moveTo(206, 66);
    g.bezierCurveTo(220, 50, 232, 50, 228, 60);
    g.bezierCurveTo(226, 66, 238, 64, 246, 52);
    g.bezierCurveTo(250, 46, 256, 52, 252, 60);
    g.bezierCurveTo(260, 66, 268, 48, 272, 52);
    g.bezierCurveTo(272, 62, 280, 66, 292, 50);
  });
  // long underline swoosh
  stroke(3, () => {
    g.moveTo(8, 84);
    g.bezierCurveTo(90, 74, 200, 92, 306, 58);
  });
  stroke(1.8, () => {
    g.moveTo(40, 92);
    g.bezierCurveTo(120, 84, 220, 98, 270, 80);
  });
  g.restore();
}

/* ------------------------------------------------------------------ seal */

function seal(g, cx, cy, r, color) {
  g.save();
  g.translate(cx, cy);

  // Ribbon tails
  [-1, 1].forEach((side) => {
    g.save();
    g.rotate(side * 0.28);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(-22, r * 0.5);
    g.lineTo(22, r * 0.5);
    g.lineTo(22, r + 40);
    g.lineTo(0, r + 26);
    g.lineTo(-22, r + 40);
    g.closePath();
    g.fill();
    g.strokeStyle = gold(g);
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  });

  // Soft shadow
  g.shadowColor = 'rgba(60, 40, 0, 0.35)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 3;

  // Scalloped gold disc
  const teeth = 40;
  g.beginPath();
  for (let i = 0; i <= 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const rr = r + 5 * Math.cos(a * teeth);
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
  const disc = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r + 6);
  disc.addColorStop(0, '#f7e29a');
  disc.addColorStop(0.55, GOLD_LIGHT);
  disc.addColorStop(1, GOLD);
  g.fillStyle = disc;
  g.fill();
  g.shadowColor = 'transparent';

  // Rings
  g.strokeStyle = GOLD_DARK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(0, 0, r - 7, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, r - 31, 0, Math.PI * 2);
  g.stroke();

  // Text around the ring
  g.fillStyle = GOLD_DARK;
  arcText(g, 'SAYMACODER', r - 19, -Math.PI / 2, 'top', `700 11px ${SANS}`, 2.6);
  arcText(g, 'SAYMYTECH', r - 19, Math.PI / 2, 'bottom', `700 11px ${SANS}`, 2.6);
  g.beginPath();
  g.arc(-(r - 19), 0, 2, 0, Math.PI * 2);
  g.arc(r - 19, 0, 2, 0, Math.PI * 2);
  g.fill();

  // Centre: star and mark
  g.fillStyle = color;
  g.beginPath();
  g.arc(0, 0, r - 36, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = GOLD_LIGHT;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(0, 0, r - 40, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = GOLD_LIGHT;
  star(g, 0, -9, 5, 12, 5);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.font = `700 17px ui-monospace, Menlo, Consolas, monospace`;
  g.fillText('</>', 0, 17);
  g.restore();
}

/** Writes text along a circle. 'top' reads left to right over the top, 'bottom' reads left to right along the bottom. */
function arcText(g, text, radius, centerAngle, where, font, spacing) {
  g.save();
  g.font = font;
  g.textAlign = 'center';
  const widths = [...text].map((c) => g.measureText(c).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0) - spacing;
  let angle = where === 'top' ? centerAngle - total / radius / 2 : centerAngle + total / radius / 2;
  [...text].forEach((c, i) => {
    const step = widths[i] / radius;
    const mid = where === 'top' ? angle + step / 2 : angle - step / 2;
    g.save();
    g.translate(Math.cos(mid) * radius, Math.sin(mid) * radius);
    g.rotate(where === 'top' ? mid + Math.PI / 2 : mid - Math.PI / 2);
    g.fillText(c, 0, where === 'top' ? 0 : 4);
    g.restore();
    angle += where === 'top' ? step : -step;
  });
  g.restore();
}

/* ------------------------------------------------------------------ small helpers */

function gold(g) {
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, GOLD_DARK);
  grad.addColorStop(0.3, GOLD_LIGHT);
  grad.addColorStop(0.6, GOLD);
  grad.addColorStop(1, GOLD_LIGHT);
  return grad;
}

function line(g, x1, y1, x2, y2) {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

function diamond(g, x, y, r) {
  g.beginPath();
  g.moveTo(x, y - r);
  g.lineTo(x + r, y);
  g.lineTo(x, y + r);
  g.lineTo(x - r, y);
  g.closePath();
  g.fill();
}

function star(g, x, y, points, outer, inner) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
}

/** Text with extra space between the letters, centred on x. Returns the width. */
function spaced(g, text, cx, y, font, spacing, measureOnly = false) {
  g.save();
  g.font = font;
  g.textAlign = 'left';
  const chars = [...text];
  const widths = chars.map((c) => g.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  if (!measureOnly) {
    let x = cx - total / 2;
    chars.forEach((c, i) => {
      g.fillText(c, x, y);
      x += widths[i] + spacing;
    });
  }
  g.restore();
  return total;
}

/** Shrink the text until it fits the width. */
function fit(g, text, maxWidth, size, family, bold = true, italic = false) {
  let s = size;
  const set = () => {
    g.font = `${italic ? 'italic ' : ''}${bold ? '700 ' : ''}${s}px ${family}`;
  };
  set();
  while (g.measureText(text).width > maxWidth && s > 14) {
    s -= 2;
    set();
  }
  return text;
}

export const canvasBlob = (canvas) => new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
