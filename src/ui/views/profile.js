// "Your profile": who the learner is, a short summary of their progress and the certificates they have earned.
// The full detail (badges, every course, recent attempts) stays in Progress; this page is the one-screen summary.
import { h } from '../dom.js';
import { courses, flatExercises } from '../../content/index.js';
import { getProgress } from '../../lib/storage.js';
import { state } from '../../state.js';
import { loadStats, BADGES } from '../../lib/game.js';
import { courseOf } from '../rewards.js';
import { kato } from '../mascot.js';
import { progressBar, toast } from '../components.js';
import { getProfile, updateProfile } from '../../lib/profile.js';
import { allPathStatus, certificateTarget, courseFinished } from '../../lib/paths.js';
import { getExamScores } from '../../lib/exams.js';

const link = (href, emoji, title, note) =>
  h('a', { class: 'card review-home', href }, h('span', { class: 'review-emoji', 'aria-hidden': 'true' }, emoji), h('div', { class: 'grow' }, h('strong', null, title), h('p', { class: 'muted small' }, note)), h('span', { class: 'chevron', 'aria-hidden': 'true' }, '›'));

export async function profileView() {
  state.progress = await getProgress();
  const [{ stats, game }, profile, scores] = await Promise.all([loadStats(courseOf), getProfile(), getExamScores()]);
  const totalAll = courses.reduce((n, c) => n + flatExercises(c).length, 0);
  const lv = stats.level;
  const earnedBadges = BADGES.filter((b) => game.badges && game.badges[b.id]).length;
  const stageCerts = courses.map((c) => certificateTarget('course', c.id, courses, state.progress, game)).filter((t) => t && t.finished);
  const pathStatus = allPathStatus(courses, state.progress, game);
  const pathCerts = pathStatus.map((s) => certificateTarget('path', s.path.id, courses, state.progress, game, scores)).filter((t) => t && t.finished);
  const coursesDone = courses.filter((c) => courseFinished(c, game, state.progress)).length;

  const input = h('input', { class: 'text-input', type: 'text', maxlength: 40, value: profile.name || '', placeholder: 'Your name', 'aria-label': 'Your name', autocomplete: 'name' });
  const saveName = async () => {
    await updateProfile({ name: input.value.trim() });
    toast('Name saved. It will appear on your certificates.');
  };
  const stat = (value, label) => h('div', { class: 'stat' }, h('div', { class: 'stat-value' }, String(value)), h('div', { class: 'muted small' }, label));

  const node = h(
    'div',
    { class: 'view' },
    h('a', { class: 'back', href: '#/settings' }, '← Settings'),
    h('h1', null, 'Your profile'),
    h(
      'div',
      { class: 'card level-card' },
      h('div', { class: 'kato-wrap', 'aria-hidden': 'true' }, kato(stats.passed ? 'cheer' : 'happy', 64)),
      h('div', { class: 'grow' }, h('h2', null, profile.name || 'Learner'), h('p', { class: 'muted small' }, `Level ${lv.level}: ${lv.title} · ${lv.xp} XP`), progressBar(lv.pct / 100)),
    ),
    h('label', { class: 'field' }, h('span', null, 'Your name (printed on certificates)'), input),
    h('button', { class: 'btn', type: 'button', onclick: saveName }, 'Save name'),
    h('h2', { class: 'section-title' }, 'Summary'),
    h('div', { class: 'stats stats-4' }, stat(stats.streak, 'day streak'), stat(`${stats.passed}/${totalAll}`, 'exercises'), stat(stats.lessonsDone, 'lessons'), stat(`${coursesDone}/${courses.length}`, 'courses')),
    h('p', { class: 'muted small' }, `${stats.stars} stars · ${earnedBadges} of ${BADGES.length} badges`),
    h('h2', { class: 'section-title' }, `Certificates · ${stageCerts.length + pathCerts.length}`),
    stageCerts.length || pathCerts.length
      ? h('div', { class: 'cert-list' }, [
          ...pathCerts.map((t) => link(`#/certificate/path/${t.id}`, '🎓', t.title, 'Career path certificate: you can save it')),
          ...stageCerts.map((t) => link(`#/certificate/course/${t.id}`, '🏅', t.title, 'Stage certificate: stays in the app')),
        ])
      : h('p', { class: 'muted' }, 'Finish a course to earn your first stage certificate.'),
    h('h2', { class: 'section-title' }, 'Career paths'),
    pathStatus.map((s) => link('#/paths', '🧭', s.path.title, s.finished ? 'Courses finished' : 'In progress')),
    link('#/progress', '📈', 'Full progress', 'Badges, every course and recent attempts'),
    h('p', { class: 'muted small' }, 'Your profile is saved on this phone only. Make a backup in Settings so you never lose it.'),
  );
  return { node };
}
