/* Specialist files and the crew handoff. */
(function () {
  "use strict";
  var NS = window.NS, esc = NS.esc;
  var HOLDERS = { 2: "ABBAA", 3: "ABCAC", 4: "ABCAE", 5: "ABCDE" };

  NS.specialistHolder = function (s, role) {
    return (HOLDERS[s.crewSize] || HOLDERS[4]).charAt("ABCDE".indexOf(role));
  };

  NS.specialists = function (s) {
    var v2 = NS.gameplay(s);
    return v2 ? v2.specialists : [];
  };

  NS.specialistReady = function (s, checkId) {
    return NS.specialists(s).every(function (file) {
      return file.feedsCheck !== checkId || !!s.specialistReads[file.id];
    });
  };

  NS.readSpecialist = function (s, file, code) {
    if (NS.specialists(s).indexOf(file) < 0 || !NS.chapterAllows(s, file.chapter)) return false;
    if (s.prefs.specialistMode === "printed") {
      var normal = String(code || "").trim().toUpperCase();
      if (!/^[A-Z0-9]{4}$/.test(normal) || NS.hash("card|" + s.year + "|" + file.id + "|" + normal) !== file.cardHash) return false;
    }
    s.specialistReads[file.id] = (s.specialistReads[file.id] || 0) + 1;
    return true;
  };

  NS.specialistListHTML = function (s) {
    return '<p>Each specialist file gives one member a tool for a deduction. Read or register your own file, then explain it to the crew.</p><ul class="v2-file-list">' +
      NS.specialists(s).map(function (file) {
        var holder = NS.specialistHolder(s, file.role);
        var allowed = NS.chapterAllows(s, file.chapter), read = s.specialistReads[file.id];
        return '<li><div><strong>' + esc(file.title) + '</strong><br><span class="small">Member ' + holder +
          ' · ' + (allowed ? (read ? "Read" + (read > 1 ? " · " + (read - 1) + " re-reads" : "") : "Unread") : "Chapter " + file.chapter.slice(2)) +
          '</span></div><button type="button" class="btn" data-action="specialist-select" data-id="' + esc(file.id) +
          '"' + (allowed ? '' : ' disabled') + '>' + (read ? "Open again" : "Open file") + '</button></li>';
      }).join("") + "</ul>";
  };

  NS.specialistFileHTML = function (s, file, reading, timer) {
    var holder = NS.specialistHolder(s, file.role);
    if (s.prefs.specialistMode === "printed") {
      return '<p>Member ' + holder + ', read the printed card for file ' + esc(file.role) + ', then register its four-character code.</p>' +
        '<form data-form="specialist-code" class="inline-form"><label for="specialist-code">Card code</label>' +
        '<input id="specialist-code" name="code" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" required>' +
        '<button class="btn primary" type="submit">Register card</button><p class="form-error" data-card-feedback></p></form>';
    }
    if (!reading) {
      return '<p>Pass the device to <strong>Member ' + holder + '</strong>. Only Member ' + holder +
        ' reads this file. Everyone else looks away.</p><button type="button" class="btn primary" data-action="specialist-read">I am Member ' + holder + '</button>';
    }
    var controls = timer.teacher ? '<div class="btn-row" role="group" aria-label="Specialist reading timer controls">' +
      '<button type="button" class="btn ghost" data-action="specialist-pause">' + (timer.paused ? "Resume" : "Pause") + '</button>' +
      '<button type="button" class="btn ghost" data-action="specialist-extend">+30 s</button></div>' : "";
    return (s.prefs.specialistUntimed ? '<p class="small">Reading timer off</p>' :
      '<p class="small">Reading time: <span id="specialist-clock" aria-live="off">' + esc(timer.label) + '</span></p>' + controls) +
      '<div class="specialist-body">' + esc(file.body) + '</div>' +
      (file.diagram ? '<figure class="specialist-diagram"><img src="' + esc(file.diagram) + '" alt="' + esc(file.diagramAlt || file.alt || file.title) +
        '">' + (file.diagramDescription ? '<figcaption>' + esc(file.diagramDescription) + '</figcaption>' : '') + '</figure>' : '') +
      '<p><button type="button" class="btn primary" data-action="close-dialog" data-dialog="specialist-file">Close and explain to your crew</button></p>';
  };
})();
