/* The Missing North Star: screens, rooms, dialogs, notebook, case board, hints, timer and ending. */
(function () {
  "use strict";
  var NS = window.NS, D = window.NS_DATA, esc = NS.esc, $ = NS.$, $$ = NS.$$;
  var teacherVerified = false;
  try { teacherVerified = sessionStorage.getItem("ns-claude-teacher") === "1"; } catch (e) { /* storage unavailable */ }
  var teacherMode = teacherVerified || new URLSearchParams(location.search).get("teacher") === "1";
  var S = null;                 // current crew state
  var app = $("#app");
  var lastAvailable = null;     // for "new in the case" notices
  var compareSel = [];          // notebook selection for side-by-side comparison
  var activeLead = null;        // hint ladder selection
  var checkMember = 0;          // individual check tab
  var dialogs = {};             // open dialogs by id
  var audios = {};              // Audio objects by audio id
  var ambient = null;
  var specialistView = null;
  var interviewView = null;

  var YEAR_TOPICS = {
    "7": "Circuits and ammeters, forces and friction, plant cells, fair testing",
    "8": "Light and refraction, motion graphs, weight, cells, food labels, exercise",
    "9": "Atomic structure, distance–time graphs, Hooke's law, moments, fair testing"
  };

  /* ================= persistence ================= */
  var saveTimer = null;
  function save(now) {
    if (!S) return;
    clearTimeout(saveTimer);
    if (now) { NS.store.save(S); return; }
    saveTimer = setTimeout(function () { NS.store.save(S); }, 250);
  }
  window.addEventListener("beforeunload", function () { save(true); });

  function availableSet() {
    return D.years[S.year].exhibits.filter(function (id) { return NS.isAvailable(S, id); });
  }

  /* After any state change: save, refresh live views, announce newly opened exhibits. */
  function update(opts) {
    opts = opts || {};
    save();
    var now = availableSet();
    if (lastAvailable && !opts.quiet) {
      var fresh = now.filter(function (id) { return lastAvailable.indexOf(id) < 0 && id !== "case-board"; });
      if (fresh.length) toast("New in the case: " + fresh.map(function (id) { return D.exhibits[id].title; }).join("; ") + ".");
    }
    lastAvailable = now;
    if (S.screen === "game") { keepFocus("#topbar", renderTopbar); renderMarkers(); keepFocus("#room-panel", renderRoomPanel); }
    Object.keys(dialogs).forEach(function (id) { if (dialogs[id] && dialogs[id]._live) refreshDialog(id); });
  }

  /* ================= toasts and banners ================= */
  /* Toasts are visual only (aria-hidden); the same text is read out through NS.announce. The stack lives in the
     topmost open dialog so it is never dimmed or made inert behind a modal. */
  function toastHost() { return Object.values(dialogs).filter(function (d) { return d.open; }).pop() || document.body; }
  function toast(msg) {
    var t = $("#toast");
    if (!t) t = NS.el("<div id=\"toast\" class=\"toast\" aria-hidden=\"true\"></div>");
    var host = toastHost();
    if (t.parentNode !== host) host.appendChild(t);
    /* Successive "New in the case" messages merge into one item so the stack never covers the work. */
    var NEW = "New in the case: ", prev = t.lastElementChild, item;
    var isNew = msg.indexOf(NEW) === 0, added = isNew ? msg.slice(NEW.length).replace(/\.$/, "").split("; ") : null;
    if (isNew && prev && prev._names && !prev.classList.contains("fade")) {
      item = prev;
      clearTimeout(item._t1); clearTimeout(item._t2);
      item._names = item._names.concat(added);
      item.textContent = item._names.length > 3 ? NEW + item._names.length + " records added to the notebook." : NEW + item._names.join("; ") + ".";
    } else {
      item = NS.el("<p class=\"toast-item\">" + esc(msg) + "</p>");
      if (isNew) item._names = added;
      t.appendChild(item);
    }
    while (t.children.length > 2) t.removeChild(t.firstChild);
    item._t1 = setTimeout(function () { item.classList.add("fade"); }, 4600);
    item._t2 = setTimeout(function () { item.remove(); }, 5400);
    NS.announce(msg);
  }
  function clearToasts() { var t = $("#toast"); if (t) t.innerHTML = ""; }

  /* One persistent live region per open dialog plus a global one, so changes are announced reliably. */
  NS.announce = function (msg) {
    var host = Object.values(dialogs).filter(function (d) { return d.open; }).pop();
    var a = (host && $("[data-announcer]", host)) || $("#global-announcer");
    if (!a) return;
    a.textContent = "";
    setTimeout(function () { a.textContent = msg; }, 60);
  };

  function banner(msg, actionHTML) {
    var b = $("#banner");
    NS.announce(msg);
    if (!b) return;
    b.innerHTML = "<p>" + esc(msg) + "</p>" + (actionHTML || "") + "<button type=\"button\" class=\"btn small ghost\" data-action=\"dismiss-banner\">Dismiss</button>";
    b.hidden = false;
  }

  /* Re-render a container without losing keyboard focus inside it. */
  function keepFocus(sel, fn) {
    var box = $(sel);
    var key = box && box.contains(document.activeElement) ? focusKey(document.activeElement) : null;
    fn();
    if (!key) return;
    var m = $$("button, input, select, textarea", $(sel)).filter(function (e) { return focusKey(e) === key; })[0];
    if (m) m.focus();
  }

  /* ================= dialogs ================= */
  function openDialog(opts) {
    if (dialogs[opts.id]) closeDialog(opts.id);
    var opener = document.activeElement;
    var dlg = document.createElement("dialog");
    dlg.className = "sheet " + (opts.size || "") + " " + (opts.className || "");
    dlg.setAttribute("aria-labelledby", "dlg-title-" + opts.id);
    dlg.innerHTML = "<header class=\"sheet-head\"><div><p class=\"kicker\">" + esc(opts.kicker || "") + "</p>" +
      "<h2 id=\"dlg-title-" + opts.id + "\" tabindex=\"-1\">" + esc(opts.title) + "</h2></div>" +
      "<button type=\"button\" class=\"close\" data-action=\"close-dialog\" data-dialog=\"" + opts.id + "\" aria-label=\"Close " + esc(opts.title) + "\">✕</button></header>" +
      "<div class=\"sheet-body\"></div><p class=\"sr-only\" role=\"status\" aria-live=\"polite\" data-announcer></p>";
    dlg._render = opts.render;
    dlg._live = opts.live !== false;
    dlg._opener = opener;
    dlg._openerKey = focusKey(opener);
    dlg._id = opts.id;
    document.body.appendChild(dlg);
    dialogs[opts.id] = dlg;
    $(".sheet-body", dlg).innerHTML = opts.render();
    dlg.addEventListener("close", function () {
      var tst = $("#toast", dlg);
      if (tst) document.body.appendChild(tst);
      dlg.remove();
      if (dialogs[opts.id] === dlg) delete dialogs[opts.id];
      if (opts.onClose) opts.onClose();
      var parent = Object.values(dialogs).reverse().find(function (item) { return item.open; }) || document;
      var replacement = dlg._openerKey && $$("button, input, select, textarea, [tabindex]", parent)
        .find(function (item) { return focusKey(item) === dlg._openerKey; });
      if (dlg._noRestore) return;
      if (parent === document && opts.returnFocus) { opts.returnFocus(); return; }
      if (parent !== document && parent.contains(document.activeElement)) return;
      if (dlg._opener && parent.contains(dlg._opener)) dlg._opener.focus();
      else if (replacement) replacement.focus();
      else {
        var fallback = parent === document ? $("#room-title") : $("h2", parent);
        if (fallback) fallback.focus();
      }
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.showModal();
    var tst = $("#toast");
    if (tst && tst.childElementCount) dlg.appendChild(tst);
    var h = $("h2", dlg);
    if (h) h.focus();
    if (opts.after) opts.after(dlg);
    return dlg;
  }

  function focusKey(el) {
    if (!el || !el.dataset) return null;
    var d = el.dataset;
    if (!d.action && !d.bind && !el.name) return null;
    return [d.action, d.id, d.claim, d.lead, d.room, d.hotspot, d.value, d.bind, el.name, el.value].join("|");
  }

  function refreshDialog(id) {
    var dlg = dialogs[id];
    if (!dlg || !dlg._render) return;
    var body = $(".sheet-body", dlg);
    var key = dlg.contains(document.activeElement) ? focusKey(document.activeElement) : null;
    var scroll = body.scrollTop;
    body.innerHTML = dlg._render();
    body.scrollTop = scroll;
    if (key) {
      var match = $$("button, input, select, textarea, [tabindex]", body).filter(function (e) { return focusKey(e) === key; })[0];
      if (match) match.focus();
      else { var h = $("h2", dlg); if (h) h.focus(); }
    }
    syncAudioUI();
  }

  function closeDialog(id) { if (dialogs[id]) dialogs[id].close(); }

  /* ================= audio with captions ================= */
  function audioFor(id) {
    if (!audios[id]) {
      var a = new Audio(D.audio[id].src);
      a.preload = "metadata";
      a.addEventListener("timeupdate", syncAudioUI);
      a.addEventListener("play", syncAudioUI);
      a.addEventListener("pause", syncAudioUI);
      a.addEventListener("ended", syncAudioUI);
      audios[id] = a;
    }
    return audios[id];
  }

  function audioBlock(id, label) {
    var meta = D.audio[id];
    if (!meta) return "";
    return "<div class=\"audio-block\" data-audio-block=\"" + id + "\">" +
      "<div class=\"audio-row\"><button type=\"button\" class=\"btn" + (id === "dispatch-briefing" ? " primary" : "") + "\" data-action=\"audio-toggle\" data-id=\"" + id + "\">Play " + esc(label || "recording") + "</button>" +
      (meta.stationTimeAtStart ? "<span class=\"station-time\" data-station-for=\"" + id + "\">Station clock " + esc(meta.stationTimeAtStart) + "</span>" : "") + "</div>" +
      "<p class=\"captions\" data-captions-for=\"" + id + "\" aria-live=\"off\"></p>" +
      "<details class=\"transcript-full\"><summary>Transcript</summary><ol>" +
      meta.cues.map(function (c) { return "<li><span class=\"cue-time\">" + c.start.toFixed(1) + " s</span> " + esc(c.text) + "</li>"; }).join("") + "</ol></details></div>";
  }

  function syncAudioUI() {
    Object.keys(audios).forEach(function (id) {
      var a = audios[id], meta = D.audio[id];
      var t = a.currentTime || 0;
      var cue = meta.cues.filter(function (c) { return t >= c.start && t < c.end; })[0];
      $$("[data-captions-for=\"" + id + "\"]").forEach(function (el) {
        var text = (S && S.prefs.captions === false) ? "" : (cue ? cue.text : (a.ended ? "" : el.textContent));
        if (a.paused && !a.ended && t === 0) text = "";
        if (el.textContent !== text) el.textContent = text;
      });
      $$("[data-station-for=\"" + id + "\"]").forEach(function (el) {
        el.textContent = "Station clock " + NS.addSeconds(meta.stationTimeAtStart, t);
      });
      $$("[data-action=\"audio-toggle\"][data-id=\"" + id + "\"]").forEach(function (b) {
        var playing = !a.paused && !a.ended;
        var next = (playing ? "Pause" : (t > 0 && !a.ended ? "Resume" : "Play")) + " " + b.textContent.replace(/^(Play|Pause|Resume)\s*/, "");
        if (b.textContent !== next) b.textContent = next;
      });
    });
  }

  function playAudio(id) {
    var a = audioFor(id);
    if (a.ended) a.currentTime = 0;
    var p = a.play();
    if (p && p.catch) p.catch(function () { if (S && (S.screen === "briefing" || dialogs.exhibit)) toast("Press Play to hear the recording. The transcript is below it."); });
  }

  function updateAmbient() {
    if (!S) return;
    var want = S.prefs.sound && S.screen === "game" && D.rooms[S.room].ambientAudio;
    if (want) {
      if (!ambient) { ambient = new Audio(D.audio[D.rooms[S.room].ambientAudio].src); ambient.loop = true; ambient.volume = 0.35; }
      var p = ambient.play(); if (p && p.catch) p.catch(function () {});
    } else if (ambient) ambient.pause();
  }

  /* ================= start screen ================= */
  function renderStart() {
    stopTimerLoop();
    clearToasts();
    S = null;
    syncPause();
    document.body.className = "screen-start";
    var last = NS.store.last() || {};
    var crews = [];
    for (var i = 1; i <= 12; i++) crews.push("Crew " + i);
    app.innerHTML =
      "<main class=\"start\" style=\"background-image:url('" + D.rooms.gallery.background + "')\">" +
      "<form class=\"card start-card\" data-form=\"start\" aria-labelledby=\"start-title\">" +
      "<p class=\"kicker\">North Pole Dispatch · Christmas Eve · 20:50</p>" +
      "<h1 id=\"start-title\">The Missing North Star</h1>" +
      (D.gameplayFixture ? '<p class="tag">Temporary Year 7 test case</p>' : '') +
      "<p class=\"lede\">The sleigh's guidance beacon has vanished from its cradle. Your crew will find out how it left, who moved it, where it went and why the launch was held.</p>" +
      "<fieldset class=\"year-pick\"><legend>Year group</legend>" + ["7", "8", "9"].map(function (y) {
        return "<label class=\"year-card\"><input type=\"radio\" name=\"year\" value=\"" + y + "\"" + ((last.year || "7") === y ? " checked" : "") + " required>" +
          "<span class=\"year-name\">Year " + y + "</span><span class=\"year-topics\">" + esc(YEAR_TOPICS[y]) + "</span></label>";
      }).join("") + "</fieldset>" +
      "<div class=\"start-row\"><fieldset><legend>Lesson length</legend>" +
      "<label class=\"pill\"><input type=\"radio\" name=\"length\" value=\"50\" checked> 50 minutes</label>" +
      "<label class=\"pill\"><input type=\"radio\" name=\"length\" value=\"40\"> 40 minutes</label></fieldset>" +
      "<div class=\"field\"><label for=\"crew\">Crew label</label><select id=\"crew\" name=\"crew\">" +
      crews.map(function (c) { return "<option" + (last.crew === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></div>" +
      "<div class=\"field\"><label for=\"crewSize\">Crew members</label><select id=\"crewSize\" name=\"crewSize\">" +
      [2, 3, 4, 5].map(function (n) { return "<option value=\"" + n + "\"" + (n === 4 ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></div></div>" +
      "<p class=\"small\">Use your crew label only. Never type names anywhere in this game. Crew members are called A, B, C, D and E.</p>" +
      "<p id=\"start-saved\" class=\"small saved-note\" role=\"status\"></p>" +
      "<div class=\"start-actions\"><button type=\"submit\" class=\"btn primary big\">Start the investigation</button></div>" +
      "</form></main>";
    var form = $("form[data-form=start]");
    /* When the crew or year changes, preselect that save's length and crew size so resuming changes nothing by accident. */
    function syncToSave() {
      var sv = NS.store.load(form.crew.value, form.querySelector("input[name=year]:checked").value);
      if (!sv) return;
      var lr = form.querySelector("input[name=length][value=\"" + sv.length + "\"]");
      if (lr) lr.checked = true;
      if (sv.crewSize) form.crewSize.value = String(sv.crewSize);
    }
    form.addEventListener("change", function (e) {
      if (e.target && (e.target.name === "crew" || e.target.name === "year")) syncToSave();
      showSavedNote();
    });
    syncToSave();
    showSavedNote();
  }

  function showSavedNote() {
    var form = $("form[data-form=start]");
    if (!form) return;
    var crew = form.crew.value, year = form.querySelector("input[name=year]:checked").value;
    var saved = NS.store.load(crew, year);
    var note = $("#start-saved");
    var btn = $("button[type=submit]", form);
    if (saved) {
      var n = saved.notebook.length;
      var lengthNow = form.querySelector("input[name=length]:checked").value, sizeNow = form.crewSize.value;
      var changes = [];
      if (String(saved.length) !== lengthNow) changes.push("the lesson length changes from " + saved.length + " to " + lengthNow + " minutes");
      if (String(saved.crewSize) !== sizeNow) changes.push("the crew size changes from " + saved.crewSize + " to " + sizeNow);
      note.textContent = crew + " has saved Year " + year + " progress (" + n + " exhibit" + (n === 1 ? "" : "s") + " collected). Starting will resume it" +
        (changes.length ? " and " + changes.join(" and ") : "") + ". Use Reset in Settings to start again.";
      btn.textContent = "Resume " + crew + " · Year " + year;
    } else {
      note.textContent = "";
      btn.textContent = "Start the investigation";
    }
  }

  function startFromForm(form) {
    var opts = { crew: form.crew.value, year: form.querySelector("input[name=year]:checked").value,
                 length: form.querySelector("input[name=length]:checked").value, crewSize: form.crewSize.value };
    var saved = NS.store.load(opts.crew, opts.year);
    if (saved && saved.v === 1) {
      S = NS.upgradeState(saved);
      var changed = [];
      if (Number(opts.crewSize) !== S.crewSize) { S.crewSize = Number(opts.crewSize); S.navigator = S.navigator % S.crewSize; changed.push("crew of " + S.crewSize); }
      if (Number(opts.length) !== S.length) {
        S.length = Number(opts.length);
        if (S.length === 40) NS.applyShortLesson(S);
        var max = NS.phaseList(S).length - 1;
        if (S.timer.phase > max) S.timer.phase = max;
        var limit = NS.phaseList(S)[S.timer.phase].min * 60000;
        if (S.timer.elapsed > limit) S.timer.elapsed = limit;
        changed.push(S.length + "-minute lesson");
      }
      toast("Resumed " + S.crew + ", Year " + S.year + (changed.length ? " as a " + changed.join(", ") : "") + ".");
    } else {
      S = NS.newState(opts);
    }
    if (S.flags["verdict-accepted"] && NS.renderClaimChecks && !NS.evaluateVerdict(S).ok) {
      delete S.flags["verdict-accepted"];
      S.ending.stage = null;
      S.ending.retest = false;
      S.screen = "game";
      S.submissions = [];
    }
    NS.unsealIfReady(S);
    lastAvailable = null;
    compareSel = [];
    activeLead = null;
    applyPrefs();
    if (S.screen === "briefing") renderBriefing();
    else if (S.screen === "check") renderCheck();
    else if (S.screen === "summary") renderSummary();
    else {
      var chapter = NS.chapter(S);
      if (chapter && !NS.chapterRecord(S, chapter).introduced) NS.timerPause(S);
      renderGame();
      showChapterCard();
    }
    lastAvailable = availableSet();
    startTimerLoop();
    save(true);
  }

  function applyPrefs() {
    document.documentElement.classList.toggle("reduce-motion", !!S.prefs.reduceMotion);
  }

  /* ================= briefing ================= */
  function renderBriefing() {
    S.screen = "briefing";
    document.body.className = "screen-briefing";
    if (!S.v2 || NS.phaseId(S) === "orient") NS.timerStart(S);
    else NS.timerPause(S);
    var ex = D.exhibits[D.openingExhibit], p = D.portraits.noor;
    NS.inspect(S, ex.id, { room: "gallery", via: "Dispatch call to the Gallery team" });
    app.innerHTML =
      "<main class=\"briefing\" style=\"background-image:url('" + D.rooms.dispatch.background + "')\">" +
      "<section class=\"card briefing-card\" aria-labelledby=\"brief-title\">" +
      "<div class=\"briefing-grid\"><div class=\"briefing-side\"><img class=\"portrait\" src=\"" + p.src + "\" alt=\"" + esc(p.alt) + "\">" +
      "<div class=\"mission\"><p class=\"kicker\">Your four questions</p><ol>" +
      D.caseBoard.claims.map(function (c) { return "<li>" + esc(c.prompt) + "</li>"; }).join("") + "</ol></div></div>" +
      "<div><p class=\"kicker\">Incoming dispatch call · " + esc(ex.content.time) + " · " + esc(S.crew) + "</p>" +
      "<h1 id=\"brief-title\" tabindex=\"-1\">" + esc(ex.title) + "</h1>" +
      "<p class=\"speaker\">" + esc(p.speaker) + ", " + esc(p.role.toLowerCase()) + "</p>" +
      audioBlock("dispatch-briefing", "the call") +
      "<div class=\"brief-lines\">" + ex.content.lines.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "</div>" +
      "<p><button type=\"button\" class=\"btn primary big\" data-action=\"go-gallery\">Go to the Beacon Gallery</button></p>" +
      "<p class=\"small\">Crew of " + S.crewSize + ": members " + memberList() + ". Member A navigates first. Rotate before each big decision.</p>" +
      "</div></div></section></main>";
    $("#brief-title").focus();
    save();
  }

  function memberList() {
    var out = [];
    for (var i = 0; i < S.crewSize; i++) out.push(NS.memberLetter(i, S));
    return out.join(", ");
  }

  function hasOpeningTutorial() {
    return S.v2 || S.year === "7" || S.year === "9";
  }

  function openTutorial(starting) {
    var crew = S;
    openDialog({ id: "tutorial", size: "medium", kicker: "Dispatch", title: "How to play", live: false,
      render: function () {
        return "<ol class=\"tutorial-steps\">" +
          "<li><h3>Inspect evidence</h3><p>Select a hotspot in the picture or an object under <strong>In this room</strong>. Open the exhibit to save it in <strong>Notebook</strong>. Use the doors to explore.</p></li>" +
          "<li><h3>Compare clues</h3><p>Open <strong>Notebook</strong>, tick two exhibits and choose <strong>Compare selected</strong>. Use <strong>Timeline</strong> to check when things happened.</p></li>" +
          (S.v2 ? "<li><h3>Follow each chapter</h3><p>Read your <strong>Specialist files</strong>, interview witnesses with <strong>Present evidence</strong> and use the <strong>Case scroll</strong> to file your findings.</p></li>" : "") +
          "<li><h3>Submit your verdict</h3><p>In <strong>Case board</strong>, use <strong>Add exhibit</strong> and <strong>Pin</strong> to support each claim. Complete the deduction checks, explanations and challenge. Choose <strong>Submit verdict</strong>, then finish the crew check. Read the feedback and revise if needed.</p></li></ol>" +
          "<button type=\"button\" class=\"btn primary\" data-action=\"close-dialog\" data-dialog=\"tutorial\">" +
          (starting ? "Start investigating" : "Back to the case") + "</button>";
      },
      onClose: function () {
        if (crew !== S) return;
        S.flags["tutorial-seen"] = true;
        save(true);
        if (starting) showChapterCard();
      }
    });
  }

  /* ================= chapter tools ================= */
  function showChapterCard() {
    var chapter = NS.chapter(S);
    if (!chapter || S.screen !== "game" || (dialogs.tutorial && dialogs.tutorial.open)) return;
    var record = NS.chapterRecord(S, chapter);
    if (record.closed) { openChapterReveal(chapter); return; }
    if (record.introduced || (dialogs.chapter && dialogs.chapter.open)) return;
    NS.timerPause(S);
    var crew = S, first = chapter.id === "ch1" && !S.flags["tutorial-seen"];
    openDialog({ id: "chapter", className: "dispatch-card", size: "medium", kicker: "Dispatch · " + NS.phaseList(S)[S.timer.phase].label,
      title: chapter.title, live: false, render: function () {
        return '<p class="lede"><strong>' + esc(chapter.question) + '</strong></p><p>' + esc(chapter.opening) + '</p>' +
          (first ? '<ol class="chapter-quickstart" aria-label="How to play">' +
            '<li>Open a hotspot to file its evidence in <strong>Notebook</strong>.</li>' +
            '<li>Tick two notebook records and choose <strong>Compare selected</strong>.</li>' +
            '<li>Use <strong>Present evidence</strong> with witnesses. File your claims in <strong>Case board</strong> and <strong>Case scroll</strong>.</li></ol>' : '') +
          '<p class="small">The chapter clock starts when you enter.</p>' +
          '<button type="button" class="btn primary" data-action="close-dialog" data-dialog="chapter">Investigate this chapter</button>';
      },
      returnFocus: function () { var title = $("#room-title"); if (title) title.focus(); },
      onClose: function () {
        if (S !== crew || NS.chapter(S) !== chapter) return;
        record.introduced = true;
        if (first) S.flags["tutorial-seen"] = true;
        if (!S.timer.paused) NS.timerStart(S);
        tickClock();
        save(true);
      }
    });
  }

  function openScroll() {
    var chapter = NS.chapter(S);
    if (!chapter) return;
    if (NS.chapterRecord(S, chapter).closed) { openChapterReveal(chapter); return; }
    openDialog({ id: "scroll", className: "dispatch-card", size: "wide", kicker: NS.phaseList(S)[S.timer.phase].label, title: "Case scroll",
      render: function () { return NS.scrollHTML(S, chapter); }
    });
  }

  function openChapterReveal(chapter) {
    if (dialogs.chapterReveal && dialogs.chapterReveal.open) return;
    var record = NS.chapterRecord(S, chapter), reveal = chapter.reveal;
    openDialog({ id: "chapterReveal", className: "dispatch-card", size: "medium", kicker: "Dispatch · chapter filed",
      title: chapter.title, live: false, render: function () {
        return (record.carried.length ? '<p class="tag">Carried open: ' + record.carried.map(function (claim) { return NS.CLAIM_TITLES[claim]; }).join(", ") + '</p>' : '') +
          '<p class="lede">' + esc(NS.unseal(reveal.sealed)) + '</p>' + (reveal.audio ? audioBlock(reveal.audio, "Dispatch reveal") : '') +
          '<button type="button" class="btn primary" data-action="chapter-advance">' + (chapter.id === "ch3" ? "Open final report" : "Continue to the next chapter") + '</button>';
      }, onClose: function () { if (reveal.audio && audios[reveal.audio]) audios[reveal.audio].pause(); }
    });
  }

  function submitChapter() {
    var chapter = NS.chapter(S);
    if (!chapter) return;
    var status = NS.chapterStatus(S, chapter);
    if (!status.scroll || !status.breakthrough) return;
    predictionGate(chapter.id, "Before you file this chapter", "Which record most supports your claim, and why?", function () {
      var result = NS.fileChapterClaims(S, chapter);
      if (!result) return;
      if (result.ok) { finishChapter(false, false); return; }
      closeDialog("scroll");
      openBoard();
      var feedback = $(".verdict-status", dialogs.board);
      if (feedback) feedback.focus();
      save(true);
    });
  }

  function finishChapter(carry, teacher) {
    var chapter = NS.chapter(S);
    if (!chapter || !NS.closeChapter(S, { carry: carry, teacher: teacher && teacherMode })) return;
    Object.keys(dialogs).forEach(closeDialog);
    var b = $("#banner");
    if (b) b.hidden = true;
    update({ quiet: true });
    save(true);
    openChapterReveal(chapter);
  }

  function advanceChapter() {
    if (!NS.advanceChapter(S)) return;
    Object.keys(dialogs).forEach(closeDialog);
    update();
    save(true);
    if (NS.phaseId(S) === "final") openBoard();
    else showChapterCard();
  }

  function chapterSummary(last) {
    var v2 = NS.gameplay(S);
    var required = v2.chapters.filter(function (c) { return !(S.length === 40 && c.id === "ch1"); });
    var done = required.filter(function (c) { return !!S.breakthroughs[c.requiredBreakthrough]; }).length;
    var carried = NS.carriedClaims(S);
    return '<h2>Chapter progress</h2><ul class="plain-list">' +
      v2.chapters.map(function (chapter) {
        var r = NS.chapterRecord(S, chapter);
        return '<li>' + esc(chapter.title) + ': ' + (r.closed ? NS.mmss(r.elapsed) : "not filed") + ' · ' + r.attempts + ' scroll attempts' +
          (r.override ? ' · Dispatch override used' : '') + '</li>';
      }).join("") + '</ul><p>Witness breakthroughs: ' + done + ' of ' + required.length + ' required · ' +
      (Object.keys(S.breakthroughs).length - done) + ' optional.</p><p>Specialist re-reads: ' +
      NS.specialists(S).map(function (file) { return file.role + ' ' + Math.max(0, (S.specialistReads[file.id] || 0) - 1); }).join(" · ") +
      '</p><p>Claims carried open: ' + (carried.map(function (id) {
        return NS.CLAIM_TITLES[id] + ' (' + (last && last.results[id].status === "supported" ? "later fixed" : "still open") + ')';
      }).join(", ") || "none") + '.</p>';
  }

  /* ================= specialist files ================= */
  function openSpecialists() {
    if (!NS.gameplay(S)) return;
    openDialog({ id: "specialists", kicker: "Crew handoff", title: "Specialist files", size: "medium",
      render: function () { return NS.specialistListHTML(S); }
    });
  }

  function openSpecialist(id) {
    var file = NS.specialists(S).find(function (item) { return item.id === id; });
    if (!file || !NS.chapterAllows(S, file.chapter)) return;
    var view = { file: file, reading: false, timer: null, deadline: null, remaining: 60000, warned: false };
    specialistView = view;
    openDialog({ id: "specialist-file", kicker: "Crew handoff", title: file.title, size: "medium", live: false,
      render: function () {
        return NS.specialistFileHTML(S, file, view.reading, {
          label: specialistTimeLabel(view), paused: view.deadline === null, teacher: teacherVerified
        });
      },
      onClose: function () {
        clearInterval(view.timer);
        if (view === specialistView) specialistView = null;
        if (view.reading) NS.announce("Specialist file closed. Explain it to your crew.");
      }
    });
  }

  function beginSpecialistReading() {
    var view = specialistView;
    if (!view || view.reading || S.prefs.specialistMode === "printed" || !NS.readSpecialist(S, view.file)) return;
    view.reading = true;
    view.untimed = !!S.prefs.specialistUntimed;
    if (!view.untimed) view.deadline = Date.now() + view.remaining;
    refreshDialog("specialist-file");
    if ($(".specialist-body", dialogs["specialist-file"])) {
      var body = $(".specialist-body", dialogs["specialist-file"]);
      body.tabIndex = -1;
      body.focus();
    }
    update({ quiet: true });
    save(true);
    if (!view.untimed) view.timer = setInterval(function () { syncSpecialistClock(view); }, 250);
  }

  function specialistRemaining(view) {
    return view.deadline === null ? view.remaining : Math.max(0, view.deadline - Date.now());
  }

  function specialistTimeLabel(view) {
    var paused = view.reading && view.deadline === null;
    return (paused ? "Paused · " : "") + Math.ceil(specialistRemaining(view) / 1000) + " s";
  }

  function syncSpecialistClock(view) {
    var dlg = dialogs["specialist-file"];
    if (!dlg || !dlg.open || specialistView !== view) { clearInterval(view.timer); return; }
    var remaining = specialistRemaining(view);
    if (!remaining) { closeDialog("specialist-file"); return; }
    var clock = $("#specialist-clock", dlg), label = specialistTimeLabel(view);
    if (clock && clock.textContent !== label) clock.textContent = label;
    if (view.deadline !== null && remaining <= 15000 && !view.warned) {
      view.warned = true;
      NS.announce("15 seconds left to read.");
    }
  }

  function changeSpecialistClock(extend) {
    var view = specialistView, dlg = dialogs["specialist-file"];
    if (!teacherVerified || !view || !view.reading || view.untimed || !dlg || !dlg.open) return;
    var remaining = specialistRemaining(view);
    if (!remaining) { closeDialog("specialist-file"); return; }
    var paused = view.deadline === null;
    if (extend) {
      if (paused) view.remaining += 30000;
      else view.deadline += 30000;
    } else if (paused) {
      view.deadline = Date.now() + view.remaining;
    } else {
      view.remaining = remaining;
      view.deadline = null;
    }
    refreshDialog("specialist-file");
    syncSpecialistClock(view);
  }

  /* ================= witness interviews ================= */
  function openInterview(index) {
    var v2 = NS.gameplay(S), interview = v2 && v2.interviews[index];
    if (!interview || NS.interviewsAt(S, S.room).indexOf(interview) < 0) return;
    var session = { interview: interview, statements: {} };
    interviewView = session;
    openDialog({ id: "interview", kicker: D.rooms[interview.room].label, title: "Interview " + interview.speaker, size: "wide",
      render: function () { return NS.interviewHTML(S, interview, session.statements, notebookOptions(["case-board", "mara-final-interview"], true)); },
      onClose: function () { if (interviewView === session) interviewView = null; }
    });
  }

  function interviewStatement(id) {
    return interviewView && interviewView.interview.statements.find(function (item) { return item.id === id; });
  }

  function interviewEntry(id) {
    return interviewView.statements[id] || (interviewView.statements[id] = {});
  }

  function interviewAction(id, action) {
    var statement = interviewStatement(id);
    if (!statement) return;
    var entry = interviewEntry(id);
    if (action === "press") {
      entry.press = !entry.press;
      refreshDialog("interview");
      if (entry.press) NS.announce(statement.press);
    } else {
      entry.picker = true;
      delete entry.exhibit;
      delete entry.message;
      refreshDialog("interview");
      var select = document.getElementById("interview-record-" + id);
      if (select) select.focus();
    }
  }

  function submitInterview(form, kind) {
    var id = form.dataset.statement, statement = interviewStatement(id);
    if (!statement) return;
    var entry = interviewEntry(id), result;
    if (kind === "interview-evidence") {
      var exhibit = form.elements.exhibit.value;
      result = NS.presentEvidence(S, statement, exhibit);
      delete entry.choice;
      if (result.ok) {
        entry.exhibit = exhibit;
        entry.picker = false;
        delete entry.message;
      } else entry.message = result.message;
    } else {
      entry.choice = Number(form.elements.choice.value);
      result = NS.answerContradiction(S, interviewView.interview, statement, entry.exhibit, entry.choice);
      if (result.ok) {
        delete entry.exhibit;
        delete entry.message;
      } else entry.message = result.message;
    }
    update({ quiet: true });
    // Replace the submit control with the new choices or testimony, keeping the interaction local to this statement.
    if (result.ok) {
      var replacement = kind === "interview-evidence"
        ? $('form[data-statement="' + id + '"] input', dialogs.interview)
        : $('[data-action="open-exhibit"][data-id="' + result.id + '"]', dialogs.interview);
      if (replacement) replacement.focus();
    } else {
      var retry = $('form[data-statement="' + id + '"] button[type=submit]', dialogs.interview);
      if (retry) retry.focus();
    }
    NS.announce(result.message + (result.ok && kind === "interview-contradiction" ? " Testimony added to the notebook." : ""));
  }

  /* ================= game screen ================= */
  function renderGame() {
    S.screen = "game";
    document.body.className = "screen-game" + (S.prefs.highlight ? " highlight" : "");
    app.innerHTML =
      "<a class=\"skip\" href=\"#room-list\">Skip to the objects in this room</a>" +
      "<header class=\"topbar\" id=\"topbar\"></header>" +
      "<main class=\"scene\" id=\"scene\" aria-labelledby=\"room-title\">" +
      "<div class=\"scene-art\" id=\"scene-art\"><img id=\"room-img\" class=\"room-img\" alt=\"\">" +
      "<div class=\"room-caption\"><p class=\"kicker\" id=\"room-kicker\"></p><h1 id=\"room-title\" tabindex=\"-1\"></h1></div>" +
      "<div id=\"hotspots\" class=\"hotspots\"></div>" +
      "<div id=\"banner\" class=\"banner\" hidden></div></div>" +
      "<aside class=\"room-panel\" id=\"room-panel\" aria-label=\"Room controls\"></aside>" +
      "</main>";
    var img = $("#room-img");
    img.addEventListener("load", positionHotspots);
    if (window.ResizeObserver) new ResizeObserver(positionHotspots).observe($("#scene-art"));
    else window.addEventListener("resize", positionHotspots);
    enterRoom(S.room, true);
    renderTopbar();
    updateAmbient();
    syncPause();
    $("#room-title").focus();
  }

  function enterRoom(rid, initial) {
    S.room = rid;
    S.visited[rid] = true;
    var room = D.rooms[rid], img = $("#room-img");
    img.src = room.background;
    img.alt = room.alt;
    img.style.objectFit = S.prefs.fit === "contain" ? "contain" : "cover";
    img.style.objectPosition = "";
    $("#room-title").textContent = room.label;
    $("#room-kicker").textContent = S.crew + " · Year " + S.year;
    renderMarkers();
    renderRoomPanel();
    if (!initial) { $("#room-title").focus(); }
    updateAmbient();
    save();
  }

  function hotspotStatus(h) {
    var ids = h.exhibits.filter(function (id) { return NS.isAvailable(S, id) && id !== "case-board"; });
    var fresh = ids.filter(function (id) { return !S.inspected[id]; });
    if (h.id === "locker-q2" || h.id === "locker-q3") {
      var opened = S.flags["location:" + h.id.slice(-2).toUpperCase()];
      if (!opened) return { cls: "new", text: "closed" };
    }
    if (fresh.length) return { cls: "new", text: fresh.length + " to inspect" };
    if (NS.interviewsAt(S, S.room, h.id).length) return { cls: "new", text: "Witness here" };
    return { cls: "done", text: ids.length ? "inspected" : "" };
  }

  function renderMarkers() {
    var box = $("#hotspots");
    if (!box) return;
    var hs = NS.visibleHotspots(S, S.room);
    box.innerHTML = hs.map(function (h) {
      var st = hotspotStatus(h);
      return "<button type=\"button\" tabindex=\"-1\" class=\"hotspot " + st.cls + "\" data-action=\"hotspot\" data-hotspot=\"" + h.id + "\" data-x=\"" + h.x + "\" data-y=\"" + h.y + "\" aria-label=\"" + esc(h.label + (st.text ? ", " + st.text : "")) + "\">" +
        "<span class=\"ring\" aria-hidden=\"true\"></span><span class=\"hs-label\" aria-hidden=\"true\">" + esc(h.label) + "</span></button>";
    }).join("");
    positionHotspots();
  }

  /* Hotspot fractions are of the full image; map them through the object-fit transform. */
  function positionHotspots() {
    var scene = $("#scene-art"), img = $("#room-img");
    if (!scene || !img) return;
    var W = scene.clientWidth, H = scene.clientHeight;
    var iw = img.naturalWidth || 1672, ih = img.naturalHeight || 941;
    var cover = S.prefs.fit !== "contain";
    var scale = cover ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih);
    var ox = (W - iw * scale) / 2, oy = (H - ih * scale) / 2;
    var spots = $$(".hotspot", scene);
    if (cover && spots.length) {
      /* Slide the crop (never past the image edge) so every hotspot stays at least 30 px inside the scene. */
      var xs = spots.map(function (b) { return Number(b.dataset.x) * iw * scale; });
      var ys = spots.map(function (b) { return Number(b.dataset.y) * ih * scale; });
      ox = slideCrop(ox, Math.min.apply(null, xs), Math.max.apply(null, xs), W, iw * scale);
      oy = slideCrop(oy, Math.min.apply(null, ys), Math.max.apply(null, ys), H, ih * scale);
      img.style.objectPosition = ox + "px " + oy + "px";
    }
    spots.forEach(function (b) {
      var x = ox + Number(b.dataset.x) * iw * scale, y = oy + Number(b.dataset.y) * ih * scale;
      var clipped = x < 0 || y < 0 || x > W || y > H;
      x = Math.max(28, Math.min(W - 28, x));
      y = Math.max(28, Math.min(H - 28, y));
      b.style.left = x + "px";
      b.style.top = y + "px";
      b.classList.toggle("clipped", clipped);
      b.classList.toggle("label-left", x > W * 0.7);
      b.classList.remove("label-above");
    });
    /* Flip a label above its ring when it would overlap an earlier label (visible when highlighting is on). */
    if (document.body.classList.contains("highlight")) {
      var placed = [];
      $$(".hotspot .hs-label", scene).forEach(function (l) {
        var r = l.getBoundingClientRect();
        var hit = placed.some(function (q) { return r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; });
        if (hit) { l.parentNode.classList.add("label-above"); r = l.getBoundingClientRect(); }
        placed.push(r);
      });
    }
  }

  function slideCrop(off, lo, hi, view, full) {
    if (off + lo < 30) off = 30 - lo;
    if (off + hi > view - 30) off = Math.min(off, view - 30 - hi);
    return Math.max(view - full, Math.min(0, off));
  }

  function releasedDoors() {
    var rooms = NS.chapterRooms(S);
    return NS.adjacent(S.room).filter(function (room) { return rooms.indexOf(room) >= 0; });
  }

  function renderRoomPanel() {
    var panel = $("#room-panel");
    if (!panel) return;
    var hs = NS.visibleHotspots(S, S.room);
    var doors = releasedDoors();
    var conn = (D.exhibits["station-map"].content.connections || []);
    function connLabel(r) {
      var c = conn.filter(function (k) { return k.rooms.indexOf(r) >= 0 && k.rooms.indexOf(S.room) >= 0; })[0];
      return c ? c.label : "";
    }
    panel.innerHTML =
      "<h2 class=\"panel-title\" id=\"room-list\" tabindex=\"-1\">In this room</h2><ul class=\"object-list\">" +
      hs.map(function (h) {
        var st = hotspotStatus(h);
        return "<li><button type=\"button\" class=\"obj " + st.cls + "\" data-action=\"hotspot\" data-hotspot=\"" + h.id + "\"><span>" + esc(h.label) + "</span>" +
          (st.text ? "<span class=\"obj-status\">" + esc(st.text) + "</span>" : "") + "</button></li>";
      }).join("") + "</ul>" +
      "<label class=\"toggle\"><input type=\"checkbox\" data-action=\"toggle-highlight\"" + (S.prefs.highlight ? " checked" : "") + "> Highlight inspectable objects</label>" +
      "<h2 class=\"panel-title\">Doors</h2><ul class=\"door-list\">" +
      doors.map(function (r) {
        return "<li><button type=\"button\" class=\"door\" data-action=\"go-room\" data-room=\"" + r + "\"><span>" + esc(D.rooms[r].label) + "</span><span class=\"obj-status\">" + esc(connLabel(r)) + "</span></button></li>";
      }).join("") + "</ul>" +
      "<button type=\"button\" class=\"btn ghost small wide\" data-action=\"open-map\">Station map</button>" +
      (hasOpeningTutorial() ? "<button type=\"button\" class=\"btn ghost small wide\" data-action=\"open-tutorial\">How to play</button>" : "");
  }

  function renderTopbar() {
    var bar = $("#topbar");
    if (!bar) return;
    var phase = NS.phaseList(S)[S.timer.phase];
    var pinned = NS.CLAIM_IDS.reduce(function (n, c) { return n + (S.board[c].text.trim() || S.board[c].pins.length ? 1 : 0); }, 0);
    var chapter = NS.chapter(S);
    bar.innerHTML =
      "<div class=\"brand\"><span class=\"star\" aria-hidden=\"true\">✦</span><div><p class=\"kicker\">North Pole Dispatch</p><p class=\"brand-title\">The Missing North Star</p></div></div>" +
      "<div class=\"phase\" aria-live=\"off\"><span class=\"kicker" + (chapter ? " chapter-badge" : "") + "\">" + esc(phase.label) + (chapter ? "" : " · " + S.length + " min") + "</span><span class=\"clock\" id=\"clock\"></span></div>" +
      "<div class=\"navigator\"><span class=\"kicker\">Navigator</span><span class=\"nav-name\">Member " + NS.memberLetter(S.navigator % S.crewSize, S) + "</span>" +
      "<button type=\"button\" class=\"btn tiny ghost\" data-action=\"rotate\">Rotate</button></div>" +
      "<nav class=\"tools\" aria-label=\"Case tools\">" +
      "<button type=\"button\" class=\"btn\" data-action=\"open-notebook\">Notebook <span class=\"count\">" + S.notebook.length + "</span></button>" +
      "<button type=\"button\" class=\"btn\" data-action=\"open-board\">Case board <span class=\"count\">" + pinned + "/4</span></button>" +
      (chapter ? '<button type="button" class="btn primary" data-action="chapter-scroll">' +
        (NS.chapterRecord(S, chapter).closed ? "Chapter reveal" : "Case scroll") + '</button>' : "") +
      (S.v2 ? '<button type="button" class="btn" data-action="specialist-list">Specialist files</button>' : '') +
      "<button type=\"button\" class=\"btn\" data-action=\"open-hints\">Hints</button>" +
      "<button type=\"button\" class=\"btn ghost\" data-action=\"open-settings\">Settings</button>" +
      (teacherMode ? "<button type=\"button\" class=\"btn ghost\" data-action=\"open-teacher\">Teacher</button>" : "") + "</nav>";
    tickClock();
  }

  /* ================= hotspot panel ================= */
  function openHotspot(hid) {
    var h = D.rooms[S.room].hotspots.filter(function (x) { return x.id === hid; })[0];
    if (!h || NS.visibleHotspots(S, S.room).indexOf(h) < 0) return;
    openDialog({ id: "hotspot", kicker: D.rooms[S.room].label, title: h.label, size: "medium", render: function () { return hotspotHTML(h); } });
  }

  function exhibitCard(id, hid) {
    var ex = D.exhibits[id], img = D.exhibitImages[id];
    var portrait = portraitFor(id);
    var thumb = img ? img.src : portrait ? portrait.src : null;
    if (id === "case-board") {
      return "<li><button type=\"button\" class=\"ex-card special\" data-action=\"open-board\"><span class=\"kicker\">Dispatch</span><span class=\"ex-title\">Open the case board</span><span class=\"ex-meta\">Pin evidence to the four claims</span></button></li>";
    }
    return "<li><button type=\"button\" class=\"ex-card" + (S.inspected[id] ? " seen" : " fresh") + "\" data-action=\"open-exhibit\" data-id=\"" + id + "\" data-hotspot=\"" + (hid || "") + "\">" +
      (thumb ? "<img src=\"" + thumb + "\" alt=\"\" loading=\"lazy\">" : "<span class=\"ex-icon\" aria-hidden=\"true\">" + kindIcon(ex.kind) + "</span>") +
      "<span class=\"kicker\">" + esc(NS.kindLabel(ex.kind)) + (S.inspected[id] ? " · seen" : " · new") + "</span><span class=\"ex-title\">" + esc(ex.title) + "</span></button></li>";
  }

  function kindIcon(kind) {
    return { interview: "❝", transcript: "❝", record: "≡", "event-log": "≡", "data-table": "▦", chart: "∿", "graph-data": "∿",
             diagram: "△", "circuit-diagram": "⏚", map: "⌖", "interactive-specimen": "⚡", status: "◉", recording: "▶" }[kind] || "✦";
  }

  function hotspotHTML(h) {
    var html = "";
    var isLocker = h.id === "locker-q2" || h.id === "locker-q3";
    if (isLocker) {
      var code = h.id.slice(-2).toUpperCase();
      if (!S.flags["location:" + code]) {
        if (code === "Q3") return lockerCommitHTML();
        return "<p>Locker " + code + " is shut. Its brass label holder is empty.</p>" +
          "<button type=\"button\" class=\"btn primary\" data-action=\"open-locker\" data-value=\"" + code + "\">Open locker " + code + "</button>";
      }
      if (code === "Q2") html += "<p class=\"described\">A sealed tray from the Christmas kitchen sits inside. There is no equipment in this locker.</p>";
    }
    var interviews = NS.interviewsAt(S, S.room, h.id);
    interviews.forEach(function (interview) {
      var repeated = interviews.some(function (other) { return other !== interview && other.speaker === interview.speaker; });
      var label = "Interview " + interview.speaker + (repeated ? " · Chapter " + interview.chapter.slice(2) : "");
      html += '<p><button type="button" class="btn primary" data-action="open-interview" data-value="' +
        NS.gameplay(S).interviews.indexOf(interview) + '">' + esc(label) + '</button></p>';
    });
    var inYear = h.exhibits.filter(function (id) { return NS.inYear(S, id) && NS.chapterExhibitOpen(S, id); });
    var avail = inYear.filter(function (id) { return NS.isAvailable(S, id); });
    var locked = inYear.filter(function (id) { return !NS.isAvailable(S, id); });
    if (avail.length) html += "<ul class=\"ex-grid\">" + avail.map(function (id) { return exhibitCard(id, h.id); }).join("") + "</ul>";
    else if (!isLocker && !interviews.length) html += "<p>Nothing here is open to inspect yet.</p>";
    var lockedTexts = [];
    locked.forEach(function (id) {
      var t = NS.lockedHint(NS.gateOf(id));
      if (lockedTexts.indexOf(t) < 0) lockedTexts.push(t);
    });
    if (lockedTexts.length) html += "<ul class=\"locked-list\">" + lockedTexts.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    NS.lookupsFor(S, S.room, h.id).forEach(function (lk) {
      html += "<form class=\"lookup\" data-form=\"lookup\" data-lookup=\"" + lk.id + "\"><h3 class=\"sub\">Records lookup: " + esc(lk.label.toLowerCase()) + "</h3>" +
        "<p class=\"small\">" + esc(lk.help) + "</p><div class=\"lookup-row\"><label class=\"sr-only\" for=\"lk-" + lk.id + "\">" + esc(lk.label) + "</label>" +
        "<input id=\"lk-" + lk.id + "\" name=\"code\" autocomplete=\"off\" spellcheck=\"false\" placeholder=\"" + esc(lk.label) + "\">" +
        "<button type=\"submit\" class=\"btn\">Look up</button></div><p class=\"lookup-result\" role=\"status\"></p></form>";
    });
    return html;
  }

  /* Locker Q3 opens only when the crew names records that point to it (choices persist across re-renders). */
  function lockerCommitHTML() {
    var groups = D.lockerCommit[S.year] || [];
    var sel = S.locker.sel || {};
    return "<p>Locker Q3 is shut. Its brass label holder is empty. Quarantine opens a locker only for a crew that can say which records point to it.</p>" +
      "<form class=\"lookup\" data-form=\"locker-commit\"><h3 class=\"sub\">Which records point to locker Q3?</h3>" +
      groups.map(function (g, i) {
        return "<div class=\"field\"><label for=\"lc-" + i + "\">Record " + (i + 1) + ": " + esc(g.need) + "</label>" +
          "<select id=\"lc-" + i + "\" name=\"r" + i + "\" data-bind=\"locker.sel." + i + "\"><option value=\"\">Choose from your notebook</option>" +
          S.notebook.map(function (n) { return "<option value=\"" + n.id + "\"" + (sel[i] === n.id ? " selected" : "") + ">" + esc(D.exhibits[n.id].title) + "</option>"; }).join("") +
          "</select></div>";
      }).join("") +
      "<p class=\"btn-row\"><button type=\"submit\" class=\"btn primary\">Open locker Q3</button></p>" +
      (S.locker.feedback ? "<p class=\"feedback warn\"><strong>Not yet:</strong> " + esc(S.locker.feedback) + "</p>" : "") + "</form>";
  }

  /* ================= exhibit viewer ================= */
  function portraitFor(id) {
    var out = null;
    Object.keys(D.portraits).forEach(function (k) { if (D.portraits[k].exhibits.indexOf(id) >= 0) out = D.portraits[k]; });
    return out;
  }
  function audioIdFor(id) {
    var out = null;
    Object.keys(D.audio).forEach(function (k) { if (D.audio[k].exhibit === id) out = k; });
    return out;
  }

  function openExhibit(id, meta) {
    if (!NS.isAvailable(S, id)) { toast("That record is not open yet."); return; }
    NS.unsealIfReady(S);
    if (id === "case-board") { openBoard(); return; }
    meta = meta || {};
    var hotspotLabel = null;
    if (meta.hotspot) {
      var h = D.rooms[S.room].hotspots.filter(function (x) { return x.id === meta.hotspot; })[0];
      if (h) hotspotLabel = h.label;
    }
    NS.inspect(S, id, { room: meta.hotspot ? S.room : D.exhibits[id].room, hotspot: hotspotLabel });
    var ex = D.exhibits[id];
    openDialog({ id: "exhibit", size: "wide", kicker: NS.kindLabel(ex.kind) + " · " + (D.rooms[ex.room] ? D.rooms[ex.room].label : ""),
                 title: ex.title, render: function () { return exhibitHTML(id); } });
    syncAudioUI();
    update();
  }

  function mediaHTML(id) {
    var html = "", img = D.exhibitImages[id], extra = D.extraImages[id], portrait = portraitFor(id), aid = audioIdFor(id);
    if (img) html += "<figure class=\"ex-figure\"><img src=\"" + img.src + "\" alt=\"" + esc(img.alt) + "\">" +
      "<button type=\"button\" class=\"btn tiny ghost\" data-action=\"zoom\" data-id=\"" + id + "\">Enlarge image</button></figure>";
    if (extra) html += "<figure class=\"ex-figure\"><img src=\"" + extra.src + "\" alt=\"" + esc(extra.alt) + "\" loading=\"lazy\"><figcaption>Close-up photograph</figcaption></figure>";
    if (portrait && !img) html += "<figure class=\"ex-figure portrait-fig\"><img class=\"portrait\" src=\"" + portrait.src + "\" alt=\"" + esc(portrait.alt) + "\"><figcaption>" + esc(portrait.speaker + ", " + portrait.role.toLowerCase()) + "</figcaption></figure>";
    if (aid) html += audioBlock(aid, D.audio[aid].type === "speech" ? "message" : "recording");
    return html;
  }

  function provenanceHTML(id) {
    var n = S.notebook.filter(function (x) { return x.id === id; })[0], ex = D.exhibits[id];
    var bits = [];
    if (n) {
      bits.push("Found in " + (D.rooms[n.room] ? D.rooms[n.room].label : n.room) + (n.hotspot ? " · " + n.hotspot : ""));
      if (n.via) bits.push(n.via);
      bits.push("Collected " + NS.clock(n.at));
    }
    var src = NS.sourceOf(ex);
    if (src) bits.push("Source: " + src);
    return "<p class=\"provenance\">" + bits.map(esc).join(" <span aria-hidden=\"true\">·</span> ") + "</p>";
  }

  function exhibitHTML(id) {
    var ex = D.exhibits[id];
    var media = mediaHTML(id);
    var body;
    if (id === "y7-gallery-circuit-test") body = NS.circuitView(S);
    else if (ex.kind === "testimony") body = '<blockquote class="witness-reply"><p><strong>' + esc(ex.content.speaker) + '</strong> · Testimony (a claim; back it with a record)</p><p>' + esc(ex.content.quote) + '</p></blockquote>' + NS.testimonyLeadHTML(ex);
    else body = NS.renderContent(ex, S);
    var optional = S.length === 40 && (D.optionalIn40[S.year] || []).indexOf(id) >= 0;
    var html = "<div class=\"exhibit" + (media ? " has-media" : "") + (id === "y7-gallery-circuit-test" ? " interactive" : "") + "\">" +
      (media ? "<div class=\"ex-media\">" + media + "</div>" : "") +
      "<div class=\"ex-text\">" + provenanceHTML(id) + (optional ? "<p class=\"tag\">Optional corroboration in a 40-minute lesson</p>" : "") + body;
    var speaker = (ex.content && ex.content.speaker && ex.kind === "interview") ? ex.content.speaker : null;
    if (!S.v2 && speaker && D.reactions[speaker] && id !== "mara-final-interview") {
      html += "<form class=\"present\" data-form=\"present\" data-speaker=\"" + esc(speaker) + "\"><h3 class=\"sub\">Reopen the interview with an exhibit</h3>" +
        "<div class=\"lookup-row\"><label class=\"sr-only\" for=\"present-sel\">Exhibit to show " + esc(speaker) + "</label><select id=\"present-sel\" name=\"id\">" + notebookOptions([id]) + "</select>" +
        "<button type=\"submit\" class=\"btn\">Show " + esc(speaker) + "</button></div><div class=\"reaction\" role=\"status\" aria-live=\"polite\"></div></form>";
    }
    if (id === "mara-final-interview") {
      html += "<div class=\"next-step\"><p>Mara asks Dispatch to retest the beacon before relaunch.</p><button type=\"button\" class=\"btn primary\" data-action=\"open-exhibit\" data-id=\"dispatch-retest\">Go to the Dispatch hold status</button></div>";
    }
    if (id === "dispatch-retest") {
      html += "<div class=\"next-step\">" + (S.ending.retest
        ? "<p class=\"feedback ok\">" + esc(ex.content.confirmation) + "</p><button type=\"button\" class=\"btn primary\" data-action=\"begin-check\">Begin the individual check</button>"
        : "<button type=\"button\" class=\"btn primary big\" data-action=\"request-retest\">" + esc(ex.content.actionLabel) + "</button>") + "</div>";
    }
    html += relatedHTML(id) + toolsHTML(id) + "</div></div>";
    if (S.length === 40) {
      var side = (ex.relatedExhibits || []).filter(function (r) { return NS.inNotebook(S, r) && NS.isAvailable(S, r); })[0];
      if (side) {
        html = "<div class=\"side-by-side\"><div>" + html + "</div><aside class=\"connected-side\" aria-label=\"Connected record\"><p class=\"kicker\">Connected record, shown side by side</p><h3>" +
          esc(D.exhibits[side].title) + "</h3>" + (D.exhibitImages[side] ? "<img src=\"" + D.exhibitImages[side].src + "\" alt=\"" + esc(D.exhibitImages[side].alt) + "\">" : "") +
          NS.renderContent(D.exhibits[side], S) + "</aside></div>";
      }
    }
    return html;
  }

  function relatedHTML(id) {
    var rel = (D.exhibits[id].relatedExhibits || []).filter(function (r) { return NS.inNotebook(S, r) && NS.isAvailable(S, r); });
    if (!rel.length) return "";
    return "<div class=\"related\"><h3 class=\"sub\">Connected records in your notebook</h3><ul class=\"chip-list\">" +
      rel.map(function (r) { return "<li><button type=\"button\" class=\"chip\" data-action=\"compare-pair\" data-id=\"" + id + "\" data-value=\"" + r + "\">Compare with " + esc(D.exhibits[r].title) + "</button></li>"; }).join("") + "</ul></div>";
  }

  function claimsPinning(id) {
    return NS.CLAIM_IDS.filter(function (c) { return S.board[c].pins.indexOf(id) >= 0; });
  }

  function toolsHTML(id) {
    var pinnedTo = claimsPinning(id);
    return "<div class=\"ex-tools\">" +
      "<form data-form=\"pin\" data-id=\"" + id + "\" class=\"inline-form\"><label for=\"pin-" + id + "\">Pin to claim</label><select id=\"pin-" + id + "\" name=\"claim\">" +
      NS.CLAIM_IDS.map(function (c) { return "<option value=\"" + c + "\">" + NS.CLAIM_TITLES[c] + (pinnedTo.indexOf(c) >= 0 ? " (pinned)" : "") + "</option>"; }).join("") +
      "</select><button type=\"submit\" class=\"btn small\">Pin</button></form>" +
      "<form data-form=\"compare\" data-id=\"" + id + "\" class=\"inline-form\"><label for=\"cmp-" + id + "\">Compare with</label><select id=\"cmp-" + id + "\" name=\"other\">" + notebookOptions([id]) +
      "</select><button type=\"submit\" class=\"btn small\">Side by side</button></form>" +
      (pinnedTo.length ? "<p class=\"small\">Pinned to: " + pinnedTo.map(function (c) { return NS.CLAIM_TITLES[c]; }).join(", ") + "</p>" : "") + "</div>";
  }

  function notebookOptions(exclude, grouped) {
    exclude = exclude || [];
    var items = S.notebook.filter(function (n) { return exclude.indexOf(n.id) < 0 && (!S.v2 || NS.isAvailable(S, n.id)); });
    if (!items.length) return '<option value="">No other exhibits yet</option>';
    function option(n) {
      return '<option value="' + esc(n.id) + '">' + esc(D.exhibits[n.id].title) + '</option>';
    }
    if (!grouped) return items.map(option).join("");
    var byRoom = indexNotebookByRoom(items);
    return Object.keys(D.rooms).filter(function (room) { return byRoom[room]; }).map(function (room) {
      return '<optgroup label="' + esc(D.rooms[room].label) + '">' + byRoom[room].map(option).join("") + '</optgroup>';
    }).join("");
  }

  function indexNotebookByRoom(items) {
    var byRoom = Object.create(null);
    items.forEach(function (n) { (byRoom[n.room] = byRoom[n.room] || []).push(n); });
    return byRoom;
  }

  function openZoom(id) {
    var img = D.exhibitImages[id];
    openDialog({ id: "zoom", size: "full", kicker: "Image", title: D.exhibits[id].title, live: false,
                 render: function () { return "<img class=\"zoomed\" src=\"" + img.src + "\" alt=\"" + esc(img.alt) + "\">"; } });
  }

  /* ================= comparison ================= */
  function openCompare(a, b) {
    if (!a || !b || a === b) { toast("Choose two different exhibits to compare."); return; }
    openDialog({ id: "compare", size: "full", kicker: "Side-by-side comparison", title: D.exhibits[a].title + " and " + D.exhibits[b].title,
      render: function () {
        return "<div class=\"compare\">" + [a, b].map(function (id) {
          var ex = D.exhibits[id], img = D.exhibitImages[id];
          return "<section class=\"compare-col\" aria-label=\"" + esc(ex.title) + "\"><p class=\"kicker\">" + esc(NS.kindLabel(ex.kind)) + "</p><h3>" + esc(ex.title) + "</h3>" +
            provenanceHTML(id) + (img ? "<img src=\"" + img.src + "\" alt=\"" + esc(img.alt) + "\">" : "") + NS.renderContent(ex, S) + "</section>";
        }).join("") + "</div>";
      } });
  }

  /* ================= notebook ================= */
  function openNotebook(tab) {
    openDialog({ id: "notebook", size: "wide", kicker: S.crew + " · Year " + S.year, title: "Evidence notebook",
                 render: function () { return notebookHTML(tab || "list"); } });
  }

  function notebookHTML(tab) {
    var tabs = "<div class=\"tabs\" role=\"group\" aria-label=\"Notebook views\">" +
      [["list", "Exhibits (" + S.notebook.length + ")"], ["timeline", "Timeline"]].map(function (t) {
        return "<button type=\"button\" class=\"tab\" aria-pressed=\"" + (tab === t[0]) + "\" data-action=\"notebook-tab\" data-value=\"" + t[0] + "\">" + t[1] + "</button>";
      }).join("") + "</div>";
    if (tab === "timeline") {
      var rows = NS.timeline(S);
      return tabs + "<div><p class=\"small\">Every timed entry from the exhibits you have collected, in station-clock order.</p>" +
        (rows.length ? "<div class=\"table-wrap\"><table class=\"timeline\"><thead><tr><th scope=\"col\">Station time</th><th scope=\"col\">Entry</th><th scope=\"col\">Exhibit</th></tr></thead><tbody>" +
          rows.map(function (r) { return "<tr><th scope=\"row\">" + esc(r.time) + "</th><td>" + esc(r.text) + "</td><td><button type=\"button\" class=\"link\" data-action=\"open-exhibit\" data-id=\"" + r.id + "\">" + esc(r.title) + "</button></td></tr>"; }).join("") +
          "</tbody></table></div>" : "<p>No timed records yet.</p>") + "</div>";
    }
    var byRoom = indexNotebookByRoom(S.notebook.filter(function (n) { return !S.v2 || NS.isAvailable(S, n.id); }));
    var html = tabs + "<div><div class=\"compare-bar\"><p>Tick two exhibits to compare them side by side. Selected: " + compareSel.length + " of 2.</p>" +
      "<button type=\"button\" class=\"btn\" data-action=\"compare-selected\"" + (compareSel.length === 2 ? "" : " disabled") + ">Compare selected</button></div>";
    Object.keys(D.rooms).forEach(function (rid) {
      if (!byRoom[rid]) return;
      html += "<h3 class=\"sub\">" + esc(D.rooms[rid].label) + "</h3><ul class=\"nb-list\">" + byRoom[rid].map(function (n) {
        var ex = D.exhibits[n.id], src = NS.sourceOf(ex), times = NS.timesOf(ex).map(function (t) { return t.time; });
        var checked = compareSel.indexOf(n.id) >= 0;
        return "<li class=\"nb-item\"><input type=\"checkbox\" id=\"nb-" + n.id + "\" data-action=\"compare-toggle\" data-id=\"" + n.id + "\"" + (checked ? " checked" : "") + (!checked && compareSel.length >= 2 ? " disabled" : "") + ">" +
          "<label class=\"sr-only\" for=\"nb-" + n.id + "\">Select " + esc(ex.title) + " for comparison</label>" +
          "<div><button type=\"button\" class=\"link nb-title\" data-action=\"open-exhibit\" data-id=\"" + n.id + "\">" + esc(ex.title) + "</button>" +
          "<p class=\"small\">" + esc(NS.kindLabel(ex.kind)) + " · found " + esc(n.hotspot ? n.hotspot.toLowerCase() : (n.via || "in " + D.rooms[n.room].label)) + " at " + NS.clock(n.at) +
          (src ? " · source: " + esc(src) : "") + (times.length ? " · times: " + esc(times.slice(0, 4).join(", ")) + (times.length > 4 ? "…" : "") : "") + "</p>" +
          (claimsPinning(n.id).length ? "<p class=\"small pinned-note\">Pinned to " + claimsPinning(n.id).map(function (c) { return NS.CLAIM_TITLES[c]; }).join(", ") + "</p>" : "") +
          "</div></li>";
      }).join("") + "</ul>";
    });
    return html + "</div>";
  }

  /* ================= case board ================= */
  function openBoard() {
    openDialog({ id: "board", size: "full", kicker: "Dispatch case board · " + S.crew, title: "Case board", render: boardHTML });
  }

  function boardHTML() {
    var last = S.submissions[S.submissions.length - 1];
    var v2 = NS.gameplay(S), phase = NS.phaseId(S), chapter = NS.chapter(S);
    var final = !v2 || phase === "final" || phase === "individual";
    var visibleClaims = final ? NS.CLAIM_IDS : v2.chapters.filter(function (c) { return NS.chapterAllows(S, c.id); })
      .reduce(function (ids, c) { return ids.concat(c.claims); }, []);
    var carried = NS.carriedClaims(S);
    var chapterSubmissions = chapter ? NS.chapterRecord(S, chapter).submissions || [] : [];
    var filed = chapterSubmissions[chapterSubmissions.length - 1];
    var html = "<p class=\"lede\">" + esc(D.caseBoard.instructions) + " Each claim also asks you to check your deduction: work out the key values and choose the interpretation your records support.</p>";
    if (last) {
      var nOk = NS.CLAIM_IDS.filter(function (c) { return last.results[c].status === "supported"; }).length;
      html += "<p class=\"verdict-status\" tabindex=\"-1\">Submission " + S.submissions.length + ": " + nOk + " of 4 claims supported" +
        (last.challenge ? (last.challenge.status === "supported" ? "; challenge submitted for teacher review" : "; challenge needs more") : "") +
        (last.ok ? ". Verdict accepted." : ". Revise the parts marked below, then resubmit.") + "</p>";
    }
    if (filed) {
      html += '<p class="verdict-status" tabindex="-1">Chapter submission ' + chapterSubmissions.length +
        '. Read the feedback on your claims, then return to the case scroll to file them again.</p>';
    }
    if (S.flags["verdict-accepted"]) {
      html += "<div class=\"accepted\"><p class=\"kicker\">Verdict accepted</p><h3>Dispatch accepts your case.</h3><p>Every claim is supported by pinned evidence and an explanation. Mara has asked to speak to Dispatch.</p>" +
        "<button type=\"button\" class=\"btn primary\" data-action=\"open-exhibit\" data-id=\"mara-final-interview\">Hear Mara's final interview</button></div>";
    }
    if (S.length === 40) html += "<p class=\"tag\">40-minute lesson: Dispatch has pinned the shared timeline exhibits for you. Check them and add the rest.</p>";
    if (v2 && final) html += '<details class="filed-scrolls" open><summary>Filed case scrolls</summary><ol>' + NS.filedScrollHTML(S) + '</ol></details>';
    if (chapter) html += '<p><button type="button" class="btn ghost" data-action="chapter-scroll">Open case scroll</button></p>';
    html += "<fieldset class=\"claims claims-fieldset\"" + (S.flags["verdict-accepted"] ? " disabled" : "") + ">";
    D.caseBoard.claims.forEach(function (claim) {
      var cid = claim.id, b = S.board[cid], res = filed ? filed.results[cid] : last && last.results[cid];
      if (visibleClaims.indexOf(cid) < 0) return;
      var badge = res ? ({ supported: ["ok", "Supported"], evidence: ["warn", "Needs evidence"], explain: ["warn", "Needs explanation"], deduction: ["warn", "Check your deduction"] }[res.status] || ["warn", "Revise"]) : ["", "Not yet submitted"];
      if (carried.indexOf(cid) >= 0 && (!res || res.status !== "supported")) badge = ["warn", "Carried open"];
      html += "<section class=\"claim\" aria-labelledby=\"claim-" + cid + "\"><header><p class=\"kicker\">Claim · " + NS.CLAIM_TITLES[cid] + "</p>" +
        "<span class=\"badge " + badge[0] + "\">" + badge[1] + "</span></header><h3 id=\"claim-" + cid + "\">" + esc(claim.prompt) + "</h3>" +
        "<ul class=\"chip-list pins\" aria-label=\"Pinned exhibits\">" + (b.pins.length ? b.pins.map(function (id) {
          return "<li class=\"chip pin\"><button type=\"button\" class=\"link\" data-action=\"open-exhibit\" data-id=\"" + id + "\">" + esc(D.exhibits[id].title) + "</button>" +
            "<button type=\"button\" class=\"unpin\" data-action=\"unpin\" data-claim=\"" + cid + "\" data-id=\"" + id + "\" aria-label=\"Unpin " + esc(D.exhibits[id].title) + " from " + NS.CLAIM_TITLES[cid] + "\">✕</button></li>";
        }).join("") : "<li class=\"empty\">No exhibits pinned yet.</li>") + "</ul>" +
        "<form class=\"inline-form\" data-form=\"board-pin\" data-claim=\"" + cid + "\"><label for=\"bp-" + cid + "\">Add exhibit</label><select id=\"bp-" + cid + "\" name=\"id\">" +
        notebookOptions(b.pins.concat(["case-board"])) + "</select><button type=\"submit\" class=\"btn small\">Pin</button></form>" +
        "<label class=\"textarea-label\" for=\"exp-" + cid + "\">Explanation: what each exhibit establishes and how it connects to the next</label>" +
        "<textarea id=\"exp-" + cid + "\" rows=\"4\" data-bind=\"board." + cid + ".text\">" + esc(b.text) + "</textarea>" +
        "<p class=\"small wordcount\" data-count-for=\"board." + cid + ".text\">" + NS.wordCount(b.text) + " words</p>" +
        "<p class=\"small name-warn\" data-name-warn-for=\"board." + cid + ".text\"" + (NS.looksLikeName(b.text) ? "" : " hidden") + ">This looks as if it may contain a name. Use member letters only.</p>";
      if (NS.renderClaimChecks) html += NS.renderClaimChecks(S, cid);
      if (res && res.status !== "supported") html += "<p class=\"feedback warn\"><strong>Next step:</strong> " + esc(res.next) + "</p>";
      if (res && res.status === "supported") html += "<p class=\"feedback ok\">The pinned records support this claim and your explanation connects them.</p>";
      if (res) res.cautions.forEach(function (c) { html += "<p class=\"feedback note\"><strong>" + esc(D.exhibits[c.id].title) + ":</strong> " + esc(c.text) + "</p>"; });
      html += "</section>";
    });
    if (final && NS.renderChallenge) html += NS.renderChallenge(S, last ? last.challenge : null);
    html += "</fieldset><div class=\"board-actions\">" +
      (last ? "<p class=\"small\">Submissions so far: " + S.submissions.length + ". Revise the claims marked above, then resubmit.</p>" : "") +
      (!final || S.flags["verdict-accepted"] ? "" : "<button type=\"button\" class=\"btn primary big\" data-action=\"submit-verdict\">" + esc(D.caseBoard.submitLabel) + "</button>") + "</div>";
    return html;
  }

  function submitVerdict() {
    var phase = NS.phaseId(S);
    if (S.v2 && phase !== "final" && phase !== "individual") return;
    predictionGate("verdict", "Before you submit your verdict", "Which claim do you think is weakest, and why?", function () {
      var result = NS.evaluateVerdict(S);
      S.submissions.push(result);
      if (result.ok) {
        S.flags["verdict-accepted"] = true;
        S.ending.stage = "accepted";
        NS.unsealIfReady(S);
        NS.announce("Verdict accepted. Mara's final interview is open at Dispatch.");
      } else {
        var n = NS.CLAIM_IDS.filter(function (c) { return result.results[c].status === "supported"; }).length;
        NS.announce(n + " of 4 claims supported. Read the next steps on the board, revise and resubmit.");
      }
      update();
      if (dialogs.board) {
        var st = $(".verdict-status", dialogs.board);
        if (st) { $(".sheet-body", dialogs.board).scrollTop = 0; st.focus(); }
      }
    });
  }

  /* Rotate navigator and collect quick individual predictions before a major submission. */
  function predictionGate(context, title, question, done) {
    var next = (S.navigator + 1) % S.crewSize;
    openDialog({ id: "predict", size: "medium", kicker: "Crew check", title: title, live: false, render: function () {
      var fields = "";
      for (var i = 0; i < S.crewSize; i++) {
        var L = NS.memberLetter(i, S);
        fields += "<div class=\"field\"><label for=\"pred-" + L + "\">Member " + L + "</label><input id=\"pred-" + L + "\" name=\"m" + i + "\" autocomplete=\"off\" maxlength=\"160\"></div>";
      }
      return "<form data-form=\"predict\"><p class=\"step\"><span class=\"kicker\">1 · Rotate</span> Hand the keyboard to <strong>Member " + NS.memberLetter(next, S) + "</strong>. They navigate the next stage.</p>" +
        "<p class=\"step\"><span class=\"kicker\">2 · Predict on your own</span> " + esc(question) + " Each member writes one short line before you see the result. No names: use your member letter.</p>" +
        "<div class=\"pred-grid\">" + fields + "</div>" +
        "<label class=\"toggle\"><input type=\"checkbox\" name=\"aloud\"> We shared our predictions aloud or on paper instead</label>" +
        "<p class=\"form-error\" role=\"alert\"></p><button type=\"submit\" class=\"btn primary\">Submit</button></form>";
    } });
    predictionGate._pending = { context: context, done: done, next: next };
  }

  /* ================= hints ================= */
  function openHints() {
    openDialog({ id: "hints", size: "wide", kicker: "Ask Dispatch", title: "Hints", render: hintsHTML });
  }

  function hintsHTML() {
    var leads = NS.leads(S);
    var chapter = NS.chapter(S), elapsed = chapter && NS.phaseRemaining(S) <= 0;
    var stage = elapsed ? NS.chapterRecord(S, chapter) : null;
    var override = stage && !stage.closed ? '<section class="dispatch-nudge"><h3>Dispatch override</h3>' +
      (stage.override ? '<p>' + esc(chapter.stuckNudge) + '</p>' : '<button class="btn" type="button" data-action="chapter-override">Ask Dispatch for a lead</button>') +
      (NS.phaseRemaining(S) <= -120000 ? '<p><button class="btn" type="button" data-action="chapter-carry">File as open</button></p>' : '') + '</section>' : '';
    if (!leads.length) return override + '<p>No leads are open yet.</p>';
    if (!leads.some(function (lead) { return lead.id === activeLead; })) {
      var firstOpen = leads.filter(function (l) { var p = NS.leadProgress(S, l); return p.found < p.total; })[0];
      activeLead = (firstOpen || leads[0]).id;
    }
    var html = "<p class=\"lede\">Try for yourselves first. Each lead has three hints: where to look, two records to compare, then a targeted scaffold. Your teacher can see how many you used.</p>" + override + "<div class=\"hint-layout\"><ul class=\"lead-list\" aria-label=\"Leads\">";
    leads.forEach(function (l) {
      var p = NS.leadProgress(S, l), used = S.hints[l.id] || 0;
      html += "<li><button type=\"button\" class=\"lead" + (activeLead === l.id ? " active" : "") + "\" aria-pressed=\"" + (activeLead === l.id) + "\" data-action=\"hint-lead\" data-lead=\"" + l.id + "\">" +
        "<span>" + esc(l.title) + "</span><span class=\"obj-status\">" + p.found + "/" + p.total + " records · " + used + "/3 hints</span></button></li>";
    });
    html += "</ul><div class=\"ladder\">";
    var lead = leads.filter(function (l) { return l.id === activeLead; })[0];
    if (lead) {
      var level = S.hints[lead.id] || 0;
      html += "<h3>" + esc(lead.title) + "</h3>" + (lead.question && lead.question !== lead.title ? "<p>" + esc(lead.question) + "</p>" : "");
      var optional = D.optionalIn40[S.year] || [];
      if (S.length === 40 && (optional.indexOf(lead.id) >= 0 || lead.evidence.filter(function (id) { return NS.inYear(S, id); }).every(function (id) { return optional.indexOf(id) >= 0; }))) {
        html += "<p class=\"tag\">Optional corroboration in a 40-minute lesson</p>";
      }
      var prog = NS.leadProgress(S, lead), allFound = prog.found >= prog.total;
      html += "<ol class=\"rungs\">";
      html += "<li class=\"rung" + (level >= 1 ? " shown" : "") + "\"><p class=\"kicker\">Hint 1 · Where to look</p>" + (level >= 1
        ? "<p>" + esc(lead.location && !allFound ? lead.location + " " : "") + esc(NS.locationHint(S, lead)) + "</p>" : "") + "</li>";
      var pair = lead.compare.filter(function (id) { return NS.inYear(S, id); }).slice(0, 2);
      var pairText = pair.length === 2
        ? "Put <strong>" + esc(D.exhibits[pair[0]].title) + "</strong> beside <strong>" + esc(D.exhibits[pair[1]].title) + "</strong>."
        : "Open <strong>" + esc(D.exhibits[pair[0]].title) + "</strong> and compare it with the record it connects to in your notebook.";
      html += "<li class=\"rung" + (level >= 2 ? " shown" : "") + "\"><p class=\"kicker\">Hint 2 · Two records to compare</p>" + (level >= 2
        ? "<p>" + pairText + (lead.comparison ? " " + esc(lead.comparison) : "") + "</p>" +
          (pair.length === 2 && NS.inNotebook(S, pair[0]) && NS.inNotebook(S, pair[1]) ? "<button type=\"button\" class=\"btn small\" data-action=\"compare-pair\" data-id=\"" + pair[0] + "\" data-value=\"" + pair[1] + "\">Open them side by side</button>"
            : pair.length === 2 ? "<p class=\"small\">Find both records first, then open them side by side from the notebook.</p>" : "") : "") + "</li>";
      var barrier = S.hintBarrier[lead.id];
      html += "<li class=\"rung" + (level >= 3 ? " shown" : "") + "\"><p class=\"kicker\">Hint 3 · Help for what is stopping you</p>" + (level >= 3 ? ((S.recheck[lead.id] || {}).open ? "<p class=\"small\">Hint 3 is hidden while your crew does the unaided recheck.</p>" : rungThree(lead, barrier, pair)) : "") + "</li></ol>";
      if (level < 2) html += "<button type=\"button\" class=\"btn\" data-action=\"hint-next\" data-lead=\"" + lead.id + "\">Show hint " + (level + 1) + "</button>";
      else html += "<fieldset class=\"barrier\"><legend>" + (level < 3 ? "Before hint 3: what is stopping your crew?" : "Stuck on something else?") + "</legend><div class=\"btn-row\">" +
        [["find", "We can't find a record"], ["numbers", "We don't know which numbers or details to use"], ["science", "We aren't sure what the science says"]].map(function (b) {
          return "<button type=\"button\" class=\"btn small" + (barrier === b[0] ? " primary" : "") + "\" data-action=\"hint-barrier\" data-lead=\"" + lead.id + "\" data-value=\"" + b[0] + "\">" + b[1] + "</button>";
        }).join("") + "</div></fieldset>" +
        (level >= 3 ? recheckHTML(lead, pair) : "");
    }
    return html + "</div></div>";
  }

  /* R5: after hint 3 the crew hides the scaffold and shows, unaided, that they can now use both records. */
  function recheckHTML(lead, pair) {
    var r = S.recheck[lead.id] || {};
    if (r.passed) return "<div class=\"recheck ok\" role=\"status\"><p class=\"kicker\">Unaided recheck · passed</p><p>You used both records without hint 3. Put this inference on the case board. The individual check at the end uses a different example.</p></div>";
    var names = pair.map(function (id) { return "<strong>" + esc(D.exhibits[id].title) + "</strong>"; }).join(" and ");
    if (!r.open) return "<div class=\"recheck\"><p class=\"kicker\">Unaided recheck</p><p>When your crew is ready, hide hint 3 and show you can do it without the help.</p>" +
      "<button type=\"button\" class=\"btn primary\" data-action=\"recheck-start\" data-lead=\"" + lead.id + "\">Hide hint 3 and recheck</button></div>";
    return "<form class=\"recheck\" data-form=\"recheck\" data-lead=\"" + lead.id + "\"><p class=\"kicker\">Unaided recheck</p>" +
      "<label class=\"textarea-label\" for=\"rc-" + lead.id + "\">Without the hint: what do " + (names || "these records") + " show together? Quote one value (a number, time or reading) or detail from each record.</label>" +
      "<textarea id=\"rc-" + lead.id + "\" name=\"text\" rows=\"3\">" + esc(r.text || "") + "</textarea>" +
      (r.feedback ? "<p class=\"feedback warn\"><strong>Next step:</strong> " + esc(r.feedback) + "</p>" : "") +
      "<div class=\"btn-row\"><button type=\"submit\" class=\"btn primary\">Check our recheck</button><button type=\"button\" class=\"btn ghost\" data-action=\"recheck-show\" data-lead=\"" + lead.id + "\">Show hint 3 again</button></div></form>";
  }
  function titleStems(title) {
    return String(title).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").split(" ")
      .filter(function (w) { return w.length >= 4 && ["record", "records", "card", "still", "photo", "with", "from"].indexOf(w) < 0; })
      .map(function (w) { return w.slice(0, 5); });
  }
  function checkRecheck(lead, pair, text) {
    var norm = " " + String(text || "").toLowerCase().replace(/[^\p{L}\p{N}:.]+/gu, " ") + " ";
    if (NS.wordCount(text) < 12) return "Write at least two sentences: what each record shows and what they show together.";
    var nums = (norm.match(/\d[\d:.]*/g) || []).length;
    var hits = pair.filter(function (id) { return titleStems(D.exhibits[id].title).some(function (w) { return norm.indexOf(" " + w) >= 0; }); }).length;
    if (hits < Math.min(2, pair.length) && nums < 2) return "Name both records, or quote a value from each, so it is clear you used both.";
    if (nums < 1 && !/\b(because|so|therefore|shows|means)\b/.test(norm)) return "Add the reasoning: what does putting the two records together show (\u201c… so …\u201d)?";
    return null;
  }

  /* Hint 3 is chosen from the barrier the crew names: location, comparison or concept help. */
  function rungThree(lead, barrier, pair) {
    if (barrier === "find") return "<p>" + esc(NS.locationHint(S, lead)) + "</p>";
    if (barrier === "numbers") {
      return "<p>" + esc(lead.comparison || "Compare the two records side by side.") + "</p><p>Write each number or time from " +
        pair.map(function (id) { return "<strong>" + esc(D.exhibits[id].title) + "</strong>"; }).join(" and ") + " with its unit, then compare them.</p>";
    }
    return "<p>" + esc(lead.scaffold || "Write one sentence for each record: what it shows, and the time it shows it.") + "</p>" + scaffoldNote(lead.id);
  }

  function scaffoldNote(leadId) {
    if (leadId === "y7-indicator-deduction") return "<p class=\"small\">The Gallery test panel now marks the branch that carries the beacon's current.</p>";
    if (leadId === "y8-pane-test") return "<p class=\"small\">The inspection pane reconstruction now draws the normals for you.</p>";
    return "";
  }

  /* ================= map ================= */
  var MAP_POS = { dispatch: [18, 18], "carol-hall": [82, 18], gallery: [18, 50], "service-passage": [18, 82], engineering: [50, 82], quarantine: [82, 82] };
  function openMap() {
    openDialog({ id: "map", size: "medium", kicker: "Station plan", title: "Station map", render: function () {
      var adj = releasedDoors(), rooms = NS.chapterRooms(S);
      var lines = D.connections.map(function (p) {
        var a = MAP_POS[p[0]], b = MAP_POS[p[1]];
        return "<line x1=\"" + a[0] + "\" y1=\"" + a[1] + "\" x2=\"" + b[0] + "\" y2=\"" + b[1] + "\"/>";
      }).join("");
      var nodes = Object.keys(MAP_POS).map(function (r) {
        if (rooms.indexOf(r) < 0) return "";
        var pos = MAP_POS[r], here = r === S.room, can = adj.indexOf(r) >= 0;
        return "<button type=\"button\" class=\"map-node" + (here ? " here" : "") + (S.visited[r] ? " visited" : "") + "\" style=\"left:" + pos[0] + "%;top:" + pos[1] + "%\"" +
          (can ? " data-action=\"go-room\" data-room=\"" + r + "\"" : " disabled") + " aria-label=\"" + esc(D.rooms[r].label + (here ? ", you are here" : can ? ", go here" : ", not directly connected")) + "\">" +
          esc(D.rooms[r].label) + (here ? "<span class=\"obj-status\">You are here</span>" : "") + "</button>";
      }).join("");
      return "<div class=\"map\"><svg viewBox=\"0 0 100 100\" preserveAspectRatio=\"none\" aria-hidden=\"true\">" + lines + "</svg>" + nodes + "</div>" +
        "<p class=\"small\">" + esc(D.exhibits["station-map"].content.accessibleDescription) + " You can walk to rooms joined to where you are.</p>";
    } });
  }

  /* ================= settings and teacher ================= */
  function openSettings() {
    openDialog({ id: "settings", size: "medium", kicker: S.crew + " · Year " + S.year, title: "Settings", render: function () {
      function tog(action, on, text) { return "<label class=\"toggle\"><input type=\"checkbox\" data-action=\"" + action + "\"" + (on ? " checked" : "") + "> " + text + "</label>"; }
      return tog("toggle-sound", S.prefs.sound, "Station ambience (wind)") +
        tog("toggle-captions", S.prefs.captions !== false, "Show captions while audio plays") +
        tog("toggle-motion", S.prefs.reduceMotion, "Reduce motion") +
        tog("toggle-fit", S.prefs.fit === "contain", "Show the whole room picture (no cropping)") +
        tog("toggle-highlight", S.prefs.highlight, "Highlight inspectable objects") +
        (S.v2 && teacherVerified ? '<div class="v2-settings"><label for="specialist-mode">Specialist files</label>' +
          '<select id="specialist-mode" data-action="specialist-mode"><option value="screen">On screen</option><option value="printed"' +
          (S.prefs.specialistMode === "printed" ? ' selected' : '') + '>Printed cards</option></select>' +
          tog("specialist-untimed", S.prefs.specialistUntimed, "Allow unlimited specialist reading time") + '</div>' : '') +
        ((S.v2 ? teacherVerified : teacherMode) ? "" : "<form class=\"inline-form teacher-access\" data-form=\"teacher-access\"><label for=\"teacher-code\">Teacher access</label>" +
          "<input id=\"teacher-code\" name=\"code\" type=\"password\" autocomplete=\"off\" placeholder=\"Teacher code\"><button type=\"submit\" class=\"btn small ghost\">Unlock</button>" +
          "<p class=\"small form-error\" data-teacher-msg></p></form>") +
        "<hr><p class=\"small\">Progress saves automatically on this computer for " + esc(S.crew) + ", Year " + S.year + ".</p>" +
        "<button type=\"button\" class=\"btn ghost\" data-action=\"change-crew\">Switch crew or year</button> " +
        (S._confirmReset ? "<span class=\"confirm\"><strong>Erase all of " + esc(S.crew) + "'s Year " + S.year + " progress?</strong> <button type=\"button\" class=\"btn danger\" data-action=\"reset-confirm\">Yes, erase it</button> <button type=\"button\" class=\"btn ghost\" data-action=\"reset-cancel\">Keep it</button></span>"
          : "<button type=\"button\" class=\"btn danger\" data-action=\"reset\">Reset this crew's progress</button>");
    } });
  }

  function openTeacher() {
    openDialog({ id: "teacher", size: "medium", kicker: "Teacher controls", title: "Lesson timer", render: function () {
      var list = NS.phaseList(S);
      return "<ol class=\"phase-list\">" + list.map(function (p, i) {
        return "<li class=\"" + (i === S.timer.phase ? "current" : i < S.timer.phase ? "past" : "") + "\">" + esc(p.label) + " · " + p.min + " min" + (i === S.timer.phase ? " <strong>(now, " + NS.mmss(NS.phaseRemaining(S)) + " left)</strong>" : "") + "</li>";
      }).join("") + "</ol><div class=\"btn-row\">" +
        "<button type=\"button\" class=\"btn primary\" data-action=\"teacher-pause\">" + (S.timer.paused ? "Resume" : "Pause") + " the lesson</button>" +
        "<button type=\"button\" class=\"btn\" data-action=\"teacher-add\">Add 1 minute</button>" +
        "<button type=\"button\" class=\"btn\" data-action=\"teacher-prev\"" + (S.timer.phase === 0 ? " disabled" : "") + ">Previous phase</button>" +
        "<button type=\"button\" class=\"btn\" data-action=\"teacher-next\"" + (S.timer.phase === list.length - 1 ? " disabled" : "") +
        (NS.chapter(S) ? ">Advance this crew</button>" : ">Next phase</button>") +
        "<button type=\"button\" class=\"btn\" data-action=\"teacher-hinge\">Project the hinge question</button></div>" +
        "<p class=\"small\">The hinge question pauses this screen and shows one whole-class question. The answer and the reteach move are in the teacher guide. " +
        "Moving to the individual check opens it for this crew, even before a verdict.</p>" +
        "<p class=\"small\">Hints used: " + Object.keys(S.hints).reduce(function (n, k) { return n + S.hints[k]; }, 0) +
        ". Verdict submissions: " + S.submissions.length + ". Written predictions by member: " + (function () { var out = []; for (var i = 0; i < S.crewSize; i++) { out.push(NS.memberLetter(i, S) + " " + S.predictions.filter(function (p) { return p.entries[i]; }).length); } return out.join(", "); })() +
          (S.predictions.some(function (p) { return p.aloud; }) ? " (some shared aloud)" : "") + ".</p>" +
        "<hr>" + (S._confirmClearAll
          ? "<span class=\"confirm\"><strong>Erase every crew's saved progress on this computer?</strong> <button type=\"button\" class=\"btn danger\" data-action=\"teacher-clear-confirm\">Yes, clear this computer</button> <button type=\"button\" class=\"btn ghost\" data-action=\"teacher-clear-cancel\">Keep it</button></span>"
          : "<button type=\"button\" class=\"btn danger\" data-action=\"teacher-clear\">Clear all saved crews on this computer</button>");
    } });
  }

  /* ================= timer loop ================= */
  var loop = null;
  function startTimerLoop() { stopTimerLoop(); loop = setInterval(tickClock, 1000); tickClock(); }
  function stopTimerLoop() { if (loop) clearInterval(loop); loop = null; }

  function tickClock() {
    if (!S) return;
    var rem = NS.phaseRemaining(S), list = NS.phaseList(S), phase = list[S.timer.phase];
    var c = $("#clock");
    if (c) {
      c.textContent = (S.timer.paused ? "Paused · " : "") + (rem >= 0 ? NS.mmss(rem) : "Over by " + NS.mmss(-rem).replace("+", ""));
      c.className = "clock" + (rem < 60000 ? " low" : "") + (rem < 0 ? " over" : "");
    }
    syncPause();
    var chapter = NS.chapter(S);
    if (chapter) {
      var record = NS.chapterRecord(S, chapter);
      if (!S.timer.running || S.timer.paused || record.closed) return;
      var due = rem <= -120000 ? "carry" : rem <= 0 ? "override" : "";
      var chapterBanner = $("#banner"), notice = chapter.id + ":" + due;
      if (due && chapterBanner && chapterBanner.dataset.chapterNotice !== notice) {
        chapterBanner.dataset.chapterNotice = notice;
        banner(due === "carry" ? "Still stuck? File this chapter as open and revisit the claim in your final report." :
          "Chapter time is up. Open Hints for a Dispatch override.",
          due === "carry" ? '<button type="button" class="btn small" data-action="chapter-carry">File as open</button>' :
          '<button type="button" class="btn small" data-action="open-hints">Open Hints</button>');
        if (dialogs.scroll) refreshDialog("scroll");
        if (dialogs.hints) refreshDialog("hints");
        save();
      } else if (!due && chapterBanner && chapterBanner.dataset.chapterNotice) {
        delete chapterBanner.dataset.chapterNotice;
        chapterBanner.hidden = true;
      }
      return;
    }
    if (rem <= 0 && !S.timer.warned[S.timer.phase] && !S.timer.paused) {
      S.timer.warned[S.timer.phase] = true;
      if (phase.id === "orient") {
        if (S.v2) NS.timerPause(S);
        NS.setPhase(S, 1);
        if (S.v2) { if (S.screen === "game") { renderMarkers(); renderRoomPanel(); showChapterCard(); } }
        else banner("Investigation time: " + list[1].min + " minutes. Follow the evidence and keep your notebook up to date.");
      }
      else if (phase.id === "investigate") { NS.setPhase(S, 2); banner("Time to build your verdict. Open the case board, pin your evidence and explain each claim."); }
      else if (phase.id === "verdict" || phase.id === "final") {
        NS.setPhase(S, list.length - 1);
        banner("Verdict time is up. Submit what you have, then go to the individual check.", "<button type=\"button\" class=\"btn small primary\" data-action=\"begin-check\">Go to the individual check</button>");
      }
      else banner("Individual check time is up. Finish your sentence.");
      if (S.screen === "game") renderTopbar();
      save();
    }
  }

  /* Teacher pause or hinge: a full-screen overlay outside #app, with everything behind it inert. */
  function syncPause() {
    var paused = !!(S && S.timer.paused);
    var ov = $("#pause-overlay");
    if (paused && !ov) {
      ov = NS.el("<div id=\"pause-overlay\" class=\"pause-overlay\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"pause-title\" hidden></div>");
      document.body.appendChild(ov);
    }
    if (ov) {
      if (paused) {
        var hinge = S.timer.hinge && D.hinges[S.year];
        var html = "<div class=\"card\"><p class=\"kicker\">Teacher</p>" + (hinge
          ? "<h2 id=\"pause-title\">Hinge question</h2><p class=\"hinge-q\">" + esc(hinge.question) + "</p><ul class=\"hinge-options\">" +
            hinge.options.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul><p>Everyone shows an answer on a mini-whiteboard when your teacher asks.</p>"
          : "<h2 id=\"pause-title\">Paused</h2><p>Eyes on the teacher.</p>") +
          (teacherMode ? "<button type=\"button\" class=\"btn primary\" data-action=\"teacher-pause\">Resume the lesson</button>" : "") + "</div>";
        if (ov._html !== html) { ov.innerHTML = html; ov._html = html; }
        if (ov.hidden) { ov.hidden = false; var b = $("button", ov) || $("h2", ov); if (b) { if (!b.matches("button")) b.tabIndex = -1; b.focus(); } }
      } else ov.hidden = true;
    }
    app.inert = paused;
  }

  /* ================= ending ================= */
  function requestRetest() {
    S.ending.retest = true;
    S.ending.stage = "retest";
    playAudio("dispatch-retest");
    update();
  }

  function beginCheck() {
    Object.keys(dialogs).forEach(closeDialog);
    var list = NS.phaseList(S);
    if (S.timer.phase < list.length - 1) NS.setPhase(S, list.length - 1);
    S.ending.stage = "check";
    renderCheck();
    save();
  }

  function renderCheck() {
    clearToasts();
    S.screen = "check";
    document.body.className = "screen-check";
    if (ambient) ambient.pause();
    var items = D.checks[S.year];
    app.innerHTML = "<header class=\"topbar\" id=\"topbar-check\"><div class=\"brand\"><span class=\"star\" aria-hidden=\"true\">✦</span><div><p class=\"kicker\">North Pole Dispatch</p><p class=\"brand-title\">The Missing North Star</p></div></div>" +
      "<div class=\"phase\"><span class=\"kicker\">Individual check</span><span class=\"clock\" id=\"clock\"></span></div>" +
      (teacherMode ? "<nav class=\"tools\"><button type=\"button\" class=\"btn ghost\" data-action=\"back-to-station\">Reopen investigation</button><button type=\"button\" class=\"btn ghost\" data-action=\"print\">Print check sheet</button><button type=\"button\" class=\"btn ghost\" data-action=\"open-teacher\">Teacher</button></nav>" : "") + "</header>" +
      "<main class=\"check\"><section class=\"card check-card\" aria-labelledby=\"check-title\">" +
      "<h1 id=\"check-title\" tabindex=\"-1\">Individual check</h1>" +
      "<p class=\"lede\">On your own, in silence. Everyone writes an answer on paper at the same time. Write your crew label and member letter, never your name. The case notes stay closed.</p>" +
      "<p class=\"print-line\">Crew: " + esc(S.crew) + " · Year " + S.year + " · Member letter: ______</p>" +
      (items.length > 1 ? "<p class=\"small\">Answer the question your teacher chooses.</p>" : "") +
      items.map(function (q, n) {
        return "<div class=\"check-q\"><h2>Question " + (n + 1) + "</h2><p class=\"prompt\">" + esc(q.prompt) + "</p>" +
          (S.ending.selfCheck && q.selfCheck && q.selfCheck.length ? "<div class=\"self-check\"><p class=\"kicker\">Self-check</p><ul>" +
            q.selfCheck.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>" : "") + "</div>";
      }).join("") +
      (S.ending.selfCheck
        ? "<p class=\"feedback note\" id=\"self-check-note\" tabindex=\"-1\">Read the self-check questions. In a different colour, add one line to your answer for anything you missed. Do not rub out your first answer.</p>" +
          "<button type=\"button\" class=\"btn primary big\" data-action=\"finish-check\">Finish and close the case file</button>"
        : "<button type=\"button\" class=\"btn primary big\" data-action=\"show-self-check\">We have all finished writing: show the self-check</button>") +
      "</section></main>";
    tickClock();
    $("#check-title").focus();
  }

  function renderSummary() {
    clearToasts();
    S.screen = "summary";
    document.body.className = "screen-summary";
    var last = S.submissions[S.submissions.length - 1];
    var hintsUsed = Object.keys(S.hints).reduce(function (n, k) { return n + S.hints[k]; }, 0);
    app.innerHTML = "<main class=\"check\"><section class=\"card check-card\" aria-labelledby=\"sum-title\"><p class=\"kicker\">" + esc(S.crew) + " · Year " + S.year + "</p>" +
      "<h1 id=\"sum-title\" tabindex=\"-1\">Case file closed</h1>" +
      "<p class=\"lede\">" + (S.flags["verdict-accepted"] ? "Dispatch accepted your verdict and the beacon is held for an Engineering retest." : "Your verdict was not accepted before time. Your teacher will go through the case with you.") + "</p>" +
      "<dl class=\"facts\"><div><dt>Exhibits collected</dt><dd>" + S.notebook.length + "</dd></div><div><dt>Verdict submissions</dt><dd>" + S.submissions.length + "</dd></div><div><dt>Hints used</dt><dd>" + hintsUsed + "</dd></div>" +
      "<div><dt>Retest requested</dt><dd>" + (S.ending.retest ? "Yes" : "No") + "</dd></div>" +
      "<div><dt>Claims revised after feedback</dt><dd>" + S.submissions.reduce(function (n, sub) { return n + (sub.revised || 0); }, 0) + "</dd></div></dl>" +
      (hintsUsed ? "<h2>Where your crew used hints</h2><ul class=\"plain-list\">" + NS.leads(S).filter(function (l) { return S.hints[l.id]; }).map(function (l) {
        return "<li>" + esc(l.title) + ": " + S.hints[l.id] + " of 3" + (S.hintBarrier[l.id] ? " (" + { find: "finding a record", numbers: "which numbers to use", science: "the science" }[S.hintBarrier[l.id]] + ")" : "") +
          (S.hints[l.id] >= 3 ? ((S.recheck[l.id] || {}).passed ? " · unaided recheck passed" : " · unaided recheck not yet done") : "") + "</li>";
      }).join("") + "</ul>" : "") +
      (S.v2 ? chapterSummary(last) : "") + "<h2>Your crew's case</h2>" + D.caseBoard.claims.map(function (c) {
        var b = S.board[c.id], r = last ? last.results[c.id] : null;
        return "<section class=\"summary-claim\"><h3>" + esc(c.prompt) + "</h3><p class=\"small\">" + (r ? (r.status === "supported" ? "Supported" : "Not yet supported") : "Not submitted") +
          " · pinned: " + (b.pins.map(function (id) { return esc(D.exhibits[id].title); }).join(", ") || "none") + "</p><p>" + esc(b.text || "No explanation written.") + "</p></section>";
      }).join("") +
      (D.challenges[S.year] ? "<section class=\"summary-claim\"><h3>Challenge: " + esc(D.challenges[S.year].prompt) + "</h3><p>" + esc(S.challenge || "No answer written.") + "</p></section>" : "") +
      "<div class=\"btn-row\"><button type=\"button\" class=\"btn\" data-action=\"print\">Print this page</button><button type=\"button\" class=\"btn ghost\" data-action=\"back-check\">Back to the individual check</button>" +
      "<button type=\"button\" class=\"btn ghost\" data-action=\"change-crew\">Start screen</button></div></section></main>";
    $("#sum-title").focus();
    save(true);
  }

  /* ================= actions ================= */
  var ACTIONS = {
    "close-dialog": function (t) { closeDialog(t.dataset.dialog); },
    "dismiss-banner": function () { var b = $("#banner"); if (b) b.hidden = true; },
    "go-gallery": function () {
      if (audios["dispatch-briefing"]) audios["dispatch-briefing"].pause();
      if (S.v2) {
        NS.timerPause(S);
        if (NS.phaseId(S) === "orient") NS.setPhase(S, 1);
      }
      renderGame();
      update({ quiet: true });
      $("#room-title").focus();
      if (!S.v2 && hasOpeningTutorial() && !S.flags["tutorial-seen"]) openTutorial(true);
      else showChapterCard();
    },
    "open-tutorial": function () { if (hasOpeningTutorial()) openTutorial(false); },
    "go-room": function (t) { if (releasedDoors().indexOf(t.dataset.room) >= 0) { closeDialog("map"); enterRoom(t.dataset.room); } },
    "hotspot": function (t) { openHotspot(t.dataset.hotspot); },
    "open-exhibit": function (t) { openExhibit(t.dataset.id, { hotspot: t.dataset.hotspot || null }); },
    "open-locker": function (t) {
      var code = t.dataset.value;
      if (code === "Q3") return; // Q3 opens through the records commitment form
      S.flags["location:" + code] = true;
      update();
    },
    "open-board": function () { openBoard(); },
    "specialist-list": openSpecialists,
    "specialist-select": function (t) { openSpecialist(t.dataset.id); },
    "specialist-read": beginSpecialistReading,
    "specialist-pause": function () { changeSpecialistClock(false); },
    "specialist-extend": function () { changeSpecialistClock(true); },
    "open-interview": function (t) { openInterview(Number(t.dataset.value)); },
    "interview-press": function (t) { interviewAction(t.dataset.id, "press"); },
    "interview-present": function (t) { interviewAction(t.dataset.id, "present"); },
    "chapter-scroll": openScroll,
    "scroll-board": function () { closeDialog("scroll"); openBoard(); },
    "chapter-close": submitChapter,
    "chapter-carry": function () { finishChapter(true, false); },
    "chapter-advance": function () { advanceChapter(); },
    "chapter-override": function () {
      var chapter = NS.chapter(S);
      if (!chapter || NS.phaseRemaining(S) > 0) return;
      NS.chapterRecord(S, chapter).override = true;
      update({ quiet: true });
      NS.announce(chapter.stuckNudge);
    },
    "open-notebook": function () { openNotebook(); },
    "notebook-tab": function (t) {
      var dlg = dialogs.notebook, tab = t.dataset.value;
      if (!dlg) { openNotebook(tab); return; }
      dlg._render = function () { return notebookHTML(tab); };
      refreshDialog("notebook");
      var b = $("[data-action=notebook-tab][data-value=\"" + tab + "\"]", dlg);
      if (b) b.focus();
    },
    "open-hints": function () { openHints(); },
    "open-map": function () { openMap(); },
    "open-settings": function () { openSettings(); },
    "open-teacher": function () { if (teacherMode) openTeacher(); },
    "zoom": function (t) { openZoom(t.dataset.id); },
    "audio-toggle": function (t) { var a = audioFor(t.dataset.id); if (a.paused || a.ended) playAudio(t.dataset.id); else a.pause(); },
    "compare-pair": function (t) { openCompare(t.dataset.id, t.dataset.value); },
    "compare-selected": function () { openCompare(compareSel[0], compareSel[1]); },
    "unpin": function (t) { var p = S.board[t.dataset.claim].pins; p.splice(p.indexOf(t.dataset.id), 1); update(); },
    "submit-verdict": function () { submitVerdict(); },
    "hint-lead": function (t) { activeLead = t.dataset.lead; refreshDialog("hints"); },
    "recheck-start": function (t) { var id = t.dataset.lead; S.recheck[id] = Object.assign(S.recheck[id] || {}, { open: true }); update(); var ta = document.getElementById("rc-" + id); if (ta) ta.focus(); NS.announce("Hint 3 hidden. Unaided recheck open."); },
    "recheck-show": function (t) { var id = t.dataset.lead; S.recheck[id] = Object.assign(S.recheck[id] || {}, { open: false, feedback: null }); update(); NS.announce("Hint 3 shown again."); },
    "hint-next": function (t) {
      var id = t.dataset.lead;
      S.hints[id] = Math.min(2, (S.hints[id] || 0) + 1);
      update();
      NS.announce("Hint " + S.hints[id] + " shown.");
    },
    "hint-barrier": function (t) {
      var id = t.dataset.lead, b = t.dataset.value;
      S.hints[id] = 3;
      S.hintBarrier[id] = b;
      /* Visual scaffolds appear only for concept help; access arrangements (captions, highlights) are unaffected. */
      S.scaffolds[id] = b === "science";
      if (id === "y8-pane-test") S.pane.normals = b === "science";
      update();
      NS.announce("Hint 3 shown.");
    },
    "rotate": function () { S.navigator = (S.navigator + 1) % S.crewSize; toast("Member " + NS.memberLetter(S.navigator, S) + " is now navigating."); update(); },
    "request-retest": function () { requestRetest(); },
    "begin-check": function () { beginCheck(); },
    "show-self-check": function () { S.ending.selfCheck = true; save(); renderCheck(); var n = $("#self-check-note"); if (n) n.focus(); },
    "check-member": function (t) { checkMember = Number(t.dataset.value); renderCheck(); var tab = $("#tab-" + NS.memberLetter(checkMember, S)); if (tab) tab.focus(); },
    "finish-check": function () { renderSummary(); },
    "back-check": function () { renderCheck(); },
    "back-to-station": function () { if (teacherMode) { renderGame(); update({ quiet: true }); } },
    "print": function () { window.print(); },
    "change-crew": function () { save(true); Object.keys(dialogs).forEach(closeDialog); if (ambient) ambient.pause(); renderStart(); },
    "reset": function () { S._confirmReset = true; refreshDialog("settings"); },
    "reset-cancel": function () { S._confirmReset = false; refreshDialog("settings"); },
    "reset-confirm": function () {
      NS.store.remove(S.crew, S.year);
      Object.keys(dialogs).forEach(closeDialog);
      Object.keys(audios).forEach(function (k) { audios[k].pause(); });
      if (ambient) ambient.pause();
      renderStart();
    },
    "teacher-pause": function () {
      if (S.timer.paused) { S.timer.paused = false; S.timer.hinge = false; NS.timerStart(S); }
      else { Object.keys(dialogs).forEach(closeDialog); S.timer.paused = true; NS.timerPause(S); }
      tickClock(); update({ quiet: true });
      if (!S.timer.paused) { var f = $("#room-title") || $("#check-title"); if (f) f.focus(); }
    },
    "teacher-hinge": function () {
      Object.keys(dialogs).forEach(closeDialog);
      S.timer.paused = true; S.timer.hinge = true; NS.timerPause(S);
      tickClock(); save();
    },
    "teacher-clear": function () { S._confirmClearAll = true; refreshDialog("teacher"); },
    "teacher-clear-cancel": function () { S._confirmClearAll = false; refreshDialog("teacher"); },
    "teacher-clear-confirm": function () {
      NS.store.clearAll();
      Object.keys(dialogs).forEach(closeDialog);
      Object.keys(audios).forEach(function (k) { audios[k].pause(); });
      if (ambient) ambient.pause();
      S = null;
      renderStart();
      NS.announce("Saved progress cleared on this computer.");
    },
    "teacher-add": function () { NS.timerAdd(S, 1); S.timer.warned[S.timer.phase] = false; tickClock(); update({ quiet: true }); },
    "teacher-next": function () {
      if (!teacherMode) return;
      var chapter = NS.chapter(S);
      if (!chapter) teacherPhase(S.timer.phase + 1);
      else if (NS.chapterRecord(S, chapter).closed) advanceChapter();
      else finishChapter(true, true);
    },
    "teacher-prev": function () { teacherPhase(S.timer.phase - 1); }
  };

  function teacherPhase(i) {
    if (!teacherMode) return;
    NS.setPhase(S, i);
    S.timer.warned[S.timer.phase] = false;
    var phase = NS.phaseList(S)[S.timer.phase];
    if (phase.id === "individual") { beginCheck(); return; }
    if (S.screen === "check") renderGame();
    if (NS.chapterRooms(S).indexOf(S.room) < 0) enterRoom(D.startRoom);
    update({ quiet: true });
    banner("Teacher: " + phase.label + " phase, " + phase.min + " minutes.");
    showChapterCard();
  }

  var CHANGE_ACTIONS = {
    "specialist-mode": function (t) {
      if (teacherVerified && S.v2 && (t.value === "screen" || t.value === "printed")) S.prefs.specialistMode = t.value;
    },
    "specialist-untimed": function (t) { if (teacherVerified && S.v2) S.prefs.specialistUntimed = t.checked; },
    "toggle-highlight": function (t) { S.prefs.highlight = t.checked; document.body.classList.toggle("highlight", t.checked); },
    "toggle-sound": function (t) { S.prefs.sound = t.checked; updateAmbient(); },
    "toggle-captions": function (t) { S.prefs.captions = t.checked; syncAudioUI(); },
    "toggle-motion": function (t) { S.prefs.reduceMotion = t.checked; NS.deviceReduceMotion(t.checked); applyPrefs(); },
    "toggle-fit": function (t) { S.prefs.fit = t.checked ? "contain" : "cover"; var img = $("#room-img"); if (img) img.style.objectFit = S.prefs.fit; positionHotspots(); },
    "compare-toggle": function (t) {
      var id = t.dataset.id, i = compareSel.indexOf(id);
      if (t.checked && i < 0 && compareSel.length < 2) compareSel.push(id);
      if (!t.checked && i >= 0) compareSel.splice(i, 1);
      refreshDialog("notebook");
    },
    "pane-path": function (t) { S.pane.path = t.value; },
    "circuit-meter": function (t) { NS.circuitAction(S, "circuit-meter", t.value); NS.announce(NS.circuitDescribe(S)); }
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-action]");
    if (!t || t.disabled) return;
    var a = t.dataset.action;
    if (t.tagName === "INPUT") return; // inputs use change events
    if (a.indexOf("circuit-") === 0) {
      NS.circuitAction(S, a, t.dataset.value);
      update({ quiet: true });
      if (a === "circuit-switch" || a === "circuit-record") NS.announce((a === "circuit-record" ? "Reading recorded. " : "") + NS.circuitDescribe(S));
      if (a === "circuit-predict") {
        var sw = dialogs.exhibit && $("[data-action=circuit-switch]", dialogs.exhibit);
        if (sw) sw.focus();
        NS.announce("Prediction recorded: the indicator lamp " + S.circuit.prediction + ". Now open the cradle switch.");
      }
      return;
    }
    if (ACTIONS[a]) { e.preventDefault(); ACTIONS[a](t, e); }
  });

  document.addEventListener("change", function (e) {
    var t = e.target;
    var chapter = S && NS.chapter(S);
    if (chapter && t.dataset && t.dataset.scroll) {
      NS.chapterRecord(S, chapter).selections[t.dataset.scroll] = t.value;
      save();
    }
    if (t.dataset && t.dataset.action && CHANGE_ACTIONS[t.dataset.action]) {
      CHANGE_ACTIONS[t.dataset.action](t);
      if (S) update({ quiet: true });
    }
  });

  /* Keyboard users move through the room panel; mirror its focus on the matching picture hotspot. */
  document.addEventListener("focusin", function (e) {
    var o = e.target.closest && e.target.closest(".room-panel .obj");
    $$(".hotspot.is-focused").forEach(function (h) { h.classList.remove("is-focused"); });
    if (o) { var h = $(".hotspot[data-hotspot=\"" + o.dataset.hotspot + "\"]"); if (h) h.classList.add("is-focused"); }
  });

  /* Text bound to state: board explanations and individual answers. */
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t.dataset || !t.dataset.bind || !S) return;
    var path = t.dataset.bind.split("."), obj = S;
    for (var i = 0; i < path.length - 1; i++) { obj[path[i]] = obj[path[i]] || {}; obj = obj[path[i]]; }
    obj[path[path.length - 1]] = t.value;
    var count = $("[data-count-for=\"" + t.dataset.bind + "\"]");
    if (count) count.textContent = NS.wordCount(t.value) + " words";
    var warn = $("[data-name-warn-for=\"" + t.dataset.bind + "\"]");
    if (warn) warn.hidden = !NS.looksLikeName(t.value);
    save();
  });

  document.addEventListener("submit", function (e) {
    var f = e.target, kind = f.dataset.form;
    if (!kind) return;
    e.preventDefault();
    if (kind === "start") { startFromForm(f); return; }
    if (kind === "case-scroll") {
      var chapter = NS.chapter(S);
      if (!chapter) return;
      var choices = Object.assign({}, NS.chapterRecord(S, chapter).selections);
      $$("[data-scroll]", f).forEach(function (select) { choices[select.dataset.scroll] = select.value; });
      var result = NS.submitScroll(S, chapter, choices);
      if (result.missing) {
        var missing = document.getElementById("scroll-" + result.missing);
        if (missing) missing.focus();
        NS.announce("Choose one available tile for each blank before checking the scroll.");
        return;
      }
      update({ quiet: true });
      var scroll = dialogs.scroll;
      var close = result.ok && scroll && $("[data-action=chapter-close]:enabled", scroll);
      var target = close || (scroll && $("[data-scroll-result]", scroll));
      if (target) target.focus();
      if (close || (result.marked && !result.ok)) {
        NS.announce(result.ok ? "Case scroll complete." : "Read the feedback below the scroll.");
      }
      return;
    }
    if (kind === "interview-evidence" || kind === "interview-contradiction") { submitInterview(f, kind); return; }
    if (kind === "specialist-code") {
      if (!specialistView) return;
      if (NS.readSpecialist(S, specialistView.file, f.elements.code.value)) {
        closeDialog("specialist-file");
        update({ quiet: true });
        NS.announce("Printed card registered. Explain the file to your crew.");
      } else {
        $("[data-card-feedback]", f).textContent = "That code does not match this file.";
        NS.announce("That code does not match this file.");
      }
      return;
    }
    if (kind === "lookup") {
      var lk = D.lookups.filter(function (x) { return x.id === f.dataset.lookup; })[0];
      var res = NS.runLookup(S, lk, f.code.value);
      var out = $(".lookup-result", f);
      out.textContent = res.message;
      out.className = "lookup-result " + (res.ok ? "ok" : "warn");
      if (res.ok) {
        update();
        var again = dialogs.hotspot && $("form[data-lookup=\"" + lk.id + "\"] .lookup-result", dialogs.hotspot);
        if (again) { again.textContent = res.message; again.className = "lookup-result ok"; }
      }
      return;
    }
    if (kind === "pin" || kind === "board-pin") {
      var id = kind === "pin" ? f.dataset.id : f.id.value;
      var claim = kind === "pin" ? f.claim.value : f.dataset.claim;
      if (!id || (S.v2 && (!NS.inNotebook(S, id) || !NS.isAvailable(S, id)))) return;
      var pins = S.board[claim].pins;
      if (pins.indexOf(id) < 0 && pins.length >= 6) {
        toast("Choose up to six exhibits that directly support this claim.");
        return;
      }
      if (pins.indexOf(id) < 0) { pins.push(id); NS.announce("Pinned " + D.exhibits[id].title + " to " + NS.CLAIM_TITLES[claim] + "."); }
      else toast("Already pinned to " + NS.CLAIM_TITLES[claim] + ".");
      update({ quiet: true });
      if (kind === "board-pin") {
        var refocus = function () { var bp = document.getElementById("bp-" + claim); if (bp && document.activeElement !== bp) bp.focus(); };
        refocus(); setTimeout(refocus, 0);
      }
      return;
    }
    if (kind === "recheck") {
      var rl = NS.leads(S).filter(function (l) { return l.id === f.dataset.lead; })[0];
      if (!rl) return;
      var rpair = rl.compare.filter(function (id) { return NS.inYear(S, id); }).slice(0, 2);
      var rc = S.recheck[rl.id] = S.recheck[rl.id] || {};
      rc.text = f.text.value; rc.tries = (rc.tries || 0) + 1;
      rc.feedback = checkRecheck(rl, rpair, rc.text);
      if (!rc.feedback) { rc.passed = true; rc.open = false; }
      update();
      NS.announce(rc.passed ? "Unaided recheck passed." : "Recheck: " + rc.feedback);
      var focusEl = dialogs.hints && $(rc.passed ? ".recheck" : "#rc-" + rl.id, dialogs.hints);
      if (focusEl) { if (rc.passed) focusEl.setAttribute("tabindex", "-1"); focusEl.focus(); }
      return;
    }
    if (kind === "compare") { if (f.other.value) openCompare(f.dataset.id, f.other.value); return; }
    if (kind === "locker-commit") {
      var chosen = [f.r0 ? f.r0.value : "", f.r1 ? f.r1.value : ""];
      var lc = NS.checkLockerCommit(S, chosen);
      S.locker.tries = (S.locker.tries || 0) + 1;
      if (lc.ok) {
        S.locker.feedback = null;
        S.flags["location:Q3"] = true;
        update();
        NS.announce("Locker Q3 is open.");
      } else {
        S.locker.feedback = lc.feedback;
        update({ quiet: true });
        NS.announce("Locker Q3 stays shut. " + lc.feedback);
      }
      return;
    }
    if (kind === "teacher-access") {
      var msg = $("[data-teacher-msg]", f);
      if (NS.hash("teacher|" + String(f.code.value || "").trim().toUpperCase()) === D.teacherCodeHash) {
        teacherVerified = teacherMode = true;
        try { sessionStorage.setItem("ns-claude-teacher", "1"); } catch (err) { /* storage unavailable */ }
        if (S.screen === "game") renderTopbar();
        else if (S.screen === "check") renderCheck();
        if (S.v2) {
          refreshDialog("settings");
          var specialistMode = $("#specialist-mode");
          if (specialistMode) specialistMode.focus();
        } else closeDialog("settings");
        toast("Teacher controls unlocked on this screen until the browser tab closes.");
      } else if (msg) { msg.textContent = "That code is not recognised."; f.code.value = ""; }
      return;
    }
    if (kind === "present") {
      var sp = f.dataset.speaker, pid = f.id.value, box = $(".reaction", f);
      if (!pid) return;
      var r = D.reactions[sp], text = r[pid] ? "“" + r[pid] + "”" : r._default;
      box.innerHTML = "<p class=\"kicker\">Shown: " + esc(D.exhibits[pid].title) + "</p><p><strong>" + esc(sp) + ":</strong> " + esc(text) + "</p>";
      return;
    }
    if (kind === "predict") {
      var pending = predictionGate._pending, entries = [], missing = false;
      for (var i = 0; i < S.crewSize; i++) {
        var v = f["m" + i].value.trim();
        if (!v) missing = true;
        entries.push(v);
      }
      if (missing && !f.aloud.checked) { $(".form-error", f).textContent = "Each member needs a prediction, or tick the box if you shared them aloud."; return; }
      if (!f.dataset.nameWarned && entries.some(NS.looksLikeName)) {
        f.dataset.nameWarned = "1";
        $(".form-error", f).textContent = "One prediction looks as if it may contain a name. Use member letters only, then submit again.";
        return;
      }
      S.predictions.push({ at: Date.now(), context: pending.context, entries: entries, aloud: f.aloud.checked });
      S.navigator = pending.next;
      var pdlg = dialogs.predict, pOpener = pdlg && pdlg._opener;
      if (pdlg) pdlg._noRestore = true;
      closeDialog("predict");
      renderTopbar();
      pending.done();
      var act = document.activeElement;
      if ((!act || act === document.body || (pdlg && pdlg.contains(act))) && pOpener && document.contains(pOpener)) pOpener.focus();
    }
  });

  /* ================= boot ================= */
  if (!D) { app.innerHTML = "<p class=\"card\">Game data is missing. Run python3 claude-game/tools/build_data.py.</p>"; return; }
  document.body.appendChild(NS.el("<p id=\"global-announcer\" class=\"sr-only\" role=\"status\" aria-live=\"polite\"></p>"));
  document.documentElement.classList.toggle("reduce-motion", NS.deviceReduceMotion());
  renderStart();
  /* Optional preselection: index.html?year=8&length=40&crew=3&start=1 (crew is a number, never a name). */
  (function () {
    var p = new URLSearchParams(location.search), form = $("form[data-form=start]");
    if (!form) return;
    var y = p.get("year"), l = p.get("length"), c = p.get("crew");
    if (/^[789]$/.test(y || "")) form.querySelector("input[name=year][value=\"" + y + "\"]").checked = true;
    if (/^([1-9]|1[0-2])$/.test(c || "")) form.crew.value = "Crew " + c;
    form.crew.dispatchEvent(new Event("change", { bubbles: true }));
    if (l === "40" || l === "50") form.querySelector("input[name=length][value=\"" + l + "\"]").checked = true;
    showSavedNote();
    if (p.get("start") === "1") { startFromForm(form); if (p.get("room") && S.screen === "briefing") { if (S.v2) { NS.timerPause(S); NS.setPhase(S, 1); } renderGame(); showChapterCard(); } }
  })();
  NS._debug = { get state() { return S; }, openExhibit: function (id) { openExhibit(id); }, enterRoom: function (r) { enterRoom(r); } };
})();
