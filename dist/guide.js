'use strict';

function renderStudyGuide(chapterId) {
  const index = STUDY_CHAPTERS.findIndex(chapter => chapter.id === chapterId);
  if (index >= 0) {
    renderStudyChapter(STUDY_CHAPTERS[index], index);
    return;
  }

  view.innerHTML = `
    <header class="page-head guide-page-head">
      <p class="eyebrow">WS 2025/26 · RP2040</p>
      <h1>Study Guide</h1>
      <p>Prepare for the theory exam with component explanations, worked examples, and self-checks across all 14 lectures.</p>
    </header>
    <div class="guide-index">
      <section class="panel guide-topics" aria-labelledby="topics-heading">
        <h2 id="topics-heading">Course topics</h2>
        <label class="guide-search" for="chapter-search">Find a topic</label>
        <input id="chapter-search" type="search" placeholder="e.g. interrupts, GPIO, UART" autocomplete="off">
        <p id="guide-search-result" class="guide-search-result" role="status"></p>
        <div id="guide-topic-list"></div>
      </section>
      <div class="guide-side">
        <section class="panel guide-strategy" aria-labelledby="guide-strategy-heading">
          <h2 id="guide-strategy-heading">How to answer theory questions</h2>
          <ol>
            <li><strong>Name the block and its job.</strong> Identify the hardware, the input, the output, and who controls it.</li>
            <li><strong>Draw the path.</strong> Label signals, data direction, thresholds, or sampling edges. Include units and time axes.</li>
            <li><strong>Show the calculation.</strong> Write the formula and your assumptions before substituting values.</li>
            <li><strong>Explain the trade-off.</strong> Give a use case and one real limitation. For concurrency, explain what can run at the same time.</li>
          </ol>
          <p>Based on the uploaded course slides and the five supplied pages of the July 2025 written exam (pp. 2–6).</p>
        </section>
        <section class="panel guide-scenarios" aria-labelledby="guide-scenarios-heading">
          <h2 id="guide-scenarios-heading">Connect the topics</h2>
          <div id="guide-drills"></div>
        </section>
      </div>
    </div>`;

  const topics = view.querySelector('#guide-topic-list');
  const status = view.querySelector('#guide-search-result');
  const search = view.querySelector('#chapter-search');
  const normalize = text => text.normalize('NFKD').toLowerCase();
  const chapterText = new Map(STUDY_CHAPTERS.map(chapter => {
    const template = document.createElement('template');
    template.innerHTML = chapter.body;
    return [chapter.id, normalize([chapter.title, chapter.description, chapter.group, template.content.textContent].join(' '))];
  }));

  const groups = new Map();
  for (const chapter of STUDY_CHAPTERS) {
    if (!groups.has(chapter.group)) groups.set(chapter.group, []);
    const link = element('a', '', 'guide-topic');
    link.href = '#guide/' + chapter.id;
    link.append(element('strong', chapter.title), element('span', chapter.description));
    groups.get(chapter.group).push({ chapter, link });
  }

  const sections = [...groups].map(([label, entries]) => {
    const section = element('section', '', 'guide-topic-group');
    section.append(element('h3', label), ...entries.map(entry => entry.link));
    topics.append(section);
    return { section, entries };
  });

  function filterTopics() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const { section, entries } of sections) {
      let hasMatch = false;
      for (const { chapter, link } of entries) {
        const match = terms.every(term => chapterText.get(chapter.id).includes(term));
        link.hidden = !match;
        hasMatch ||= match;
        count += Number(match);
      }
      section.hidden = !hasMatch;
    }
    status.textContent = !terms.length ? '' : count
      ? `${count} ${count === 1 ? 'topic' : 'topics'} found`
      : 'No topics match. Try a component name or a shorter search.';
  }
  search.addEventListener('input', filterTopics);
  view.querySelector('#guide-drills').append(...[
    ['A sensor stream drops readings when you print each sample. How would you redesign it?',
      'Pace ADC conversions, let DREQ drive DMA from the ADC FIFO into RAM, and alternate two buffers. Signal block completion with an IRQ. Process and print outside the ISR, and compare processing time against the block-fill deadline.'],
    ['A board has two temperature sensors with identical address straps and a fast display. Which interfaces fit?',
      'Use I²C for the sensors, while resolving duplicate addresses with two controllers or an I²C mux. Use SPI for the display if it supports SPI and throughput matters. Put each shared SPI device on its own chip-select line.'],
    ['A PWM motor output must stay stable while a software task waits for UART data. What should run where?',
      'Let a hardware PWM slice generate edges. Buffer UART input in its RX FIFO and notify a task via IRQ or DMA. A blocked RTOS task consumes no CPU until it is ready, and PWM continues independently.'],
    ['A pushbutton produces several IRQs per press, and the system sometimes hangs on all of them. What changes would you make?',
      'Set a defined idle level with the appropriate pull. Debounce edges with a short timer or state machine. Acknowledge the source in a short ISR and hand longer work to the main loop or an RTOS task.']
  ].map(guideCheck));
}

function guideCheck([question, answer]) {
  const disclosure = element('details', '', 'guide-check');
  disclosure.append(element('summary', question), element('p', answer));
  return disclosure;
}

function guideLink(text, href) {
  const link = element('a', text, 'action');
  link.href = href;
  return link;
}

function renderStudyChapter(chapter, index) {
  const header = element('header', '', 'page-head guide-page-head');
  header.append(
    guideLink('All topics', '#guide'),
    element('p', chapter.group, 'eyebrow'),
    element('h1', chapter.title),
    element('p', chapter.description)
  );
  const article = element('article', '', 'panel guide-article');
  article.innerHTML = chapter.body;

  const checks = element('section', '', 'panel guide-self-check');
  checks.setAttribute('aria-labelledby', 'self-check-heading');
  const heading = element('h2', 'Test your understanding');
  heading.id = 'self-check-heading';
  checks.append(heading, element('p', 'Answer in your own words, then open the explanation.'),
    ...chapter.checks.map(guideCheck));
  const sources = element('p', 'Course references · ' + chapter.source, 'guide-source');
  const navigation = element('nav', '', 'guide-navigation');
  navigation.setAttribute('aria-label', 'Study Guide topics');
  const previous = STUDY_CHAPTERS[index - 1];
  const next = STUDY_CHAPTERS[index + 1];
  if (previous) navigation.append(guideLink('Previous · ' + previous.title, '#guide/' + previous.id));
  if (next) navigation.append(guideLink('Next · ' + next.title, '#guide/' + next.id));
  else navigation.append(guideLink('Back to all topics', '#guide'));

  const chapterPage = element('div', '', 'guide-chapter');
  chapterPage.append(header, article, checks, sources, navigation);
  view.replaceChildren(chapterPage);
}
