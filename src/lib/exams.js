// Path exams: a few real projects at the end of a career path. The app marks them offline with hidden tests, and the
// final certificate is only given to a learner who reaches the pass mark. Pure rules (scoring, pass mark) plus the
// small storage that remembers each learner's best score per project.
import { kvGet, kvSet } from './storage.js';

/** The average of all the projects must reach this, ... */
export const PASS_AVERAGE = 0.7;
/** ... and no single project may be below this, so one empty project cannot hide behind good ones. */
export const PASS_EACH = 0.5;

/** The share of checkpoints a graded attempt passed (0 to 1). Partial credit: 3 of 5 checkpoints is 0.6. */
export const scoreOf = (graded) => (graded && graded.total > 0 ? graded.passedCount / graded.total : 0);

export const percent = (fraction) => Math.round((fraction || 0) * 100);

/**
 * Where a learner stands in one exam.
 * @param exam    { projects: [{ id, title, ... }] }
 * @param scores  { [projectId]: { best, attempts } } as saved by recordProject
 */
export function examStatus(exam, scores = {}) {
  const projects = exam.projects.map((project) => {
    const s = scores[project.id] || {};
    const best = s.best || 0;
    return { project, best, attempts: s.attempts || 0, tried: (s.attempts || 0) > 0, enough: best >= PASS_EACH - 1e-9 };
  });
  const average = projects.length ? projects.reduce((n, p) => n + p.best, 0) / projects.length : 0;
  const allEnough = projects.every((p) => p.enough);
  const passed = projects.length > 0 && average >= PASS_AVERAGE - 1e-9 && allEnough;
  // What to work on next: the weakest project that is not yet a full score.
  const weakest = projects.filter((p) => p.best < 1).sort((a, b) => a.best - b.best)[0]?.project || null;
  return { projects, average, passed, allEnough, weakest, needed: PASS_AVERAGE };
}

/** A short sentence for the learner: what stands between them and the certificate. */
export function examAdvice(status) {
  if (status.passed) return 'You passed the path exam. Your certificate is ready.';
  if (!status.projects.some((p) => p.tried)) return 'Start with any project. You can try each one as many times as you like; your best score counts.';
  const low = status.projects.filter((p) => !p.enough);
  if (low.length) return `Every project needs at least ${percent(PASS_EACH)}%. Work on: ${low.map((p) => p.project.title).join(', ')}.`;
  return `Your average is ${percent(status.average)}%. You need ${percent(PASS_AVERAGE)}%. Improve ${status.weakest ? status.weakest.title : 'a project'} to get there.`;
}

/**
 * A project with several questions in one file (the SQL projects) marks each question on its own: the learner writes the
 * answer to question 3 under a line that starts with `-- Q3`, and the checkpoint for Q3 runs only that part.
 * Returns the part of `code` that belongs to `name` (for example 'Q3'): from its marker line to the next marker line.
 * A missing marker gives an empty string, so the checkpoint fails.
 */
export function sectionOf(code, name) {
  const lines = String(code ?? '').split('\n');
  const marker = (line) => /^\s*--\s*Q(\d+)\b/i.exec(line);
  const want = String(name).replace(/^Q/i, '');
  const start = lines.findIndex((l) => marker(l)?.[1] === want);
  if (start < 0) return '';
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) if (marker(lines[i])) { end = i; break; }
  return lines.slice(start, end).join('\n');
}

/** The code a checkpoint runs: the whole program, or the one question's part when the checkpoint names a section. */
export const codeFor = (code, test) => (test && test.section ? sectionOf(code, test.section) : code);

/** Saved scores: { [projectId]: { best, attempts, lastAt, bestAt, bestCode } }. */
export const getExamScores = () => kvGet('exams', {});

/** Record one graded attempt. The best score and the code that earned it are kept; a worse attempt never lowers them. */
export async function recordProject({ projectId, graded, code = '', now = Date.now() }) {
  const scores = await getExamScores();
  const entry = scores[projectId] || { best: 0, attempts: 0 };
  const score = scoreOf(graded);
  entry.attempts += 1;
  entry.lastAt = now;
  if (score > entry.best || (score === entry.best && !entry.bestCode && code)) {
    entry.best = score;
    entry.bestAt = now;
    entry.bestCode = String(code).slice(0, 20000);
  }
  scores[projectId] = entry;
  await kvSet('exams', scores);
  return { entry, score };
}
