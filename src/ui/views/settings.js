import { h, replace } from '../dom.js';
import { state, applySettings } from '../../state.js';
import { saveSettings } from '../../lib/storage.js';
import { LANGUAGES } from '../../lib/errors.js';
import { PACKS, packStatus, downloadPack, removePack, formatBytes, cacheSupported } from '../../lib/packs.js';
import { toast } from '../components.js';
import { feel } from '../feedback.js';
import { offlineCheckCard, installCard, backupCard } from '../offline-ui.js';
import { DAILY_GOALS, getGame, setDailyGoal } from '../../lib/game.js';

// The contact address is set at build time (VITE_FEEDBACK_EMAIL), so it is not written into the source.
export const FEEDBACK_EMAIL = import.meta.env?.VITE_FEEDBACK_EMAIL || '';

/** A mailto link with the details that help us fix a problem already filled in. No personal data is added. */
export function feedbackLink() {
  const body = ['Tell us what happened or what you would like:', '', '', '', '---', 'Please keep the lines below, they help us find the problem.', `Phone and browser: ${navigator.userAgent}`, `Screen: ${screen.width}x${screen.height}`, `Page: ${location.hash || '#/'}`, `Date: ${new Date().toISOString().slice(0, 10)}`].join('\n');
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('SayMaCoder feedback')}&body=${encodeURIComponent(body)}`;
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(FEEDBACK_EMAIL);
    toast('Email address copied.');
  } catch {
    toast(`Our email is ${FEEDBACK_EMAIL}`);
  }
}

export async function settingsView() {
  const persist = async () => {
    await saveSettings(state.settings);
    applySettings();
  };

  // ---- language of error explanations
  const langSelect = h(
    'select',
    { class: 'select', 'aria-label': 'Language for error explanations', onchange: (e) => { state.settings.lang = e.target.value; persist(); } },
    LANGUAGES.map((l) => h('option', { value: l.code, selected: l.code === state.settings.lang }, l.label)),
  );

  // ---- code size
  const sizeValue = h('span', { class: 'muted small' }, `${state.settings.fontSize}px`);
  const sizeInput = h('input', {
    type: 'range',
    min: 12,
    max: 24,
    step: 1,
    value: state.settings.fontSize,
    'aria-label': 'Code text size',
    oninput: (e) => {
      state.settings.fontSize = Number(e.target.value);
      sizeValue.textContent = `${state.settings.fontSize}px`;
      persist();
    },
  });

  // ---- reading size (whole app)
  const scaleSelect = h(
    'select',
    { class: 'select', 'aria-label': 'Reading text size', onchange: (e) => { state.settings.textScale = Number(e.target.value); persist(); } },
    [['Normal', 1], ['Large', 1.15], ['Extra large', 1.3]].map(([label, v]) => h('option', { value: v, selected: (state.settings.textScale || 1) === v }, label)),
  );

  // ---- sound, vibration and the daily goal (switches that apply at once)
  const toggle = (setting, title, help) => {
    const box = h('input', { type: 'checkbox', class: 'switch', checked: state.settings[setting] !== false, 'aria-label': title, onchange: (e) => { state.settings[setting] = e.target.checked; persist(); if (e.target.checked) feel('ok'); } });
    return h('label', { class: 'field field-switch' }, h('span', { class: 'grow' }, h('strong', null, title), h('span', { class: 'muted small block' }, help)), box);
  };
  const game = await getGame();
  const goalSelect = h(
    'select',
    { class: 'select', 'aria-label': 'Daily goal', onchange: async (e) => { await setDailyGoal(Number(e.target.value)); toast('Daily goal saved.'); } },
    DAILY_GOALS.map((n) => h('option', { value: n, selected: n === game.goal }, n === 1 ? '1 thing a day' : `${n} things a day`)),
  );

  // ---- runtime packs (Python, PHP, Java, C++ Pro): each is a separate download so the app stays small
  const packRows = ['python', 'php', 'java', 'cppfull'].map((id) => makePackRow(id));
  function makePackRow(id) {
    const pack = PACKS[id];
    const NAME = { python: 'Python', php: 'PHP', java: 'Java', cppfull: 'C++ Part 2' };
    const label = `Needed for ${NAME[id]}`;
    const row = h('div', { class: 'card pack' });
    const progress = h('div', { class: 'bar hidden' }, h('span', { style: 'width:0%' }));

    async function render() {
      const st = await packStatus(id);
      const status = !st.supported ? 'Offline storage is not available in this browser.' : st.installed ? 'Installed. Works with no internet.' : `Not downloaded (${formatBytes(pack.bytes)}).`;
      replace(
        row,
        h('div', { class: 'course-top' }, h('h3', null, pack.name), h('span', { class: `chip ${st.installed ? 'chip-ok' : ''}` }, st.installed ? 'Installed' : label)),
        h('p', { class: 'muted' }, status),
        progress,
        st.supported
          ? st.installed
            ? h('button', { class: 'btn btn-ghost', type: 'button', onclick: async () => { await removePack(id); render(); } }, 'Remove from this phone')
            : h('button', { class: 'btn btn-primary', type: 'button', id: `download-${id}`, onclick: start }, `Download ${formatBytes(pack.bytes)}`)
          : null,
      );
    }

    async function start(e) {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Downloading…';
      progress.classList.remove('hidden');
      try {
        await downloadPack(id, (f) => { progress.firstChild.style.width = `${Math.round(f * 100)}%`; });
        toast(`${NAME[id]} is ready to use offline.`);
      } catch (err) {
        toast(`Download failed. Check your connection and try again. (${err.message})`);
      }
      render();
    }
    return { row, render };
  }
  for (const p of packRows) await p.render();

  // ---- storage safety
  const storageNote = h('p', { class: 'muted' }, 'Checking storage…');
  const persistBtn = h('button', { class: 'btn', type: 'button', onclick: async () => {
    const ok = navigator.storage?.persist ? await navigator.storage.persist() : false;
    toast(ok ? 'Done. Your downloads are protected from automatic cleanup.' : 'Your browser did not allow this. Installing the app to your home screen helps.');
    refreshStorage();
  } }, 'Protect my downloads');

  async function refreshStorage() {
    try {
      const est = await navigator.storage.estimate();
      const persisted = navigator.storage.persisted ? await navigator.storage.persisted() : false;
      storageNote.textContent = `Using ${formatBytes(est.usage || 0)} of ${formatBytes(est.quota || 0)} available. ${persisted ? 'Protected from automatic cleanup.' : 'Not yet protected from automatic cleanup.'}`;
      persistBtn.disabled = persisted;
    } catch {
      storageNote.textContent = 'Storage information is not available here.';
    }
  }
  refreshStorage();

  const offlineSlot = h('div', null, await offlineCheckCard());
  const install = installCard({ dismissible: false });

  const node = h(
    'div',
    { class: 'view' },
    h('h1', null, 'Settings'),
    h('a', { class: 'card review-home', href: '#/profile' }, h('span', { class: 'review-emoji', 'aria-hidden': 'true' }, '👤'), h('div', { class: 'grow' }, h('strong', null, 'Your profile'), h('p', { class: 'muted small' }, 'Your name, progress summary and certificates')), h('span', { class: 'chevron', 'aria-hidden': 'true' }, '›')),
    h('h2', { class: 'section-title' }, 'Ready for offline?'),
    offlineSlot,
    install,
    h('h2', { class: 'section-title' }, 'Downloads'),
    h('p', { class: 'muted' }, `C and SQL are built in. Python, PHP, Java and C++ Part 2 are separate downloads so the app stays small.`),
    packRows.map((p) => p.row),
    h('h2', { class: 'section-title' }, 'Reading and language'),
    h('label', { class: 'field' }, h('span', null, 'Explain errors in'), langSelect),
    h('label', { class: 'field' }, h('span', null, 'Reading text size'), scaleSelect),
    h('label', { class: 'field' }, h('span', null, 'Code text size'), sizeInput, sizeValue),
    h('h2', { class: 'section-title' }, 'Fun and goals'),
    toggle('sound', 'Sounds', 'Short happy sounds when you get something right.'),
    toggle('haptics', 'Vibration', 'A small buzz when you win. Your phone must support it.'),
    h('label', { class: 'field' }, h('span', null, 'Daily goal'), goalSelect, h('span', { class: 'muted small' }, 'An exercise passed or a lesson finished counts as one thing.')),
    h('h2', { class: 'section-title' }, 'Backup and restore'),
    backupCard({ onRestored: () => { location.hash = '#/learn'; } }),
    h('h2', { class: 'section-title' }, 'Keep your data safe'),
    cacheSupported() ? [storageNote, persistBtn] : h('p', { class: 'muted' }, 'Storage controls are not available in this browser.'),
    h('h2', { class: 'section-title' }, 'Your journey'),
    h('a', { class: 'btn btn-block', href: '#/welcome' }, 'Choose my starting course again'),
    FEEDBACK_EMAIL
      ? [
          h('h2', { class: 'section-title' }, 'Help us improve'),
          h('p', { class: 'muted' }, 'Found a mistake, a bug, or something confusing? Tell us. We read every message.'),
          h('a', { class: 'btn btn-primary btn-block', href: feedbackLink(), id: 'send-feedback' }, 'Send feedback by email'),
          h('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: copyEmail }, `Copy email address (${FEEDBACK_EMAIL})`),
        ]
      : null,
    h('h2', { class: 'section-title' }, 'About'),
    h('p', { class: 'muted' }, 'SayMaCoder. Everything runs on your phone. Your code and progress never leave it.'),
    h('p', { class: 'made-by' }, h('span', null, 'Made by'), h('strong', null, 'STEVEN SSEMA')),
  );
  return { node };
}
