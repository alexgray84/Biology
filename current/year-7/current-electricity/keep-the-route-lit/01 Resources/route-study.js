/* Public practice pages. Responses remain on the pupil's own paper. */
(() => {
  const tasks = window.RouteStudy;
  const options = window.RouteStudyOptions ?? {};
  const byId = new Map(tasks.map((task, i) => [task.id, i]));
  const el = id => document.getElementById(id);
  const screen = el('screen');
  const drawer = el('student-drawer');
  const main = el('lesson-main');
  const previous = el('previous-screen');
  const next = el('next-screen');
  const saved = id => byId.get(id);
  const readAnchor = () => saved(location.hash.slice(1));
  const esc = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
  const button = (id, label, attrs = '') => `<button class="route-control" type="button" id="${id}" ${attrs}>${esc(label)}</button>`;
  const link = ([label, href]) => `<a class="route-control route-link" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
  const worksheetLinks = options.worksheetLinks ?? [
    ['Blank route map', 'route-map.html'],
    ['Lamp graph task', 'graph-task.html'],
    ['Team test sheet', 'team-test-sheet.html'],
    ['Peer review sheet', 'peer-critique.html'],
    ['Print all worksheets', 'pupil-print-pack.pdf'],
  ];

  const attempts = new Set();
  let index = readAnchor() ?? 0;
  let part = 0;
  let panel = '';
  let example = 0;
  let large = false;
  const current = () => tasks[index];
  const slides = () => current().slides ?? [];
  const atLastPart = () => part >= slides().length - 1;

  function showDrawer(task) {
    drawer.hidden = !panel;
    main.classList.toggle('has-drawer', Boolean(panel));
    if (!panel) {
      drawer.innerHTML = '';
      return;
    }
    const support = panel === 'resources';
    const feedback = task.feedback?.[example];
    const heading = support ? 'Worksheets and help' : 'Check your practice';
    const pages = feedback && task.feedback.length > 1 ?
      `<nav class="study-example-controls" aria-label="Example pages">
        ${button('study-example-previous', 'Previous part', example === 0 ? 'disabled' : '')}
        <span>Part ${example + 1} of ${task.feedback.length}</span>
        ${button('study-example-next', 'Next part', example === task.feedback.length - 1 ? 'disabled' : '')}
      </nav>` : '';
    const content = support ?
      `<div id="study-resources-panel" class="study-resource-list">
        ${worksheetLinks.map(link).join('')}
        ${(options.quickLinks ?? [['Graph example', '#read-example'], ['Circuit example', '#circuit-guide']])
          .map(([label, href]) => `<a class="route-control" href="${esc(href)}">${esc(label)}</a>`).join('')}
      </div>` :
      `<article id="study-example-panel">
        <p id="study-example-model">${esc(feedback.model)}</p>
        <h3>Success criteria</h3>
        <ul id="study-example-criteria">${feedback.criteria.map(criterion => `<li>${esc(criterion)}</li>`).join('')}</ul>
        ${pages}
      </article>`;
    drawer.innerHTML = `<header class="drawer-head"><h2 id="study-drawer-title" tabindex="-1">${heading}</h2>
      ${button('close-study-panel', 'Close')}</header><div class="study-drawer-body">${content}</div>`;
  }

  function render(focusHeading = false) {
    const task = current();
    const slide = panel === 'example' ? null : slides()[part];
    const title = slide?.title ?? task.title;
    const links = !panel && (!slide || slide.resource) ? task.resources.map(link).join('') : '';
    const canCheck = !panel && atLastPart() && task.feedback?.length;
    const attempted = attempts.has(task.id);
    const feedback = canCheck
      ? button('study-attempt', attempted ? 'Attempt recorded' : 'I’ve tried this',
               attempted ? 'disabled' : '')
        + button('open-study-example', 'Check an example',
                 `aria-controls="student-drawer" ${attempted ? '' : 'disabled'}`)
      : '';
    document.body.classList.toggle('route-large', large);
    el('app').dataset.family = 'Thinking';
    screen.className = 'screen bio-screen';
    screen.innerHTML = `<header class="route-head">
      <div><p class="route-family">${esc(options.caption ?? 'Year 7 study')}</p><h1 class="screen-heading" tabindex="-1">${esc(title)}</h1></div>
      <div class="route-access">
        ${button('larger-text', 'Larger text', `aria-pressed="${large}"`)}
        ${button('read-aloud', 'Read aloud')}
        ${button('study-resources-toggle', 'Worksheets and help', `aria-expanded="${panel === 'resources'}" aria-controls="student-drawer"`)}
      </div>
    </header>${slide?.html ?? task.html}
    ${links || feedback ? `<div class="route-actions">${links}${feedback}</div>` : ''}`;
    previous.disabled = index === 0 && part === 0;
    next.disabled = index === tasks.length - 1 && atLastPart();
    previous.textContent = '← Back';
    next.textContent = 'Next →';
    el('phase-position').textContent = options.slideNumbers ? `Slide ${index + 1} of ${tasks.length}` :
      slides().length ? `Step ${part + 1} of ${slides().length}` : 'Keep the route lit';
    el('phase-name').textContent = task.title;
    const nextHeading = slides()[part + 1]?.title ?? tasks[index + 1]?.slides?.[0]?.title ?? tasks[index + 1]?.title;
    el('next-context').innerHTML = nextHeading ? `Next: <strong>${esc(nextHeading)}</strong>` : esc(options.endLabel ?? 'Study route complete');
    if (!el('student-tools').hidden) el('student-tools').hidden = true;
    showDrawer(task);
    if (focusHeading) screen.querySelector('h1').focus({preventScroll: true});
    if (location.hash !== '#' + task.id) history.replaceState(null, '', '#' + task.id);
  }

  function open(nextIndex, nextPart = 0) {
    if (nextIndex === undefined || nextIndex < 0 || nextIndex >= tasks.length) return;
    window.speechSynthesis?.cancel();
    index = nextIndex;
    part = nextPart;
    panel = '';
    render(true);
  }

  function move(direction) {
    const candidate = part + direction;
    if (candidate >= 0 && candidate < slides().length) return open(index, candidate);
    const nextIndex = index + direction;
    const last = direction < 0 ? Math.max(0, (tasks[nextIndex]?.slides?.length ?? 1) - 1) : 0;
    open(nextIndex, last);
  }

  function read() {
    if (!window.speechSynthesis) return;
    const spoken = [...screen.querySelectorAll('.screen-heading, .route-prompt, .route-slice-cue, .route-stimulus, .route-asset, .route-evidence table, .asset-note, .route-outcomes, .trail-ticket, .trail-checkpoints, .trail-instructions')]
      .map(node => node instanceof HTMLImageElement ? node.alt : node.innerText);
    if (panel === 'example') spoken.push(el('study-example-panel').innerText);
    window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(spoken.join('. '));
    voice.lang = 'en-GB';
    window.speechSynthesis.speak(voice);
  }

  function closePanel() {
    const opener = panel === 'example' ? 'open-study-example' : 'study-resources-toggle';
    panel = '';
    render();
    el(opener)?.focus();
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  window.addEventListener('hashchange', () => open(readAnchor() ?? 0));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel) return closePanel();
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('button,a,input,select,textarea')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  document.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor && byId.has(anchor.hash.slice(1))) {
      event.preventDefault();
      return open(saved(anchor.hash.slice(1)));
    }
    if (!target || target.disabled) return;
    if (target.id === 'read-aloud') return read();
    if (target.id === 'larger-text') {
      large = !large;
      render();
      el('larger-text').focus();
    }
    if (target.id === 'close-study-panel') return closePanel();
    if (target.id === 'study-resources-toggle') {
      if (panel === 'resources') return closePanel();
      panel = 'resources';
      render();
      el('study-drawer-title').focus();
    }
    if (target.id === 'study-attempt' && atLastPart() && current().feedback?.length) {
      attempts.add(current().id);
      render();
      el('open-study-example').focus();
    }
    if (target.id === 'open-study-example' && atLastPart() && current().feedback?.length && attempts.has(current().id)) {
      panel = 'example';
      example = 0;
      render();
      el('study-drawer-title').focus();
    }
    if (panel === 'example' && ['study-example-previous', 'study-example-next'].includes(target.id)) {
      example += target.id === 'study-example-next' ? 1 : -1;
      render();
      el('study-drawer-title').focus();
    }
  });

  document.querySelector('.topic').hidden = true;
  window.LessonDebug = Object.freeze({phase: () => ({id: current().id})});
  render();
})();
