// One path-exam project: the brief, an editor, Run, and "Check my project". Marked offline by the checkpoints (tests) of the
// project; the score is the share of checkpoints passed and the best score is kept (see src/lib/exams.js).
// Unlike a lesson exercise there is no "show a solution": the project is the exam.
import { h, replace, richText, debounce, revealResult, dismissKeyboard } from '../dom.js';
import { getProject, examFor } from '../../content/path-exams.js';
import { createEditor } from '../../lib/editor.js';
import { runCode, warmUp, onRunnerStatus } from '../../lib/runners.js';
import { gradeExercise } from '../../lib/grader.js';
import { getDraft, saveDraft, clearDraft } from '../../lib/storage.js';
import { recordProject, getExamScores, examStatus, codeFor } from '../../lib/exams.js';
import { scoreCard } from '../project-parts.js';
import { webProjectView } from './project-web.js';
import { katoSays } from '../mascot.js';
import { feel } from '../feedback.js';
import { symbolBar, stdinField, outputView, testResultsView, dock } from '../components.js';

const HINT_LABELS = ['Nudge', 'Bigger hint', 'Worked example'];
const LANGUAGE_NAME = { cx: 'C', cppfull: 'C++', python: 'Python', java: 'Java', php: 'PHP', sql: 'SQLite' };

const promptBlocks = (text) => text.split('\n\n').map((para) => h('p', null, para.split('\n').map((line, i, all) => [richText(line), i < all.length - 1 ? h('br') : null])));

export function projectView(pathId, projectId) {
  const project = getProject(pathId, projectId);
  if (!project) return { node: h('div', { class: 'view' }, h('a', { class: 'back', href: '#/paths' }, '← Career paths'), h('p', null, 'Project not found.')) };

  if (project.language === 'web') return webProjectView(pathId, project);
  warmUp(project.language);
  let busy = false;
  let hintsShown = 0;

  const mount = h('div', { class: 'editor-mount' });
  const editor = createEditor(mount, { language: project.language, doc: project.starter, onChange: debounce((code) => saveDraft(project.id, code), 400) });
  getDraft(project.id).then((draft) => {
    if (draft != null && draft !== project.starter) editor.setValue(draft);
  });

  const stdin = stdinField(project.sampleInput || '', project.language);
  const result = h('div', { class: 'result', 'aria-live': 'polite' });
  const hintsBox = h('div', { class: 'hints' });
  const runtimeNote = h('p', { class: 'muted small runtime' });

  const runBtn = h('button', { class: 'btn', type: 'button', onclick: doRun }, 'Run');
  const checkBtn = h('button', { class: 'btn btn-primary', type: 'button', onclick: doCheck }, 'Check my project');
  const hintBtn = h('button', { class: 'btn', type: 'button', onclick: showHint }, `Hint (0/${project.hints.length})`);
  const resetBtn = h('button', { class: 'btn btn-ghost', type: 'button', onclick: reset }, 'Reset');

  const stop = onRunnerStatus(({ language, state: s, detail }) => {
    if (language !== project.language) return;
    const name = LANGUAGE_NAME[language];
    const text = { loading: `Starting ${name}… the first time can take a few seconds.`, ready: `${name} is ready.`, running: detail === 'building' ? 'Building your program… the first run can take a few seconds.' : 'Running…', failed: `${name} could not start.`, idle: '' }[s];
    runtimeNote.textContent = text ?? '';
  });

  function setBusy(value) {
    busy = value;
    runBtn.disabled = value;
    checkBtn.disabled = value;
  }

  async function doRun() {
    if (busy) return;
    dismissKeyboard();
    setBusy(true);
    replace(result, h('p', { class: 'muted' }, 'Running…'));
    const res = await runCode(project.language, editor.getValue(), stdin.value);
    replace(result, outputView(res, project.language));
    revealResult(result);
    setBusy(false);
  }

  async function doCheck() {
    if (busy) return;
    dismissKeyboard();
    setBusy(true);
    replace(result, h('p', { class: 'muted' }, 'Checking your project against every checkpoint… this can take a little while.'));
    const code = editor.getValue();
    const graded = await gradeExercise(project, (input, test) => runCode(project.language, codeFor(code, test), input));
    replace(result, testResultsView(graded, project.language));
    revealResult(result);
    if (!graded.initFailed) {
      const { entry } = await recordProject({ projectId: project.id, graded, code });
      const status = examStatus(examFor(pathId), await getExamScores());
      result.append(scoreCard({ graded, best: entry.best, status, pathId }));
      if (!graded.passed) feel('wrong');
    }
    setBusy(false);
  }

  function showHint() {
    if (hintsShown >= project.hints.length) return;
    hintsShown += 1;
    hintsBox.append(h('div', { class: 'hint' }, h('div', { class: 'label' }, `Hint ${hintsShown} of ${project.hints.length}: ${HINT_LABELS[hintsShown - 1]}`), h('p', null, richText(project.hints[hintsShown - 1]))));
    hintBtn.textContent = `Hint (${hintsShown}/${project.hints.length})`;
    hintBtn.disabled = hintsShown >= project.hints.length;
    feel('tap');
  }

  async function reset() {
    if (!confirm('Reset your code to the starting version?')) return;
    editor.setValue(project.starter);
    await clearDraft(project.id);
    replace(result);
  }

  const node = h(
    'div',
    { class: 'view exercise project' },
    h('a', { class: 'back', href: `#/exam/${pathId}` }, '← Path exam'),
    h('h1', null, project.title),
    katoSays('think', 'This is a real project. Build it a piece at a time and press Check often. You can try as many times as you like.', { size: 48 }),
    h('div', { class: 'card prompt' }, promptBlocks(project.prompt), project.language === 'sql' ? null : [h('div', { class: 'label' }, 'Example input'), h('pre', null, project.sampleInput)]),
    mount,
    stdin.node,
    dock(symbolBar(editor, project.language), h('div', { class: 'actions' }, runBtn, checkBtn)),
    h('div', { class: 'actions actions-secondary' }, hintBtn, resetBtn),
    runtimeNote,
    result,
    hintsBox,
  );

  return {
    node,
    cleanup() {
      stop();
      editor.destroy();
    },
  };
}
