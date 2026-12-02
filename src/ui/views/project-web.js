// A path-exam project made of a web page: edit HTML / CSS / JavaScript, watch the page, then "Check my project".
// Marked by the same checks as the web exercises; the score is the share of checks passed and the best score is kept.
import { h, replace, richText, revealResult, dismissKeyboard, debounce } from '../dom.js';
import { examFor } from '../../content/path-exams.js';
import { gradeWeb } from '../../lib/webrun.js';
import { filesFrom } from '../../lib/webgrade.js';
import { getDraft, saveDraft, clearDraft } from '../../lib/storage.js';
import { recordProject, getExamScores, examStatus } from '../../lib/exams.js';
import { webResultsView, dock } from '../components.js';
import { createWorkspace } from '../web-workspace.js';
import { katoSays } from '../mascot.js';
import { scoreCard } from '../project-parts.js';

const HINT_LABELS = ['Nudge', 'Bigger hint', 'Worked example'];
const hintNodes = (text) => text.split(/```\n?/).map((part, i) => (i % 2 ? h('pre', { class: 'code' }, h('code', null, part.replace(/\n$/, ''))) : part.trim() ? h('p', null, richText(part.trim())) : null));
const promptBlocks = (text) => text.split('\n\n').map((para) => h('p', null, para.split('\n').map((line, i, all) => [richText(line), i < all.length - 1 ? h('br') : null])));

export async function webProjectView(pathId, project) {
  let busy = false;
  let hintsShown = 0;

  const saved = await getDraft(project.id);
  const startFiles = saved && typeof saved === 'object' ? filesFrom({ ...project.starter, ...saved }) : filesFrom(project.starter);
  // No "see the goal" button: the project is the exam, the learner builds it from the brief.
  const workspace = createWorkspace({ files: project.files, starter: startFiles, assets: project.assets, api: project.api, strict: project.strict, onChange: debounce((files) => saveDraft(project.id, files), 500) });

  const result = h('div', { class: 'result', 'aria-live': 'polite' });
  const hintsBox = h('div', { class: 'hints' });
  const checkBtn = h('button', { class: 'btn btn-primary', type: 'button', onclick: doCheck }, 'Check my project');
  const hintBtn = h('button', { class: 'btn', type: 'button', onclick: showHint }, `Hint (0/${project.hints.length})`);
  const resetBtn = h('button', { class: 'btn btn-ghost', type: 'button', onclick: reset }, 'Reset');

  async function doCheck() {
    if (busy) return;
    dismissKeyboard();
    busy = true;
    checkBtn.disabled = true;
    replace(result, h('p', { class: 'muted' }, 'Checking your page…'));
    const files = workspace.getFiles();
    const graded = await gradeWeb(project, files);
    replace(result, webResultsView(graded));
    revealResult(result);
    const { entry } = await recordProject({ projectId: project.id, graded, code: JSON.stringify(files) });
    const status = examStatus(examFor(pathId), await getExamScores());
    result.append(scoreCard({ graded, best: entry.best, status, pathId }));
    busy = false;
    checkBtn.disabled = false;
  }

  function showHint() {
    if (hintsShown >= project.hints.length) return;
    hintsShown += 1;
    hintsBox.append(h('div', { class: 'hint' }, h('div', { class: 'label' }, `Hint ${hintsShown} of ${project.hints.length}: ${HINT_LABELS[hintsShown - 1]}`), hintNodes(project.hints[hintsShown - 1])));
    hintBtn.textContent = `Hint (${hintsShown}/${project.hints.length})`;
    hintBtn.disabled = hintsShown >= project.hints.length;
  }

  async function reset() {
    if (!confirm('Reset your code to the starting version?')) return;
    workspace.setFiles(project.starter);
    await clearDraft(project.id);
    replace(result);
  }

  const node = h(
    'div',
    { class: 'view exercise web-exercise project' },
    h('a', { class: 'back', href: `#/exam/${pathId}` }, '← Path exam'),
    h('h1', null, project.title),
    katoSays('think', 'This is a real project. Build it a piece at a time and press Check often. You can try as many times as you like.', { size: 48 }),
    h('div', { class: 'card prompt' }, promptBlocks(project.prompt)),
    workspace.node,
    dock(workspace.symbols, h('div', { class: 'actions' }, checkBtn)),
    h('div', { class: 'actions actions-secondary' }, hintBtn, resetBtn),
    result,
    hintsBox,
  );
  return { node, cleanup: () => workspace.destroy() };
}
