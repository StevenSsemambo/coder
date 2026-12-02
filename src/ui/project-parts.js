// Pieces shared by the path-exam project screens (code projects and the web project).
import { h } from './dom.js';
import { progressBar } from './components.js';
import { scoreOf, percent, PASS_AVERAGE } from '../lib/exams.js';

/** The card shown after "Check my project": the score, the best score, the exam average and where to go next. */
export function scoreCard({ graded, best, status, pathId }) {
  const score = scoreOf(graded);
  return h(
    'div',
    { class: `card ${graded.passed ? 'success' : 'score-card'}` },
    h('strong', null, graded.passed ? `Full marks: ${graded.passedCount} of ${graded.total} checkpoints!` : `${graded.passedCount} of ${graded.total} checkpoints passed (${percent(score)}%)`),
    progressBar(score),
    h('p', { class: 'muted small' }, `Your best for this project: ${percent(best)}%. Path exam average: ${percent(status.average)}% (you need ${percent(PASS_AVERAGE)}%).`),
    graded.passed ? null : h('p', { class: 'muted small' }, 'Open a failed checkpoint to see what was expected. Fix one thing at a time, then check again. Your best score is always kept.'),
    status.passed ? h('a', { class: 'btn btn-primary btn-block', href: `#/certificate/path/${pathId}` }, '🎓 You passed the exam: get your certificate') : h('a', { class: 'btn btn-block', href: `#/exam/${pathId}` }, 'Back to the exam'),
  );
}
