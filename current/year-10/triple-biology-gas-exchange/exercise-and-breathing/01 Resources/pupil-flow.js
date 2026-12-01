/* Local Arcadia lesson state. A button records a classroom decision; it does not check a response. */
window.createBreathingFlow = ({button, go, render, phase, closeReview}) => {
  const written = new Set();
  const startedPracticeChecks = new Set();
  let selected = null;
  let feedbackComplete = false;
  let checkState = 'closed';
  let checkPresented = false;
  let freshState = 'closed';

  const pick = (id, text, value = '') => button(text, 'breathing-flow', value || id, `id="${id}" class="control flow-control"`);
  const panel = (heading, copy, controls = '') =>
    `<div class="flow-panel"><h1 class="screen-heading" tabindex="-1">${heading}</h1><p class="flow-instruction">${copy}</p>${controls}</div>`;
  const isCorrection = p => p.role === 'correction';
  const isPracticeCheck = p => ['method-recheck','model-recheck'].includes(p.role);
  const originalWritten = () => written.has('exam') || written.has('assisted-exam');
  const isChecked = () => ['checked-ready', 'checked-not-yet'].includes(checkState);
  const authored = p => Boolean(p.role || p.taskId);
  const examRoute = () => {
    if (checkState === 'checked-ready') return 'ready';
    if (['checked-not-yet', 'unchecked', 'repeat-guided'].includes(checkState)) return 'guided';
    return null;
  };

  function clearWorkAfterReadiness() {
    for (const id of ['exam', 'assisted-exam', 'revise']) written.delete(id);
    freshState = 'closed';
    closeReview();
    window.speechSynthesis?.cancel();
  }

  function startFeedback(hinge, correctionId) {
    for (const branch of hinge.branches) written.delete(branch.id);
    selected = correctionId;
    feedbackComplete = correctionId === null;
    checkState = 'closed';
    clearWorkAfterReadiness();
  }

  function gate(p) {
    if (p.role === 'method-revision') {
      const missing = p.requires.find(id => !written.has(id));
      if (missing)
        return panel('Use your original notes', 'Show your recorded risk and control and your group readings before opening the revision.',
          button(missing === 'risk' ? 'Return to risk and control' : 'Return to your readings', 'go', missing, 'class="control"'));
    }
    if (p.role === 'model-revision' && p.requires.some(id => !written.has(id)))
      return panel('Show your first prediction', 'Write what you think happens to the oxygen gradient, diffusion and ATP before opening the self-check.',
        button('Return to the oxygen prediction', 'go', 'model', 'class="control"'));
    if (isPracticeCheck(p)) {
      const method = p.role === 'method-recheck';
      const missing = p.requires.find(id => !written.has(id));
      if (missing) return method
        ? panel('Improve your original method first', 'Fix or annotate the lines in your group’s record before trying the new plan.',
          button('Return to method revision', 'go', missing, 'class="control"'))
        : panel('Improve your first prediction', 'Revise or annotate your first answer before trying the different oxygen case.',
          button('Return to prediction revision', 'go', missing, 'class="control"'));
      if (!startedPracticeChecks.has(p.id)) return method
        ? panel('Try a new practical plan', 'Put your notes and feedback away. Write your own four lines. Keep your approved access tools.',
          pick('begin-method-recheck', 'Begin method check'))
        : panel('Predict from different evidence', 'Put your first answer and feedback away. Respond on your own. Keep your approved access tools.',
          pick('begin-model-recheck', 'Begin oxygen check'));
    }
    if (isCorrection(p) && (!written.has('hinge-h') || selected !== p.id))
      return panel('First, show your choice', 'Open only the correction your teacher selects.', button('Return to your choice', 'go', 'hinge-h', 'id="return-hinge" class="control"'));
    if (p.role === 'recheck') {
      if (!feedbackComplete)
        return panel('Finish the first check', 'Follow your teacher’s selected feedback, then return to the new check.', button('Return to your choice', 'go', 'hinge-h', 'id="return-hinge" class="control"'));
      if (checkPresented && ['closed', 'repeat-guided'].includes(checkState))
        return panel('Continue with your teacher', 'You have already seen this check. Use the supported question for this sitting.', pick('recheck-guided-only', 'Open supported question'));
      if (checkState === 'closed')
        return panel('A new check', 'Close earlier notes. Open the new question and write your answer on your own.', pick('begin-recheck', 'Begin new check'));
    }
    if (p.role === 'independent' && examRoute() !== 'ready')
      return panel('Check before working alone', 'Show your new answer. Open this question only when your teacher confirms that you are ready.', button('Go to the new check', 'go', 'ready-recheck', 'id="return-recheck" class="control"'));
    if (p.role === 'assisted' && examRoute() !== 'guided')
      return panel('Work with your teacher', 'Finish the new check first. Your teacher can direct you here for a supported answer.', button('Go to the new check', 'go', 'ready-recheck', 'id="return-recheck" class="control"'));
    if (p.role === 'revision' && !originalWritten())
      return panel('Write your original answer first', 'Complete the question your teacher assigned before opening revision.', button('Go to the new check', 'go', 'ready-recheck', 'id="return-recheck" class="control"'));
    if (p.role === 'fresh') {
      if (!written.has('revise'))
        return panel('Finish your revision first', 'Keep your original and improve one line using the feedback.', button('Go to revision', 'go', 'revise', 'id="return-revision" class="control"'));
      if (freshState === 'closed')
        return panel('Ready for the final check', 'Put your previous answers and help away. Keep your approved access tools.', pick('begin-fresh', 'Begin final check'));
    }
    return null;
  }

  function controls(p) {
    if (!authored(p) || gate(p)) return '';
    let actions = '';
    if (p.role === 'recheck') {
      if (checkState === 'answering') actions = pick('end-recheck', 'End this attempt');
      if (checkState === 'ended') actions = pick('ready-recheck-ready','Teacher checked: ready') +
        pick('ready-recheck-not-yet','Teacher checked: keep working with help') + pick('ready-recheck-unchecked','Continue with teacher: answer not checked yet');
      if (isChecked()) actions = pick('clear-recheck-check', 'Clear recorded check') +
        pick('recheck-continue', checkState === 'checked-ready' ? 'Open independent question' : 'Open supported question');
    } else if (isPracticeCheck(p)) {
      if (!written.has(p.id)) actions = pick(`${p.id}-collected`, p.role === 'method-recheck' ? 'Teacher has collected the four lines' : 'Teacher has collected the predictions');
    } else if (p.role === 'fresh') {
      actions = freshState === 'collected'
        ? pick('clear-fresh-collected','Clear collected status')
        : pick('fresh-collected','Teacher has collected the answers');
    } else {
      const acknowledgement = {
        risk:'We have recorded our risk and control',
        collect:'We have recorded our readings',
        'method-revision':'I have revised or annotated my notes',
        'model-revision':'I have revised or annotated my prediction',
        revise:'I have revised my answer'
      };
      if (!written.has(p.id)) actions = pick('record-answer', acknowledgement[p.id] ?? 'I have shown my first answer');
      if (p.role === 'hinge' && written.has(p.id)) {
        const branches = p.branches.map(b => pick(`branch-${b.id}`, b.label, `branch:${b.id}`)).join('');
        actions += '<p class="flow-hint">Follow the feedback your teacher selects.</p>' + branches + pick('hinge-none','Teacher says no correction is needed');
      }
      if (isCorrection(p) && written.has(p.id)) actions += pick('finish-correction', 'Close help and go to the new check') + button('Return to choices', 'go', 'hinge-h', 'id="return-hinge" class="control"');
      if (p.role === 'independent' || p.role === 'assisted') {
        if (p.role === 'assisted' && checkState === 'unchecked') actions += '<p class="flow-hint">Your new-check answer is waiting for your teacher.</p>';
        if (p.role === 'assisted' && checkState === 'repeat-guided') actions += '<p class="flow-hint">Use the support your teacher selects after the earlier check.</p>';
        if (written.has(p.id)) actions += button('Open revision', 'go', 'revise', 'id="open-revision" class="control"');
      }
      if (p.role === 'revision' && written.has(p.id)) actions += button('Go to the final check', 'go', 'fresh', 'id="go-fresh" class="control"');
    }
    const spoken = pick('read-prompt', 'Read aloud');
    return actions || spoken ? `<div class="flow-actions">${actions}${spoken}</div>` : '';
  }
  function mayReview(p) {
    if (gate(p)) return false;
    if (p.role === 'recheck') return isChecked();
    if (p.role === 'fresh') return freshState === 'collected';
    return !authored(p) || written.has(p.id);
  }
  function handle(action) {
    const p = phase();
    if (action === 'read-prompt') {
      const work = document.querySelector('.task-context');
      if (work && 'speechSynthesis' in window) {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(work.innerText);
        utterance.lang = 'en-GB';
        speechSynthesis.speak(utterance);
      }
      return;
    }
    if (action === 'record-answer' && !gate(p)) written.add(p.id);
    if (p.role === 'hinge' && written.has(p.id)) {
      if (action.startsWith('branch:')) {
        const chosen = action.slice(7);
        if (p.branches.some(b => b.id === chosen)) {
          startFeedback(p, chosen);
          return go(chosen);
        }
      }
      if (action === 'hinge-none') {
        startFeedback(p, null);
        return go('ready-recheck');
      }
    }
    if (action === 'finish-correction' && isCorrection(p) && written.has(p.id)) {
      feedbackComplete = true;
      return go('ready-recheck');
    }
    if (isPracticeCheck(p) && p.requires.every(id => written.has(id))) {
      if (action === `begin-${p.id}` && !startedPracticeChecks.has(p.id)) {
        closeReview();
        window.speechSynthesis?.cancel();
        startedPracticeChecks.add(p.id);
      }
      if (action === `${p.id}-collected` && startedPracticeChecks.has(p.id)) {
        written.add(p.id);
      }
    }
    if (p.role === 'recheck' && feedbackComplete) {
      if (action === 'begin-recheck' && checkState === 'closed' && !checkPresented) {
        closeReview(); window.speechSynthesis?.cancel();
        checkPresented = true; checkState = 'answering';
      }
      if (action === 'recheck-guided-only' && checkPresented && ['closed', 'repeat-guided'].includes(checkState)) {
        checkState = 'repeat-guided';
        return go('assisted-exam');
      }
      if (action === 'end-recheck' && checkState === 'answering') checkState = 'ended';
      if (checkState === 'ended') {
        if (action === 'ready-recheck-ready') checkState = 'checked-ready';
        if (action === 'ready-recheck-not-yet') checkState = 'checked-not-yet';
        if (action === 'ready-recheck-unchecked') {
          checkState = 'unchecked';
          return go('assisted-exam');
        }
      }
      if (action === 'recheck-continue' && isChecked()) return go(examRoute() === 'ready' ? 'exam' : 'assisted-exam');
      if (action === 'clear-recheck-check' && isChecked()) {
        checkState = 'closed';
        clearWorkAfterReadiness();
      }
    }
    if (p.role === 'fresh' && written.has('revise')) {
      if (action === 'begin-fresh' && freshState === 'closed') { closeReview(); window.speechSynthesis?.cancel(); freshState = 'answering'; }
      if (action === 'fresh-collected' && freshState === 'answering') freshState = 'collected';
      if (action === 'clear-fresh-collected' && freshState === 'collected') { freshState = 'answering'; closeReview(); }
    }
    const focusId = ['begin-recheck','begin-method-recheck','begin-model-recheck','begin-fresh'].includes(action) ? '.exact-prompt' : null;
    render();
    if (focusId) document.querySelector(focusId)?.focus({preventScroll:true});
    else {
      const focusAfter = {'record-answer':'[data-action="answers"]','method-recheck-collected':'[data-action="answers"]',
        'model-recheck-collected':'[data-action="answers"]','end-recheck':'#ready-recheck-ready',
        'ready-recheck-ready':'#recheck-continue','ready-recheck-not-yet':'#recheck-continue',
        'clear-recheck-check':'#recheck-guided-only','fresh-collected':'[data-action="answers"]','clear-fresh-collected':'#fresh-collected'};
      if (focusAfter[action]) document.querySelector(focusAfter[action])?.focus({preventScroll:true});
    }
  }
  function status() {
    return {checkState, examRoute: examRoute(), feedbackComplete, freshState};
  }
  return {gate, controls, mayReview, handle, status};
};
