// Career paths list, and the certificate screen.
import { h, replace } from '../dom.js';
import { courses } from '../../content/index.js';
import { state } from '../../state.js';
import { getProgress } from '../../lib/storage.js';
import { getGame } from '../../lib/game.js';
import { getProfile, updateProfile } from '../../lib/profile.js';
import { allPathStatus, certificateTarget } from '../../lib/paths.js';
import { progressBar } from '../components.js';
import { metaOf } from '../course-meta.js';
import { katoSays } from '../mascot.js';
import { certificateCanvas, canvasBlob } from '../certificate.js';
import { examFor } from '../../content/path-exams.js';
import { getExamScores, examStatus, examAdvice, percent, PASS_AVERAGE, PASS_EACH } from '../../lib/exams.js';

export async function pathsView() {
  state.progress = await getProgress();
  const game = await getGame();
  const list = allPathStatus(courses, state.progress, game);
  const scores = await getExamScores();
  const node = h(
    'div',
    { class: 'view paths' },
    h('a', { class: 'back', href: '#/progress' }, '← Progress'),
    h('h1', null, 'Career paths'),
    katoSays('happy', 'A path is a few courses in a good order. Finish every course, pass the projects at the end, and you can save your certificate.', { size: 56 }),
    list.map((s) =>
      h(
        'section',
        { class: 'card path-card' },
        h('h2', null, `${s.path.emoji} ${s.path.title}`),
        h('p', { class: 'muted' }, s.path.blurb),
        progressBar(s.fraction),
        h(
          'ol',
          { class: 'path-steps' },
          s.steps.map((x) =>
            h('li', { style: `--course:${metaOf(x.course).color}` }, h('a', { href: `#/course/${x.course.id}` }, h('span', { class: `status-dot ${x.finished ? 'done' : ''}`, 'aria-hidden': 'true' }, x.finished ? '✓' : ''), h('span', { class: 'grow' }, x.course.title), h('span', { class: 'muted small' }, x.finished ? 'Done' : `${x.done}/${x.total}`))),
          ),
        ),
        examBlock(s, scores),
      ),
    ),
  );
  return { node };
}

/** The exam part of a path card: locked, open, or passed; then the certificate or "next course". */
function examBlock(s, scores) {
  const exam = examFor(s.path.id);
  if (!exam) return s.finished ? h('a', { class: 'btn btn-primary btn-block', href: `#/certificate/path/${s.path.id}` }, '🎓 Get your certificate') : s.next ? h('a', { class: 'btn btn-block', href: `#/course/${s.next.id}` }, `Next: ${s.next.title}`) : null;
  const status = examStatus(exam, scores);
  if (!s.finished) {
    return [
      h('p', { class: 'muted small exam-note' }, `🏁 Path exam: ${exam.projects.length} real projects. It opens when every course above is finished.`),
      s.next ? h('a', { class: 'btn btn-block', href: `#/course/${s.next.id}` }, `Next: ${s.next.title}`) : null,
    ];
  }
  return [
    h('a', { class: 'card review-home', href: `#/exam/${s.path.id}` }, h('span', { class: 'review-emoji', 'aria-hidden': 'true' }, '🏁'), h('div', { class: 'grow' }, h('strong', null, status.passed ? 'Path exam passed' : 'Path exam: build 3 projects'), h('p', { class: 'muted small' }, status.passed ? `Average ${percent(status.average)}%` : status.projects.some((p) => p.tried) ? `Average so far ${percent(status.average)}%. You need ${percent(PASS_AVERAGE)}%.` : 'The last step before your certificate.')), h('span', { class: 'chevron', 'aria-hidden': 'true' }, '›')),
    status.passed ? h('a', { class: 'btn btn-primary btn-block', href: `#/certificate/path/${s.path.id}` }, '🎓 Get your certificate') : null,
  ];
}

/** The exam screen of one path: the projects, the best score of each, and what is needed to pass. */
export async function examView(pathId) {
  state.progress = await getProgress();
  const game = await getGame();
  const exam = examFor(pathId);
  const s = allPathStatus(courses, state.progress, game).find((x) => x.path.id === pathId);
  if (!exam || !s) return { node: h('div', { class: 'view' }, h('a', { class: 'back', href: '#/paths' }, '← Career paths'), h('p', null, 'Exam not found.')) };
  if (!s.finished) {
    return { node: h('div', { class: 'view' }, h('a', { class: 'back', href: '#/paths' }, '← Career paths'), h('h1', null, exam.title), katoSays('think', 'The projects open when every course in this path is finished. Then you will be ready for them.', { size: 56 }), s.next ? h('a', { class: 'btn btn-primary btn-block', href: `#/course/${s.next.id}` }, `Next: ${s.next.title}`) : null) };
  }
  const status = examStatus(exam, await getExamScores());
  const node = h(
    'div',
    { class: 'view exam' },
    h('a', { class: 'back', href: '#/paths' }, '← Career paths'),
    h('h1', null, exam.title),
    katoSays(status.passed ? 'cheer' : 'happy', exam.intro, { size: 56 }),
    h('div', { class: 'card exam-summary' }, h('div', { class: 'stat-value' }, `${percent(status.average)}%`), h('div', { class: 'muted small' }, `Average of your best scores. Pass mark ${percent(PASS_AVERAGE)}%, and at least ${percent(PASS_EACH)}% on each project.`), progressBar(status.average), h('p', { class: status.passed ? 'success-note' : 'muted' }, examAdvice(status))),
    status.projects.map(({ project, best, attempts, enough }) =>
      h('a', { class: 'card review-home', href: `#/project/${pathId}/${project.id}` }, h('span', { class: `status-dot ${best >= 1 ? 'done' : ''}`, 'aria-hidden': 'true' }, best >= 1 ? '✓' : ''), h('div', { class: 'grow' }, h('strong', null, project.title), h('p', { class: 'muted small' }, project.summary), progressBar(best), h('p', { class: 'muted small' }, attempts ? `Best ${percent(best)}%${enough ? '' : ' (below the minimum)'} · ${attempts} ${attempts === 1 ? 'try' : 'tries'}` : 'Not tried yet')), h('span', { class: 'chevron', 'aria-hidden': 'true' }, '›')),
    ),
    status.passed ? h('a', { class: 'btn btn-primary btn-block', href: `#/certificate/path/${pathId}` }, '🎓 Get your certificate') : null,
  );
  return { node };
}

export async function certificateView(kind, id) {
  state.progress = await getProgress();
  const game = await getGame();
  const scores = await getExamScores();
  const target = certificateTarget(kind, id, courses, state.progress, game, scores);
  const back = kind === 'path' ? '#/paths' : `#/course/${id}`;
  if (!target) return { node: h('div', { class: 'view' }, h('a', { class: 'back', href: '#/progress' }, '← Progress'), h('p', null, 'Certificate not found.')) };
  if (!target.finished) {
    if (target.examNeeded) return { node: h('div', { class: 'view' }, h('a', { class: 'back', href: back }, '← Back'), h('h1', null, 'Certificate'), katoSays('think', `You finished every course in ${target.title}. The last step is the path exam: pass it and your certificate is ready.`, { size: 56 }), h('a', { class: 'btn btn-primary btn-block', href: `#/exam/${id}` }, 'Go to the path exam')) };
    return { node: h('div', { class: 'view' }, h('a', { class: 'back', href: back }, '← Back'), h('h1', null, 'Certificate'), katoSays('think', `Finish every lesson and exercise in ${target.title} to earn this. You can do it!`, { size: 56 }), h('a', { class: 'btn btn-primary btn-block', href: back }, 'Keep going')) };
  }

  let profile = await getProfile();
  const key = `${kind}:${id}`;
  // The date is the first day the learner opened the finished certificate, and it stays the same afterwards.
  if (!profile.certs?.[key]) profile = await updateProfile({ certs: { ...(profile.certs || {}), [key]: Date.now() } });
  const when = new Date(profile.certs[key]);
  const color = kind === 'course' ? metaOf(courses.find((c) => c.id === id)).color : '#0b6b4f';

  const slot = h('div', { class: 'cert-slot' });
  const input = h('input', { class: 'text-input', type: 'text', maxlength: 40, value: profile.name || '', placeholder: 'Your name', 'aria-label': 'Your name for the certificate', autocomplete: 'name' });
  const status = h('p', { class: 'muted small', 'aria-live': 'polite' });
  let blob = null;

  async function draw() {
    const canvas = certificateCanvas({ name: input.value.trim(), title: target.title, kind, parts: target.parts, date: when, color, exam: Boolean(examFor(id)) });
    blob = await canvasBlob(canvas).catch(() => null);
    replace(slot, canvas.toDataURL ? h('img', { class: 'cert-img', alt: `Certificate for ${input.value.trim() || 'you'}: ${target.title}`, src: canvas.toDataURL('image/png') }) : null);
  }
  async function saveName() {
    await updateProfile({ name: input.value.trim() });
    await draw();
    status.textContent = 'Saved.';
  }
  async function download() {
    if (!blob) await draw();
    if (!blob) { status.textContent = 'Could not make the image on this phone. Take a screenshot instead.'; return; }
    const file = new File([blob], `saymacoder-${id}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'My SayMaCoder certificate' }); return; } catch { /* cancelled: fall back to a download */ }
    }
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: file.name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status.textContent = 'Saved to your downloads.';
  }

  const node = h(
    'div',
    { class: 'view certificate' },
    h('a', { class: 'back', href: back }, '← Back'),
    h('h1', null, kind === 'path' ? 'Your certificate' : 'Your stage certificate'),
    katoSays('cheer', kind === 'path' ? `You finished ${target.title}. I am so proud of you!` : `Stage complete: ${target.title}. Keep going to the end of your path to earn the full certificate you can save.`, { size: 56 }),
    h('label', { class: 'field' }, h('span', null, 'Name on the certificate'), input),
    h('div', { class: 'play-tools' }, h('button', { class: 'btn btn-small', type: 'button', onclick: saveName }, 'Update name')),
    slot,
    kind === 'path'
      ? h('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: download }, navigator.canShare ? 'Save or share' : 'Save as picture')
      : h('p', { class: 'tip' }, 'Stage certificates stay inside the app, in your achievements. Finish your whole career path and pass its exam to save the full certificate as a picture.'),
    status,
  );
  await draw();
  return { node };
}
