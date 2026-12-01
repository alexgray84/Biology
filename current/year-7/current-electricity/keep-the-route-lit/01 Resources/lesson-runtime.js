/* Arcadia biology lesson renderer, extended for local Three.js models, reveal tables, timers and explicit pupil steps.
   Screen IDs are explicit; pupil answers stay in books. No responses are stored or transmitted. */
(() => {
  const lesson=window.LESSON;
  const Models=window.LessonModels||{};
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const states={}, widgetStates={};
  let index=0, activeWidget=null, instance=null, answerContext=null;
  const initial=location.hash.slice(1);
  if(lesson.phases.some(p=>p.id===initial)) index=lesson.phases.findIndex(p=>p.id===initial);
  const phase=()=>lesson.phases[index];
  const clone=o=>JSON.parse(JSON.stringify(o||{}));
  function initialState(p){
    const s={step:0};
    const M=p.model&&Models[p.model];
    if(M&&M.defaults)Object.assign(s,clone(M.defaults));
    if(p.modelState)Object.assign(s,clone(p.modelState));
    if(p.stepStates&&p.stepStates[0])Object.assign(s,clone(p.stepStates[0]));
    return s;
  }
  const state=()=>states[phase().id]??(states[phase().id]=initialState(phase()));
  const names=[['resources','Resources'],['assessments','Assessments'],['adaptation','Adaptation'],['hot','HOT'],['ai','AI literacy'],['uae','UAE National Agenda']];
  const button=(label,action,value,attrs='')=>`<button type="button" data-action="${action}" data-value="${esc(value)}" ${attrs}>${label}</button>`;
/* Route-lighting tasks and teacher-controlled checks within the local Arcadia frame. */
const route = window.RouteLesson;
const phasesById = Object.fromEntries(lesson.phases.map(p => [p.id, p]));
const correctionIds = new Set(Object.keys(route.corrections));
const protectedIds = new Set(route.protected);
const chosenFixes = new Set();
let readiness = '';
let plotMode = '';
let largeText = false;
let correctionsClosed = false;
let graphAssessmentStarted = false;
let advancingAssessment = false;

const routeState = id => states[id] ?? (states[id] = {step: 0});
const done = id => Boolean(routeState(id).attempt);
const rb = (id, label, action, value = '', attrs = '') =>
  `<button type="button" class="route-control" id="${id}" data-route="${action}" data-route-value="${esc(value)}" ${attrs}>${esc(label)}</button>`;
const jump = (id, label) => rb('go-' + id, label, 'jump', id);
const taskLink = ([label, href, id]) => `<a class="route-control route-link"${id ? ` id="${esc(id)}"` : ''} href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
const recoveryId = 'recovery-check';
const graphExamId = 'graph-fresh';
const readinessIds = new Set(['readiness-retry', recoveryId]);
const independentIds = new Set(['diagnose', 'depth', graphExamId, 'fresh']);
const mainOrder = lesson.phases.map(p => p.id)
  .filter(id => !correctionIds.has(id) && id !== 'depth' && id !== recoveryId);

function routeLocked() {
  if (graphAssessmentStarted && !routeState('fresh').collected && !advancingAssessment) return true;
  const id = phase().id;
  const s = routeState(id);
  return protectedIds.has(id) && s.started && !s.ended && (id !== 'fresh' || !s.collected);
}

function routeMove(direction) {
  const id = phase().id;
  if (correctionIds.has(id)) return 'readiness';
  if (id === 'depth') return 'revise';
  if (id === recoveryId) return direction > 0 ? 'test-v1' : 'plot';
  if (id === 'test-v1' && direction > 0 && readiness !== 'ready' && !routeState(recoveryId).ended) {
    return done('plot') ? recoveryId : 'plot';
  }
  const offset = mainOrder.indexOf(id) + direction;
  return mainOrder[offset] ?? id;
}

function canShow(id) {
  if (correctionIds.has(id)) return done('readiness') && chosenFixes.has(id) && !correctionsClosed;
  if (id === 'readiness-retry') return done('readiness') && correctionsClosed;
  if (id === recoveryId) return plotMode === 'guided' && done('plot');
  if (id === 'plot') return Boolean(plotMode);
  if (independentIds.has(id) && readiness !== 'ready') return false;
  if (id === 'fresh' && !done(graphExamId)) return false;
  return route.tasks[id].requires.every(done);
}

function reviewAllowed(id, s) {
  if (id === graphExamId) return done(id) && routeState('fresh').collected;
  if (readinessIds.has(id)) return s.collected && s.ended;
  if (id === 'fresh') return s.collected;
  return s.attempt;
}

function guidedMode(id) {
  return (id === 'plot' || id === 'test-v1') && plotMode === 'guided' && readiness !== 'ready';
}

function visiblePresentation(id) {
  const s = routeState(id);
  const slides = route.tasks[id]?.presentation;
  if (!slides?.length || s.fullPrompt || activeWidget === 'answers' || !canShow(id)) return [];
  if (protectedIds.has(id) && !s.started) return [];
  return slides;
}

function currentPresentation(id) {
  const slides = visiblePresentation(id);
  return slides[routeState(id).presentationPage ?? 0];
}

function stepPresentation(direction) {
  const id = phase().id;
  const s = routeState(id);
  const target = (s.presentationPage ?? 0) + direction;
  if (target < 0 || target >= visiblePresentation(id).length) return false;
  s.presentationPage = target;
  window.speechSynthesis?.cancel();
  render(true);
  return true;
}

function routeHeader(p) {
  const s = routeState(p.id);
  const slide = currentPresentation(p.id);
  const minutes = p.mins && (!slide || !(s.presentationPage ?? 0)) ? `<span class="route-time">${p.mins} min</span>` : '';
  const family = p.id === graphExamId || p.id === 'fresh' ?
    `Original exam-style · ${p.id === graphExamId ? 3 : 4} marks` : p.family;
  const title = slide?.title ?? p.title.replace(/ · [34] marks$/, '');
  const fullQuestion = p.id === 'fresh' && s.started && !activeWidget ?
    rb('toggle-full-question', s.fullPrompt ? 'One part at a time' : 'Full question', 'full-question',
       '', `aria-pressed="${Boolean(s.fullPrompt)}"`) : '';
  return `<header class="route-head"><div><p class="route-family">${family} ${minutes}</p>
    <h1 class="screen-heading" tabindex="-1">${esc(title)}</h1></div>
    <div class="route-access">${fullQuestion}${rb('larger-text', 'Larger text', 'large', '', `aria-pressed="${largeText}"`)}
    ${rb('read-aloud', 'Read aloud', 'read')}</div></header>`;
}

function teacherCheck(id, s) {
  if (readinessIds.has(id)) {
    const isRecovery = id === recoveryId;
    const prefix = isRecovery ? 'recovery-' : '';
    if (s.ended) {
      const labels = {ready: 'Checked and ready', 'not-ready': 'Checked. Keep working with your teacher.',
        unchecked: 'Unchecked. Continue with your teacher.'};
      const status = isRecovery ? 'recovery-status' : 'readiness-status';
      const next = isRecovery ? jump('test-v1', 'Continue to the team test') : jump('plot', 'Go to the graph task');
      return `<p id="${status}" class="route-notice">${labels[s.result]}</p>${next}`;
    }
    return `<label class="route-check"><input type="checkbox" id="checked-${id}" data-route-checked ${s.collected ? 'checked' : ''}> Presenter: answer checked</label>
      ${s.collected ? rb(prefix + 'ready-route', 'Presenter: ready', 'readiness', 'ready') +
        rb(prefix + 'not-ready-route', 'Presenter: keep guidance', 'readiness', 'not-ready') :
        rb(prefix + 'unchecked-route', 'Presenter: unchecked', 'readiness', 'unchecked')}`;
  }
  if (id === graphExamId) {
    return s.ended ? jump('fresh', 'Go to the route check') :
      rb('finish-graph-fresh', 'Finish graph · go to the route check', 'finish-graph-exam');
  }
  return `<label class="route-check"><input type="checkbox" id="checked-fresh" data-route-checked ${s.collected ? 'checked' : ''}> Presenter: both responses collected</label>`
    + (s.collected && activeWidget !== 'answers' ? jump(graphExamId, 'Return to the graph review') : '');
}

function reviewControl(id, s) {
  if (activeWidget === 'answers') return '';
  const allowed = reviewAllowed(id, s);
  const attrs = `aria-expanded="false" ${allowed ? '' : 'disabled'}`;
  const paged = allowed && Boolean(route.tasks[id]?.reviewPages);
  const label = paged ? (id === 'fresh' ? 'Review parts 1–2' : 'Review layout and readings') : 'Model answer & mark scheme';
  const secondLabel = id === 'fresh' ? 'Review parts 3–4' : 'Review faults and recommendation';
  return rb('open-review', label, 'review', '0', attrs)
    + (paged ? rb('open-review-page-2', secondLabel, 'review', '1', attrs) : '');
}

function actionsFor(id, s) {
  if (protectedIds.has(id)) return teacherCheck(id, s) + reviewControl(id, s);
  if (activeWidget === 'answers') return '';
  let extra = '';
  if (id === 'readiness' && s.attempt) {
    const fixes = Object.entries(route.corrections).map(([key, label]) =>
      rb('choose-' + key, label, 'fix', key, `aria-pressed="${chosenFixes.has(key)}"`)).join('');
    extra = correctionsClosed ? jump('readiness-retry', 'Open the new check') :
      `<div class="route-fixes"><span>Teacher selects the help needed</span>${fixes}</div>` +
      rb('finish-corrections', 'Open the new check', 'finish-fixes', '',
        [...chosenFixes].some(key => !done(key)) ? 'disabled' : '');
  }
  if ((id === 'plot' || id === 'test-v1') && s.attempt && plotMode === 'guided' &&
      readiness !== 'ready' && !routeState(recoveryId).ended) {
    extra += jump(recoveryId, 'Open a different readiness check');
  }
  if (id === 'revise' && s.attempt && readiness === 'ready') extra += jump('depth', 'Try a changed brief');
  if (correctionIds.has(id)) extra += jump('readiness', 'Return to the first check');
  const attemptLabel = s.attempt ? 'Attempt recorded' : id === 'revise' ? 'Revision and retest done' : 'First response done';
  return rb('attempt-' + id, attemptLabel, 'attempt', id, s.attempt ? 'disabled' : '') + reviewControl(id, s) + extra;
}

function noticeFor(id) {
  if (id === 'plot' && readiness) {
    const independent = readiness === 'ready' ? rb('independent-route', 'Start independent plot', 'plot-mode', 'independent') : '';
    return `<p id="wait-plot" class="route-notice">Follow the route your teacher gave you.</p><div class="route-actions">${independent}
      ${rb('guided-route', 'Start with teacher guidance', 'plot-mode', 'guided')}</div>`;
  }
  if (independentIds.has(id) && readiness && readiness !== 'ready') {
    const recoveryEnded = routeState(recoveryId).ended;
    const retryAvailable = plotMode === 'guided' && done('plot') && !recoveryEnded;
    const assistedDesignReady = recoveryEnded && done('test-v1');
    if (id === 'diagnose' && assistedDesignReady) {
      return `<section id="assisted-design-work" class="route-task">
        <p id="wait-diagnose" class="route-notice">Teacher-guided design work</p>
        <p class="route-prompt">Use your original graph with your teacher to decide one change.</p>
        <p class="route-notice">Keep your first design. Test the change and record your readings, branch checks and cost on the team sheet.</p>
        <div class="route-actions">${taskLink(['Open the team test sheet', 'team-test-sheet.html', 'assisted-team-test-sheet'])}</div>
      </section>`;
    }
    const routeId = retryAvailable ? recoveryId : assistedDesignReady ? 'diagnose' : 'test-v1';
    const label = retryAvailable ? 'Open a different readiness check' : 'Continue the design with your teacher';
    return `<p id="wait-${id}" class="route-notice">Continue the design with your teacher. Your teacher will tell you when to work independently.</p>`
      + jump(routeId, label);
  }
  const prior = id === 'plot' ? 'readiness-retry' : id === recoveryId ? 'plot' :
    id === 'fresh' && !done(graphExamId) ? graphExamId : id === 'readiness-retry' || correctionIds.has(id) ?
    'readiness' : route.tasks[id].requires.find(key => !done(key));
  return `<p id="wait-${id}" class="route-notice">Finish the earlier task with your teacher before opening this one.</p>`
    + (prior ? jump(prior, 'Return to ' + phasesById[prior].title.toLowerCase()) : '');
}

function routeContent(p) {
  const id = p.id;
  const s = routeState(id);
  const head = routeHeader(p);
  if (id === 'outcomes') {
    return `${head}<section id="route-outcomes" class="route-outcomes"><ul><li>Plot and read a graph of light level against distance.</li>
      <li>Trace a closed path after one lamp path opens.</li><li>Improve a layout with evidence and justify its cost.</li></ul>
      <p>Year 7 curriculum · Graphs 1 and 2 · Circuit symbols · Series and parallel</p></section>`;
  }
  if (!canShow(id)) return head + noticeFor(id);
  if (protectedIds.has(id) && !s.started) {
    const label = id === 'fresh' ? 'Begin fresh check' : id === graphExamId ? 'Begin graph exam question' : 'Begin new readiness check';
    return `${head}<p id="wait-${id}" class="route-notice">Close earlier work and help. Keep the access tools you usually use.</p>${rb('begin-' + id, label, 'begin', id)}`;
  }
  const task = route.tasks[id];
  const slide = currentPresentation(id);
  const atLast = !task.presentation.length || (s.presentationPage ?? 0) === task.presentation.length - 1;
  const resources = !activeWidget && (!slide || slide.resource) ? task.resources.map(taskLink).join('') : '';
  const assistance = guidedMode(id) ? '<p id="guided-assistance" class="route-notice">Teacher-guided work. Open Adaptation with your teacher if you need it.</p>' : '';
  const actions = resources + (atLast ? actionsFor(id, s) : '');
  return head + assistance + (slide?.html ?? task.html) + (actions ? `<div class="route-actions">${actions}</div>` : '');
}

function routeFrame(p) {
  document.querySelector('.topic').hidden = true;
  document.body.classList.toggle('route-large', largeText);
  $('app').classList.toggle('route-protected', protectedIds.has(p.id));
  const blocked = routeLocked();
  const s = routeState(p.id);
  const slides = visiblePresentation(p.id);
  const step = s.presentationPage ?? 0;
  const withinPrevious = slides.length > 0 && step > 0;
  const withinNext = slides.length > 0 && step < slides.length - 1;
  if (slides.length) $('phase-position').textContent = `Step ${step + 1} of ${slides.length}`;
  $('previous-screen').textContent = '← Back';
  $('next-screen').textContent = 'Next →';
  $('previous-screen').disabled = !withinPrevious && (blocked || p.id === mainOrder[0]);
  $('next-screen').disabled = !withinNext && (blocked || p.id === mainOrder.at(-1));
  const keepProtectedTools = protectedIds.has(p.id);
  const normalSparse = slides.length > 0 && !guidedMode(p.id);
  const hideTools = keepProtectedTools || normalSparse || (p.id !== 'outcomes' && !canShow(p.id));
  $('student-tools').hidden = hideTools;
  if (hideTools) $('student-tools').innerHTML = '';
  const help = document.querySelector('[data-action="widget"][data-value="adaptation"]');
  if (help) help.disabled = !(done(p.id) || guidedMode(p.id));
  $('previous-screen').removeAttribute('aria-disabled');
  $('next-screen').removeAttribute('aria-disabled');
  if (blocked && !withinNext) {
    $('next-context').textContent = 'Work independently';
  } else {
    const nextId = routeMove(1);
    const next = withinNext ? `Next: <strong>${esc(slides[step + 1].title)}</strong>` :
      nextId === p.id ? 'Lesson complete' : `Next: <strong>${esc(phasesById[nextId].title)}</strong>`;
    $('next-context').innerHTML = next + (blocked ? '' :
      ' ' + button('⛶', 'fullscreen', '', 'class="nav-fullscreen" aria-label="Toggle fullscreen"'));
  }
}

function readRouteText(text) {
  if (!window.speechSynthesis || !text) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-GB';
  window.speechSynthesis.speak(utterance);
}

function routeDrawer(drawer, focus) {
  if (!activeWidget) return false;
  const id = phase().id;
  const s = routeState(id);
  const task = route.tasks[id];
  let title, content;
  if (activeWidget === 'answers') {
    if (!task || !reviewAllowed(id, s)) return false;
    title = 'Review and improve';
    const pages = task.reviewPages ?? [task.review];
    const index = s.reviewPage ?? 0;
    const part = pages[index];
    const criteria = part.criteria.map(c => `<li>${esc(c)}</li>`).join('');
    const controls = pages.length > 1 ? `<nav class="route-review-pages" aria-label="Review pages">
      ${rb('review-previous', 'Previous', 'review-page', '-1', index === 0 ? 'disabled' : '')}
      <span>Part ${index + 1} of ${pages.length}</span>
      ${rb('review-next', 'Next', 'review-page', '1', index === pages.length - 1 ? 'disabled' : '')}</nav>` : '';
    content = `<p id="review-model">${esc(part.model)}</p><h3>Success criteria</h3><ul id="review-criteria">${criteria}</ul>${controls}`;
  } else if (activeWidget === 'adaptation') {
    title = 'Support cards';
    content = route.support + taskLink(['Open support cards', 'support-cards.html']);
  } else if (activeWidget === 'resources') {
    title = 'Resources';
    content = task?.resources.length ? task.resources.map(taskLink).join('') :
      '<p>Open the resource linked to the task your teacher gives you.</p>';
  } else if (activeWidget === 'assessments') {
    title = 'Check your work';
    content = '<p>Keep your first answer. Use the feedback to change one part. Show what improved.</p>';
  } else if (activeWidget === 'hot') {
    title = 'Go further';
    content = done('revise') ? jump('depth', 'Try a changed brief') : '<p>Finish and retest your design before taking a changed brief.</p>';
  } else if (activeWidget === 'ai') {
    title = 'Design review';
    content = id === 'review' ? taskLink(['Open the review sheet', 'peer-critique.html']) :
      '<p>Bring your own recommendation to the review. Your teacher will open it after you have tested a design.</p>';
  } else {
    title = 'Dubai design context';
    content = '<p>Use two lamps to light a route from a pitch to a gate at a fictional community sports venue in Dubai.</p>';
  }
  drawer.innerHTML = `<header class="drawer-head"><h2 id="drawer-title" tabindex="-1">${title}</h2>
    ${rb('close-route-drawer', 'Close', 'close')}</header>
    <div id="${activeWidget === 'answers' ? 'route-review' : 'route-panel'}" class="route-drawer-body">${content}</div>`;
  if (focus) $('drawer-title').focus({preventScroll: true});
  return true;
}

document.addEventListener('change', event => {
  if (!event.target.matches('[data-route-checked]')) return;
  const id = phase().id;
  const s = routeState(id);
  s.collected = event.target.checked;
  if (!s.collected) activeWidget = null;
  render();
  $(event.target.id)?.focus({preventScroll: true});
});

document.addEventListener('click', event => {
  const cardButton = event.target.closest('#student-drawer [data-say], #student-drawer [data-close-card]');
  if (cardButton && activeWidget === 'adaptation') {
    if (cardButton.dataset.say) readRouteText($(cardButton.dataset.say)?.innerText);
    else {
      activeWidget = null;
      window.speechSynthesis?.cancel();
      render();
      focusTrigger('adaptation');
      $('status').textContent = 'Support closed. Follow the next check your teacher gives you.';
    }
    return;
  }
  const control = event.target.closest('[data-route]');
  if (!control || control.disabled) return;
  const action = control.dataset.route;
  const value = control.dataset.routeValue;
  const id = phase().id;
  const s = routeState(id);
  if (action === 'jump') return go(value);
  if (action === 'read') {
    const task = $('task-' + id);
    const heading = document.querySelector('.screen-heading')?.textContent;
    const review = activeWidget === 'answers' ? $('route-review')?.textContent : '';
    const content = task ? [...task.querySelectorAll('.route-prompt, .route-stimulus, .route-slice-cue, .route-asset, .asset-note, .route-options, .route-scaffold')]
      .map(node => node instanceof HTMLImageElement ? node.alt : node.innerText) : [];
    readRouteText([heading, ...content, review].filter(Boolean).join('. '));
    return;
  }
  if (action === 'large') largeText = !largeText;
  if (action === 'full-question') s.fullPrompt = !s.fullPrompt;
  if (action === 'attempt') s.attempt = true;
  if (action === 'begin') {
    s.started = true;
    activeWidget = null;
    if (id === graphExamId) graphAssessmentStarted = true;
  }
  if (action === 'finish-graph-exam' && id === graphExamId && s.started && !s.ended) {
    s.ended = true;
    s.attempt = true;
    advancingAssessment = true;
    go('fresh');
    advancingAssessment = false;
    routeFrame(phase());
    return;
  }
  if (action === 'fix') { chosenFixes.add(value); return go(value); }
  if (action === 'finish-fixes') { correctionsClosed = true; return go('readiness-retry'); }
  if (action === 'readiness') {
    if ((value === 'unchecked') !== !s.collected) return;
    readiness = value;
    s.result = value;
    s.ended = true;
    s.attempt = true;
  }
  if (action === 'plot-mode') {
    if (value === 'independent' && readiness !== 'ready') return;
    plotMode = value;
  }
  if (action === 'review') {
    if (!reviewAllowed(id, s)) return;
    const page = Number(value) || 0;
    activeWidget = activeWidget === 'answers' && s.reviewPage === page ? null : 'answers';
    if (activeWidget) s.reviewPage = page;
  }
  if (action === 'review-page' && activeWidget === 'answers') {
    const pages = route.tasks[id].reviewPages;
    s.reviewPage = Math.max(0, Math.min(pages.length - 1, (s.reviewPage ?? 0) + Number(value)));
  }
  if (action === 'close') {
    const previous = activeWidget;
    activeWidget = null;
    render();
    focusTrigger(previous);
    return;
  }
  render();
  if (activeWidget === 'answers' && action === 'review') $('drawer-title')?.focus({preventScroll: true});
  else $(control.id)?.focus({preventScroll: true});
});

  const list=items=>`<ul class="bio-list">${items.map(s=>`<li>${s}</li>`).join('')}</ul>`;
  const figure=(name,caption,secondary=false)=>`<figure class="bio-figure${secondary?' is-secondary':''}">${BioDiagrams.render(name,state())}<figcaption>${caption||'Schematic model. Colours and sizes are illustrative.'}</figcaption></figure>`;
  const doThis=p=>p.doThis&&p.doThis.length?`<div class="do-this"><span class="do-this-label">Do this</span><ol>${p.doThis.map(x=>`<li>${x}</li>`).join('')}</ol></div>`:'';
  const ladder=p=>p.ladder&&p.ladder.length?`<ol class="ladder" aria-label="Build your answer in layers">${p.ladder.map(([k,t])=>`<li><b>${k}</b><span>${t}</span></li>`).join('')}</ol>`:'';
  const safety=p=>p.safety?`<p class="safety-note"><b>Safety</b> ${p.safety}</p>`:'';

  /* Pinned success criteria: a tickable bar at the top of task screens (phase.sc lists the codes).
     Ticks are shared across the lesson so pupils can show progress; nothing is stored or sent. */
  const scTicks={};
  const scBar=p=>p.sc&&p.sc.length&&lesson.sc?`<div class="sc-bar" role="group" aria-label="Success criteria for this task"><span class="sc-bar__label">Success criteria</span>${p.sc.map(k=>{const c=lesson.sc[k];return c?`<button type="button" class="sc-chip" data-action="sc" data-value="${k}" aria-pressed="${!!scTicks[k]}"><span class="sc-box" aria-hidden="true">${scTicks[k]?'✓':''}</span><b>${c[0]}</b><span>${c[1]}</span></button>`:'';}).join('')}</div>`:'';
  const task=p=>`${p.task?`<p class="bio-task">${p.task}</p>`:''}${doThis(p)}`;

  /* ---------- timer (one lesson clock, set per screen) ---------- */
  let duration=5*60, remaining=duration, deadline=null, timerPhase=null;
  function timerPanel(p){
    if(!p.timer)return '';
    return `<aside class="mini-timer" aria-label="Task timer"><p class="bio-eyebrow">Time remaining</p><output id="exam-clock" aria-label="Time remaining" aria-live="off"></output><div class="bio-controls">${button('Start','timer','start')}${button('Pause','timer','pause')}${button('Reset','timer','reset')}${button('+1 min','timer','add')}</div><p class="exam-note" id="timer-status" role="status">Ready to start.</p></aside>`;
  }
  function prepareTimer(p){
    if(!p.timer||timerPhase===p.id)return;
    if(deadline!==null)return; /* never interrupt a running clock */
    timerPhase=p.id;duration=Math.round(p.timer*60);remaining=duration;
  }
  function tick(){
    if(deadline!==null){
      remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));
      if(remaining===0){deadline=null;$('status').textContent='Time is up. Put your pen down.';}
    }
    if($('exam-clock')){
      $('exam-clock').textContent=`${Math.floor(remaining/60).toString().padStart(2,'0')}:${(remaining%60).toString().padStart(2,'0')}`;
      const message=remaining===0?'Time is up. Pens down.':deadline!==null?'Work on the task.':remaining===duration?'Ready to start.':'Timer paused.';
      if($('timer-status')&&$('timer-status').textContent!==message)$('timer-status').textContent=message;
    }
  }
  const withTimer=(p,body)=>p.timer?`<div class="timer-layout"><div class="timer-main">${body}</div>${timerPanel(p)}</div>`:body;

  /* ---------- 3D model panel ---------- */
  const stepBox=(p,s)=>`<div class="bio-step" id="model-step"><span class="step-number">STEP ${s.step+1} OF ${p.steps.length}</span><p>${p.steps[s.step]}</p></div>`;
  const stepControls=(p,s)=>`<div class="bio-controls step-controls">${button('← Back','step',-1,s.step===0?'disabled':'')}${button('Next step →','step',1,s.step===p.steps.length-1?'disabled':'')}</div>`;
  function modelSteps(p,s){return p.steps?stepBox(p,s)+stepControls(p,s):'';}
  function modelReadout(p,s){const M=Models[p.model];return M&&M.readout?M.readout(p,s):'';}
  function modelControls(p,s){const M=Models[p.model];return M&&M.controls?M.controls(p,s):'';}
  function refreshModelPanel(keepFocus=true){
    const p=phase(),s=state();
    if(p.type!=='model3d')return;
    const active=document.activeElement, key=active&&active.closest('#model-controls')?(active.dataset.value!==undefined?`[data-action="${active.dataset.action}"][data-value="${CSS.escape(active.dataset.value)}"]`:active.dataset.modelKey?`[data-model-key="${active.dataset.modelKey}"]`:null):null;
    if($('model-readout'))$('model-readout').innerHTML=modelReadout(p,s);
    if($('model-controls')&&!(active&&active.matches&&active.matches('input[type="range"]')&&active.closest('#model-controls')))$('model-controls').innerHTML=modelControls(p,s);
    if(keepFocus&&key)document.querySelector('#model-controls '+key)?.focus({preventScroll:true});
  }
  function parseValue(v){if(v==='true')return true;if(v==='false')return false;if(/^-?\d+(\.\d+)?$/.test(v))return Number(v);return v;}

  function content(p) {
    return routeContent(p);
    const s=state();
    if(p.type==='title')return `<div class="title-layout"><p class="screen-kicker">Year 7 Science · ${esc(lesson.unit)} · Lesson ${lesson.unitLesson}</p><h1 class="screen-heading" tabindex="-1">${lesson.title}</h1><p class="title-question">${lesson.question}</p><div class="title-path">${lesson.path.map(x=>`<span>${x}</span>`).join('')}</div></div>`;
    const meta=[p.mins?`<span class="meta-time">⏱ ${p.mins} min</span>`:'',p.optional?`<span class="meta-optional">If time</span>`:''].join('');
    const heading=`<p class="bio-eyebrow">${p.label||p.family}${meta}</p><h1 class="screen-heading" tabindex="-1">${p.title}</h1>${p.lead?`<p class="screen-lead">${p.lead}</p>`:''}`;
    if(p.type==='outcome')return `${heading}<ol class="outcome-list">${lesson.outcomes.map(o=>`<li><div><strong>${o[0]}</strong><span class="spec-ref">${esc(lesson.spec||'Pearson 4BI1')} · ${o[1]}</span></div></li>`).join('')}</ol>`;
    if(p.type==='model3d'){
      const M=Models[p.model]||{};
      return `${heading}<div class="bio-layout model3d-layout"><div class="model-col"><figure class="bio-figure"><div class="model-view" id="model-view" data-model="${esc(p.model)}"><div class="model-fallback">${p.fallback?BioDiagrams.render(p.fallback,s):''}</div></div><figcaption>${p.caption||M.caption||'Interactive schematic model. Drag or use arrow keys to rotate. Colours and sizes are illustrative.'}</figcaption></figure>${task(p)}</div><div class="bio-copy model-panel">${modelSteps(p,s)}<div class="model-readout" id="model-readout" aria-live="polite">${modelReadout(p,s)}</div><div class="bio-controls model-controls" id="model-controls">${modelControls(p,s)}</div></div></div>`;
    }
    if(p.type==='model')return `${heading}<div class="bio-layout">${figure(p.diagram,p.caption)}<div><div class="bio-step"><span class="step-number">STEP ${s.step+1} OF ${p.steps.length}</span><p>${p.steps[s.step]}</p></div><div class="bio-controls">${button('← Back','step',-1,s.step===0?'disabled':'')}${button('Next step →','step',1,s.step===p.steps.length-1?'disabled':'')}</div>${ladder(p)}</div></div>${task(p)}`;
    if(p.type==='hinge')return `${heading}<div class="answer-grid">${p.options.map((opt,i)=>button(`<span class="answer-letter">${'ABCD'[i]}</span><span>${opt}</span>`,'choice',i,`class="answer-option" aria-pressed="${s.choice===i}"`)).join('')}</div><p class="bio-task">${p.task||'Choose one answer. Give the evidence that supports it.'}</p>${s.choice!==undefined?`<p class="exam-note">Selected: ${'ABCD'[s.choice]}. Explain your reasoning in your book or aloud.</p>`:''}`;
    if(p.type==='cases')return `${heading}${withTimer(p,`<div class="bio-cases">${p.cases.map(c=>`<div class="bio-case"><b>${c[0]}</b><p>${c[1]}</p></div>`).join('')}</div>${safety(p)}${task(p)}`)}`;
    if(p.type==='table'){
      const shown=p.reveal?s.step:p.rows.length;
      const rows=p.rows.map((r,i)=>`<tr${i<shown?'':' class="is-hidden-row"'}>${r.map((cell,j)=>j===0?`<th scope="row">${cell}</th>`:`<td>${i<shown?cell:'<span class="blank-cell" aria-label="Not yet revealed">…</span>'}</td>`).join('')}</tr>`).join('');
      const controls=p.reveal?`<div class="bio-controls">${button('← Hide row','reveal',-1,shown===0?'disabled':'')}${button('Reveal next row →','reveal',1,shown===p.rows.length?'disabled':'')}${button('Reveal all','reveal','all',shown===p.rows.length?'disabled':'')}</div>`:'';
      return `${heading}${withTimer(p,`<div class="table-wrap"><table class="science-table"><thead><tr>${p.columns.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>${controls}${safety(p)}${task(p)}`)}`;
    }
    if(p.type==='quote')return `${heading}<blockquote class="bio-quote">${p.quote}</blockquote>${list(p.items)}${p.credit?`<p class="routine-credit">${p.credit}</p>`:''}${task(p)}`;
    const copy=`<div class="bio-copy">${p.text?`<p>${p.text}</p>`:''}${p.html||''}${p.items?list(p.items):''}${p.formula?`<div class="bio-formula">${p.formula.map(x=>`<span>${x}</span>`).join('')}</div>`:''}${ladder(p)}${safety(p)}</div>`;
    return `${heading}${withTimer(p,`${p.diagram?`<div class="bio-layout">${copy}${figure(p.diagram,p.caption,p.secondaryDiagram)}</div>`:copy}${task(p)}`)}`;
  }

  function mountModel(){
    const p=phase();
    if(p.type!=='model3d')return;
    const M=Models[p.model];
    if(!M||!M.mount||!$('model-view'))return;
    try{
      instance=M.mount($('model-view'),state(),p,{refresh:()=>refreshModelPanel(true),announce:m=>{$('status').textContent=m;}});
    }catch(err){instance=null;if(window.console)console.error(err);}
  }
  function disposeModel(){try{instance&&instance.dispose&&instance.dispose();}catch(_){}instance=null;}

  function render(focusHeading=false) {
    disposeModel();
    const p=phase();
    prepareTimer(p);
    $('app').dataset.family=p.family;
    document.querySelector('.topic').hidden=p.family==='Title';
    $('screen').className='screen '+(p.type==='title'?'':'bio-screen')+(p.type==='model3d'?' screen-model3d':'')+(p.type==='table'?' screen-table':'');
    const review=LessonAnswers.has(p,lesson)?`<div class="review-access-row">${button('Model answer &amp; mark scheme','answers','',`class="review-access" aria-expanded="${activeWidget==='answers'&&!answerContext}" aria-controls="student-drawer"`)}</div>`:'';
    $('screen').innerHTML=content(p);
    $('phase-position').textContent=`Screen ${index+1} of ${lesson.phases.length}`;
    $('phase-name').textContent=p.nav||p.title||lesson.title;
    $('next-context').innerHTML=`${index<lesson.phases.length-1?`Next: <strong>${esc(lesson.phases[index+1].nav||lesson.phases[index+1].title)}</strong>`:'Lesson complete'} ${button('⛶','fullscreen','',`class="nav-fullscreen" aria-label="Toggle fullscreen"`)}`;
    $('previous-screen').disabled=index===0;$('next-screen').disabled=index===lesson.phases.length-1;
    const widgets=p.secure?[]:p.family==='Learning outcome'?[names[0]]:['Input','Assess','Thinking'].includes(p.family)?names:[];
    if(activeWidget!=='answers'&&!widgets.some(w=>w[0]===activeWidget))activeWidget=null;
    $('student-tools').innerHTML=widgets.map(([id,label])=>button(label,'widget',id,`class="tool-control" aria-expanded="${id===activeWidget}" aria-controls="student-drawer"`)).join('');
    routeFrame(p);
    renderPanel();
    mountModel();
    if(p.timer)tick();
    try{history.replaceState(null,'','#'+p.id);}catch(_){}
    if(focusHeading)$('screen').querySelector('h1')?.focus({preventScroll:true});
  }
  function go(id) {
    if (typeof id === 'number') {
      const direction = id > index ? 1 : -1;
      if (stepPresentation(direction)) return;
      if (routeLocked()) { history.replaceState(null, '', '#' + phase().id); return; }
      id = routeMove(direction);
    }
    if (routeLocked()) { history.replaceState(null, '', '#' + phase().id); return; }
    if (!id) return;
    window.speechSynthesis?.cancel();
    const target=typeof id==='number'?id:lesson.phases.findIndex(p=>p.id===id);
    if(target<0||target>=lesson.phases.length)return;
    index=target;answerContext=null;activeWidget=phase().type==='outcome'?'resources':null;render(true);
  }
  function panelKey(){return phase().id+':'+activeWidget+(activeWidget==='answers'&&answerContext?':'+answerContext.widget+':'+answerContext.tab+':'+answerContext.page:'');}
  function focusTrigger(id){if(id==='answers')return $('open-review')?.focus();document.querySelector(id==='answers'?'[data-action="answers"]':`[data-action="widget"][data-value="${id}"]`)?.focus({preventScroll:true});}
  function renderPanel(focus=false) {
    const drawer=$('student-drawer');
    $('lesson-main').classList.toggle('has-drawer',Boolean(activeWidget));
    drawer.hidden=!activeWidget;
    if(!activeWidget){drawer.innerHTML='';return;}
    if (routeDrawer(drawer, focus)) return;
    const panel=activeWidget==='answers'?LessonAnswers.panel(phase(),lesson,state(),answerContext):LessonWidgets.panel(activeWidget,phase(),lesson);
    const key=panelKey();
    const w=widgetStates[key]??(widgetStates[key]={tab:0,page:0});
    const tab=panel.tabs[w.tab]||panel.tabs[0];
    w.page=Math.min(w.page,tab.pages.length-1);const page=tab.pages[w.page];
    drawer.innerHTML=`<header class="drawer-head"><div><h2 id="drawer-title" tabindex="-1">${panel.title}</h2><p>${panel.subtitle}</p>${activeWidget==='answers'&&answerContext?button('← Return to task','answer-back','',`class="review-return"`):''}</div>${button('×','close','',`class="icon-control" aria-label="Close ${panel.title}"`)}</header><div class="drawer-tabs" role="tablist" aria-label="${panel.title} sections">${panel.tabs.map((t,i)=>button(t.label,'tab',i,`class="support-tab" role="tab" id="widget-tab-${i}" aria-selected="${i===w.tab}" aria-controls="widget-page" tabindex="${i===w.tab?0:-1}"`)).join('')}</div><div class="drawer-body" role="tabpanel" id="widget-page" aria-labelledby="widget-tab-${w.tab}"><article class="widget-page">${page.note?`<p class="widget-note">${page.note}</p>`:''}<h3>${page.heading}</h3>${page.quote?`<blockquote>${page.quote}</blockquote>`:''}${page.text?`<p>${page.text}</p>`:''}${page.items?`<ul>${page.items.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${page.source?`<a class="widget-source" target="_blank" rel="noopener" href="${esc(page.source)}">${page.sourceLabel||'Read the source'} ↗</a>`:''}${page.action?button(page.action.label+' →','go',page.action.id,'class="widget-action"'):''}${page.href?`<a class="widget-action" href="${esc(page.href)}" target="_blank" rel="noopener">${page.linkLabel||'Open resource'} ↗</a>`:''}${activeWidget!=='answers'&&LessonAnswers.widget(activeWidget,phase(),lesson,w.tab,w.page)?button('Model answer &amp; mark scheme','widget-answer','',`class="widget-action review-widget" aria-controls="student-drawer"`):''}</article></div><nav class="widget-pagination" aria-label="Widget pages">${button('←','page',-1,`aria-label="Previous widget page" ${w.page===0?'disabled':''}`)}<span>${w.page+1} / ${tab.pages.length}</span>${button('→','page',1,`aria-label="Next widget page" ${w.page===tab.pages.length-1?'disabled':''}`)}</nav>`;
    if(focus)$('drawer-title').focus({preventScroll:true});
  }
  document.addEventListener('submit',e=>{e.preventDefault();});
  setInterval(tick,500);
  document.addEventListener('visibilitychange',()=>{if(instance&&instance.visibility)instance.visibility(!document.hidden);});
  $('previous-screen').addEventListener('click',()=>go(index-1));
  $('next-screen').addEventListener('click',()=>go(index+1));
  document.addEventListener('input',e=>{
    const el=e.target.closest('[data-model-key]');if(!el)return;
    const s=state();s[el.dataset.modelKey]=parseValue(el.value);
    const M=Models[phase().model];if(M&&M.onChange)M.onChange(el.dataset.modelKey,s,phase());
    if(instance&&instance.update)instance.update(s);
    refreshModelPanel(true);
  });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
    const a=b.dataset.action,v=b.dataset.value,s=state();
    if(a==='widget'){answerContext=null;activeWidget=activeWidget===v?null:v;render();if(activeWidget)$('drawer-title').focus({preventScroll:true});else document.querySelector(`[data-action="widget"][data-value="${v}"]`)?.focus();}
    if(a==='close'){const old=activeWidget;activeWidget=null;answerContext=null;render();focusTrigger(old);}
    if(a==='tab'||a==='page'){const w=widgetStates[panelKey()];if(a==='tab'){w.tab=Number(v);w.page=0;}else w.page+=Number(v);renderPanel();if(a==='tab')document.getElementById('widget-tab-'+w.tab)?.focus();else {$('widget-page').tabIndex=-1;$('widget-page').focus({preventScroll:true});}}
    if(a==='answers'){const closing=activeWidget==='answers'&&!answerContext;answerContext=null;activeWidget=closing?null:'answers';render();if(closing)focusTrigger('answers');else $('drawer-title').focus({preventScroll:true});}
    if(a==='widget-answer'){const w=widgetStates[panelKey()];answerContext={widget:activeWidget,tab:w.tab,page:w.page};activeWidget='answers';render();$('drawer-title').focus({preventScroll:true});}
    if(a==='answer-back'&&answerContext){activeWidget=answerContext.widget;answerContext=null;render();document.querySelector('[data-action="widget-answer"]')?.focus({preventScroll:true});}
    if(a==='go')go(v);
    if(a==='sc'){scTicks[v]=!scTicks[v];b.setAttribute('aria-pressed',String(scTicks[v]));b.querySelector('.sc-box').textContent=scTicks[v]?'✓':'';}
    if(a==='step'){
      const p=phase();s.step=Math.max(0,Math.min(p.steps.length-1,s.step+Number(v)));
      if(p.type==='model3d'){
        if(p.stepStates&&p.stepStates[s.step])Object.assign(s,clone(p.stepStates[s.step]));
        if(instance&&instance.update)instance.update(s);
        const stepHost=$('model-step');if(stepHost)stepHost.outerHTML=stepBox(p,s);
        const ctr=document.querySelector('.step-controls');if(ctr)ctr.outerHTML=stepControls(p,s);
        refreshModelPanel(false);
        if(activeWidget==='answers')renderPanel();
        $('model-step')?.setAttribute('tabindex','-1');$('model-step')?.focus({preventScroll:true});
      } else {render();const st=$('screen').querySelector('.bio-step');if(st){st.setAttribute('tabindex','-1');st.focus({preventScroll:true});}}
    }
    if(a==='reveal'){const p=phase();s.step=v==='all'?p.rows.length:Math.max(0,Math.min(p.rows.length,s.step+Number(v)));render();document.querySelector(`[data-action="reveal"][data-value="${v}"]:not([disabled])`)?.focus()||document.querySelector('[data-action="reveal"]:not([disabled])')?.focus();}
    if(a==='model'||a==='model-cmd'){
      const p=phase(),M=Models[p.model];
      if(a==='model'){const i=v.indexOf('=');const k=v.slice(0,i),val=parseValue(v.slice(i+1));s[k]=val;if(M&&M.onChange)M.onChange(k,s,p);}
      else{if(M&&M.command)M.command(v,s,p);if(instance&&instance.command)instance.command(v,s);}
      if(instance&&instance.update)instance.update(s);
      refreshModelPanel(true);
      if(activeWidget==='answers')renderPanel();
    }
    if(a==='choice'){s.choice=Number(v);render();document.querySelector(`[data-action="choice"][data-value="${v}"]`)?.focus();}
    if(a==='timer'){
      tick();
      if(v==='start'&&deadline===null&&remaining>0)deadline=Date.now()+remaining*1000;
      if(v==='pause')deadline=null;
      if(v==='reset'){deadline=null;remaining=duration;}
      if(v==='add'){remaining+=60;if(deadline!==null)deadline+=60000;}
      tick();
    }
    if(a==='fullscreen'){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(_){$('status').textContent='Fullscreen is unavailable in this viewer. Open the HTML in your browser.';}}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&activeWidget){e.preventDefault();const old=activeWidget;activeWidget=null;answerContext=null;render();focusTrigger(old);return;}
    if(e.target.closest('[role="tablist"]')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const w=widgetStates[panelKey()];const tabs=(activeWidget==='answers'?LessonAnswers.panel(phase(),lesson,state(),answerContext):LessonWidgets.panel(activeWidget,phase(),lesson)).tabs;w.tab=(w.tab+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;w.page=0;renderPanel();document.getElementById('widget-tab-'+w.tab)?.focus();return;}
    if(e.target.closest('button,a,canvas,input,select,textarea'))return;
    if(e.key==='ArrowRight'){e.preventDefault();go(index+1);}if(e.key==='ArrowLeft'){e.preventDefault();go(index-1);}
  });
  window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(id&&id!==phase().id&&lesson.phases.some(p=>p.id===id))go(id);});
  window.LessonDebug={go,state:()=>state(),phase:()=>phase(),index:()=>index};
  if(phase().type==='outcome')activeWidget='resources';
  render();
})();
