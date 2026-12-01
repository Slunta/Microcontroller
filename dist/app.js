'use strict';

const bank = new Map(QUESTIONS.map(question => [question.id, question]));
const total = bank.size;
const storageKey = 'microcontroller-lab:v1';
const view = document.querySelector('#view');
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const gradingScale = 'Grade 1 above 87.5% · 2 above 75% · 3 above 62.5% · 4 above 50% · 5 at 50% or below';
const routes = new Set(['home', 'guide', 'practice', 'exam']);
const formatPercent = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });

function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return { practice: saved?.practice ?? null, exam: saved?.exam ?? null };
  } catch {
    return { practice: null, exam: null };
  }
}

const state = readState();

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // The current attempt stays usable when storage is disabled.
  }
}

function shuffled(values, previous = []) {
  let order;
  do {
    order = [...values];
    for (let index = order.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [order[index], order[other]] = [order[other], order[index]];
    }
  } while (order.length > 1 && order.every((value, index) => value === previous[index]));
  return order;
}

function newAttempt(previous) {
  return {
    order: shuffled([...bank.keys()], previous?.order),
    choices: Object.fromEntries(QUESTIONS.map(question => [
      question.id,
      shuffled(question.options.map((_, index) => index), previous?.choices[question.id])
    ])),
    answers: {},
    draft: [],
    position: 0
  };
}

function restart(mode) {
  state[mode] = newAttempt(state[mode]);
  save();
  render(true);
}

function isCorrect(question, selected) {
  return selected.length === question.key.length && question.key.every(index => selected.includes(index));
}

function grade(points, count) {
  if (8 * points > 7 * count) return 1;
  if (8 * points > 6 * count) return 2;
  if (8 * points > 5 * count) return 3;
  if (8 * points > 4 * count) return 4;
  return 5;
}

function element(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function bind(id, handler) {
  view.querySelector('#' + id).addEventListener('click', handler);
}

function examLabel() {
  if (state.exam?.position === total) return 'View results';
  if (state.exam && (state.exam.position > 0 || state.exam.draft.length)) return 'Resume exam';
  return 'Start exam';
}

function renderHome() {
  view.innerHTML = `
    <section class="hero">
      <div class="hero-content">
        <p class="eyebrow">RP2040 · WS 2025/26</p>
        <h1>Microcontroller Practice Lab</h1>
        <p>Review the course question bank at your own pace or take a graded exam.</p>
        <div class="actions">
          <a class="action primary" href="#exam">${icon('clipboard')} ${examLabel()}</a>
          <a class="action secondary" href="#guide">Read study guide</a>
        </div>
      </div>
    </section>
    <section class="home-section" aria-labelledby="study-heading">
      <h2 id="study-heading">Study modes</h2>
      <div class="mode-grid">
        <article class="mode-card">
          <span class="tile-icon guide">${icon('guide')}</span>
          <h3>Study Guide</h3>
          <p>Review all 14 lectures with diagrams, worked examples, and theory self-checks.</p>
          <a class="action" href="#guide">Read study guide</a>
        </article>
        <article class="mode-card">
          <span class="tile-icon">${icon('book')}</span>
          <h3>Practice</h3>
          <p>Browse all ${total} questions. Check each answer as you go or grade the full set.</p>
          <a class="action" href="#practice">Open practice</a>
        </article>
        <article class="mode-card">
          <span class="tile-icon exam">${icon('clipboard')}</span>
          <h3>Exam Mode</h3>
          <p>Submit one question at a time. See your grade and review right and wrong answers at the end.</p>
          <a class="action" href="#exam">${examLabel()}</a>
        </article>
      </div>
    </section>
    <section class="home-section" aria-labelledby="topic-heading">
      <h2 id="topic-heading">Topics covered</h2>
      <ul class="topic-list"></ul>
    </section>`;
  if (!navigator.userAgent.includes('MicrocontrollerPracticeLab')) {
    view.insertAdjacentHTML('beforeend', `
      <section class="home-section android-download">
        <h2>Study offline on Android</h2>
        <a class="action" href="downloads/microcontroller-practice-lab.apk" download>Download Android APK</a>
      </section>`);
  }
  const topics = [...new Set(QUESTIONS.map(question => question.topic))];
  view.querySelector('.topic-list').append(...topics.map(topic => element('li', topic)));
}

function questionCard(question, order, selected, position, onChange, exam = false) {
  const card = element('section', '', 'panel question-card');
  card.append(element('p', exam ? question.topic : `Question ${position + 1} · ${question.topic}`, 'question-meta'));
  const fieldset = element('fieldset');
  fieldset.append(
    element('legend', question.prompt),
    element('p', 'Select every correct choice.', 'helper')
  );
  const rows = element('div', '', 'choices');
  const controls = order.map(index => {
    const label = element('label', '', 'choice');
    const input = element('input');
    input.type = 'checkbox';
    input.autocomplete = 'off';
    input.checked = selected.includes(index);
    const copy = element('span', question.options[index]);
    const mark = element('span', '', 'mark');
    copy.append(mark);
    label.append(input, copy);
    rows.append(label);
    return { index, label, input, mark };
  });
  rows.addEventListener('change', () => {
    onChange(controls.filter(control => control.input.checked).map(control => control.index));
  });
  fieldset.append(rows);
  card.append(fieldset);
  const actions = element('div', '', 'question-actions');
  card.append(actions);
  return { card, actions, controls };
}

function renderExam(attempt) {
  const position = attempt.position;
  if (position === total) {
    renderResults(attempt);
    return;
  }
  view.innerHTML = `
    <div class="exam-shell">
      <header class="page-head flex">
        <div><h1>Exam Mode</h1><p>Answers are locked on submission. Results appear after the final question.</p></div>
        <button class="action" type="button" id="restart-exam">${icon('shuffle')} Restart</button>
      </header>
      <div class="exam-progress">
        <div class="progress-label"><span>Question ${position + 1} of ${total}</span><span>${position} submitted</span></div>
        <progress aria-label="Questions submitted" value="${position}" max="${total}"></progress>
      </div>
      <form id="exam-question"></form>
    </div>`;
  const id = attempt.order[position];
  const { card, actions } = questionCard(bank.get(id), attempt.choices[id], attempt.draft, position, selection => {
    attempt.draft = selection;
    submit.disabled = selection.length === 0;
    save();
  }, true);
  const submit = element('button', position + 1 === total ? 'Submit and see results' : 'Submit answer', 'action primary');
  submit.type = 'submit';
  submit.disabled = attempt.draft.length === 0;
  actions.append(submit);
  const form = view.querySelector('#exam-question');
  form.append(card);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!attempt.draft.length || attempt.position !== position) return;
    attempt.answers[id] = attempt.draft;
    attempt.draft = [];
    attempt.position++;
    save();
    render(true, 'legend');
  });
  bind('restart-exam', () => restart('exam'));
}

function scoreMarkup(points) {
  const percent = formatPercent.format(100 * points / total);
  return `
    <div class="score-stats">
      <div class="score-stat"><strong>${grade(points, total)}</strong><span>Grade</span></div>
      <div class="score-stat"><strong>${percent}%</strong><span>Score</span></div>
      <div class="score-stat"><strong>${points}/${total}</strong><span>Correct</span></div>
    </div>
    <p class="muted">${gradingScale}</p>`;
}

function resultItem(attempt, id, showCorrect) {
  const question = bank.get(id);
  const selected = attempt.answers[id];
  const detail = element('details', '', 'result-item');
  const summary = element('summary', `${attempt.order.indexOf(id) + 1}. ${question.prompt}`);
  summary.insertAdjacentHTML('beforeend', icon('chevron'));
  const body = element('div', '', 'result-body');

  function addAnswers(label, indices) {
    const list = element('ul');
    const ordered = attempt.choices[id].filter(index => indices.includes(index));
    list.append(...ordered.map(index => element('li', question.options[index])));
    body.append(element('p', label), list);
  }

  addAnswers('Your submission', selected);
  if (showCorrect) addAnswers('Correct choices', question.key);
  if (question.note) body.append(element('p', question.note, 'note'));
  detail.append(summary, body);
  return detail;
}

function renderResults(attempt) {
  const right = attempt.order.filter(id => isCorrect(bank.get(id), attempt.answers[id]));
  const rightIds = new Set(right);
  const wrong = attempt.order.filter(id => !rightIds.has(id));
  view.innerHTML = `
    <header class="page-head flex">
      <div><p class="eyebrow">Exam complete</p><h1>Exam results</h1><p>Open any question to review your submission.</p></div>
      <button class="action primary" type="button" id="restart-results">${icon('shuffle')} Start new exam</button>
    </header>
    <section class="panel score" aria-label="Final score">${scoreMarkup(right.length)}</section>
    <div class="results-grid">
      <section class="result-group wrong" id="wrong-group"><h2>${icon('close')} Incorrect (${wrong.length})</h2></section>
      <section class="result-group right" id="right-group"><h2>${icon('check')} Correct (${right.length})</h2></section>
    </div>`;
  view.querySelector('#wrong-group').append(...(wrong.length
    ? wrong.map(id => resultItem(attempt, id, true))
    : [element('p', 'Every question was correct.', 'empty')]));
  view.querySelector('#right-group').append(...(right.length
    ? right.map(id => resultItem(attempt, id, false))
    : [element('p', 'No questions were correct in this attempt.', 'empty')]));
  bind('restart-results', () => restart('exam'));
}

function practiceFeedback(question, controls, status, note, reveal) {
  const chosen = controls.filter(control => control.input.checked).map(control => control.index);
  for (const { index, input, label, mark } of controls) {
    const correct = question.key.includes(index);
    label.classList.toggle('good', reveal && correct);
    label.classList.toggle('bad', reveal && input.checked && !correct);
    mark.textContent = !reveal ? '' : correct
      ? (input.checked ? 'Correct choice' : 'Correct choice · missed')
      : (input.checked ? 'Incorrect choice' : '');
  }
  const exact = isCorrect(question, chosen);
  status.textContent = !reveal ? '' : exact ? 'Correct' : chosen.length ? 'Incorrect' : 'Unanswered';
  note.hidden = !reveal || !question.note;
  return exact;
}

function renderPractice(attempt) {
  view.innerHTML = `
    <header class="page-head">
      <h1>Practice</h1>
      <p>Check any question as you go. Each question earns one point for an exact match.</p>
    </header>
    <div class="panel toolbar">
      <strong id="practice-progress"></strong>
      <div class="actions">
        <button type="button" class="action" id="restart-practice">${icon('shuffle')} Restart</button>
        <button type="button" class="action primary" id="check-top">Check all</button>
      </div>
    </div>
    <section class="panel score practice-score" id="practice-score" aria-label="Practice score" tabindex="-1" hidden></section>
    <div id="practice-questions"></div>
    <button type="button" class="action primary" id="check-bottom">Check all questions</button>`;
  const progress = view.querySelector('#practice-progress');
  const score = view.querySelector('#practice-score');
  const list = view.querySelector('#practice-questions');
  function updateProgress() {
    const count = Object.values(attempt.answers).filter(selection => selection.length).length;
    progress.textContent = `${count} / ${total} answered`;
  }
  const checks = attempt.order.map((id, position) => {
    const question = bank.get(id);
    const { card, controls, actions } = questionCard(question, attempt.choices[id], attempt.answers[id] ?? [], position, selection => {
      attempt.answers[id] = selection;
      score.hidden = true;
      practiceFeedback(question, controls, status, note, false);
      updateProgress();
      save();
    });
    const check = element('button', 'Check question', 'action');
    check.type = 'button';
    check.setAttribute('aria-label', `Check question ${position + 1}`);
    const status = element('span', '', 'feedback');
    status.setAttribute('role', 'status');
    const note = element('p', question.note ?? '', 'note');
    note.hidden = true;
    const reveal = () => practiceFeedback(question, controls, status, note, true);
    check.addEventListener('click', reveal);
    actions.append(check, status);
    card.append(note);
    list.append(card);
    return reveal;
  });
  const checkAll = () => {
    const points = checks.map(check => check()).filter(Boolean).length;
    score.innerHTML = scoreMarkup(points);
    score.hidden = false;
    score.focus({ preventScroll: true });
    score.scrollIntoView({ block: 'start' });
  };
  updateProgress();
  bind('restart-practice', () => restart('practice'));
  bind('check-top', checkAll);
  bind('check-bottom', checkAll);
}

function render(moveFocus = false, focusSelector = 'h1') {
  const [section, chapterId] = location.hash.slice(1).split('/');
  const route = routes.has(section) ? section : 'home';
  for (const link of document.querySelectorAll('[data-route]')) {
    if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const titles = { home: '', guide: 'Study Guide · ', practice: 'Practice · ', exam: 'Exam Mode · ' };
  document.title = titles[route] + 'Microcontroller Practice Lab';
  if (route === 'home') {
    renderHome();
  } else if (route === 'guide') {
    renderStudyGuide(chapterId);
  } else {
    if (!state[route]) {
      state[route] = newAttempt();
      save();
    }
    if (route === 'exam') renderExam(state.exam);
    else renderPractice(state.practice);
  }

  if (moveFocus) {
    window.scrollTo(0, 0);
    const heading = view.querySelector(focusSelector) ?? view.querySelector('h1');
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('#main').focus();
});
window.addEventListener('hashchange', () => render(true));
render();
