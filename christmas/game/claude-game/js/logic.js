/* The Missing North Star: game rules (availability, notebook, verdict, hints, timer). */
(function () {
  "use strict";
  var NS = (window.NS = window.NS || {});
  var D = window.NS_DATA;

  var PHASES = {
    50: [{ id: "orient", label: "Orient", min: 4 }, { id: "investigate", label: "Investigate", min: 34 },
         { id: "verdict", label: "Verdict", min: 8 }, { id: "individual", label: "Individual check", min: 4 }],
    40: [{ id: "orient", label: "Orient", min: 4 }, { id: "investigate", label: "Investigate", min: 25 },
         { id: "verdict", label: "Verdict", min: 7 }, { id: "individual", label: "Individual check", min: 4 }]
  };
  NS.PHASES = PHASES;
  NS.CLAIM_IDS = ["route", "person", "recovery", "reason"];
  NS.CLAIM_TITLES = { route: "Route", person: "Person", recovery: "Recovery", reason: "Reason" };

  NS.newState = function (opts) {
    var s = {
      v: 1, v2: !!(D.gameplayV2 && D.gameplayV2[opts.year]), crew: opts.crew, year: String(opts.year), length: Number(opts.length), crewSize: Number(opts.crewSize || 4),
      createdAt: Date.now(), screen: "briefing", room: D.startRoom, visited: {},
      inspected: {}, notebook: [], flags: {}, board: {}, submissions: [], hints: {}, scaffolds: {},
      circuit: { meter: null, sw: "closed", log: [], prediction: null, done: false },
      pane: { path: null, normals: false },
      timer: { phase: 0, elapsed: 0, running: false, lastStart: null, warned: {} },
      navigator: 0, predictions: [], ending: { stage: null, retest: false },
      checks: {}, deductionEvidence: {}, deductionValues: {}, challenge: "", locker: { feedback: null, tries: 0 },
      hintBarrier: {}, recheck: {},
      prefs: { highlight: false, fit: "cover", reduceMotion: NS.deviceReduceMotion ? NS.deviceReduceMotion() : false, sound: false, captions: true }
    };
    NS.CLAIM_IDS.forEach(function (c) { s.board[c] = { pins: [], text: "" }; });
    s.visited[s.room] = true;
    if (s.length === 40) NS.applyShortLesson(s);
    return NS.upgradeState(s);
  };

  /* 40-minute lessons: the serial lookup is done and the shared timeline exhibits are filed and pinned. */
  NS.applyShortLesson = function (s) {
    var serial = D.lookups.filter(function (lk) { return lk.id === "serial"; })[0];
    if (serial) s.flags["lookup:" + serial.unlock.value] = true;
    Object.keys(D.prePinned40).forEach(function (claim) {
      D.prePinned40[claim].forEach(function (id) {
        NS.collect(s, id, { room: D.exhibits[id].room, via: "Pre-filed by Dispatch (40-minute lesson)" });
        s.inspected[id] = true;
        if (s.board[claim].pins.indexOf(id) < 0) s.board[claim].pins.push(id);
      });
    });
  };

  /* Older saves may lack fields added since. */
  NS.upgradeState = function (s) {
    s.deductionEvidence = s.deductionEvidence || {};
    s.deductionValues = s.deductionValues || {};
    s.challenge = s.challenge || "";
    s.locker = s.locker || { feedback: null, tries: 0 };
    s.hintBarrier = s.hintBarrier || {};
    s.recheck = s.recheck || {};
    s.chapters = s.chapters || {};
    s.specialistReads = s.specialistReads || {};
    s.breakthroughs = s.breakthroughs || {};
    if (NS.restoreTestimonies) NS.restoreTestimonies(s);
    return s;
  };

  /* The final interview is sealed in the pupil file until the verdict is accepted. */
  NS.unsealIfReady = function (s) {
    if (!s || !s.flags["verdict-accepted"]) return;
    Object.keys(D.exhibits).forEach(function (id) {
      var ex = D.exhibits[id];
      if (ex.sealed && !ex.content) { try { ex.content = NS.unseal(ex.sealed); } catch (e) { ex.content = {}; } }
    });
  };

  NS.inYear = function (s, id) {
    var ex = D.exhibits[id];
    return !!ex && (ex.year === "shared" || ex.year === s.year);
  };

  /* Exhibits opened only by a terminal lookup (the data marks the rest with availability). */
  function lookupGate(id) {
    for (var i = 0; i < D.lookups.length; i++) {
      var lk = D.lookups[i];
      if (lk.opens && lk.opens.indexOf(id) >= 0) return lk;
    }
    return null;
  }

  NS.gateOf = function (id) {
    var ex = D.exhibits[id];
    if (!ex) return null;
    if (ex.availability) return ex.availability;
    var lk = lookupGate(id);
    if (lk) return { after: "lookup", value: lk.unlock.value, lookup: lk.id };
    return null;
  };

  NS.isAvailable = function (s, id) {
    if (!NS.inYear(s, id) || (NS.chapterExhibitOpen && !NS.chapterExhibitOpen(s, id))) return false;
    var g = NS.gateOf(id);
    if (!g) return true;
    switch (g.after) {
      case "lookup": return !!s.flags["lookup:" + g.value];
      case "location-inspected": return !!s.flags["location:" + g.value];
      case "exhibit-inspected": return !!s.inspected[g.exhibitId];
      case "choice-confirmed": return !!s.flags["choice:" + g.exhibitId + ":" + g.value];
      case "verdict-accepted": return !!s.flags["verdict-accepted"];
      case "breakthrough": return !!(s.breakthroughs && s.breakthroughs[g.value]);
      default: return false;
    }
  };

  NS.lockedHint = function (g) {
    if (!g) return "";
    if (g.after === "lookup") return "A sensor record here is filed by asset serial. Use the records lookup.";
    if (g.after === "choice-confirmed" && g.exhibitId === "ring-trolley") return "Some recorder files here are filed by equipment tag. Look one up at a terminal.";
    if (g.after === "choice-confirmed") return "A signed record here is filed by lot number. Look it up at the kitchen files.";
    if (g.after === "location-inspected" && g.value === "Q3") return "Locker Q3 opens once your crew can name the records that point to it: one that times the unloading and one that shows where the load went.";
    if (g.after === "location-inspected") return "Something may be inside. Open it to look.";
    if (g.after === "verdict-accepted") return "Opens when Dispatch accepts your verdict.";
    return "More records may appear here as your investigation continues.";
  };

  /* Index: exhibit id -> [{room, hotspot}] for the current year. */
  NS.whereIs = function (id) {
    var out = [];
    Object.keys(D.rooms).forEach(function (rid) {
      D.rooms[rid].hotspots.forEach(function (h) {
        if (h.exhibits.indexOf(id) >= 0) out.push({ room: rid, hotspot: h });
      });
    });
    return out;
  };

  NS.adjacent = function (room) {
    var out = [];
    D.connections.forEach(function (pair) {
      if (pair[0] === room) out.push(pair[1]);
      else if (pair[1] === room) out.push(pair[0]);
    });
    return out;
  };

  NS.visibleHotspots = function (s, rid) {
    // The lockers themselves can be investigated even when a year has no exhibit inside.
    var showLockers = rid === "quarantine" && (!s.v2 || NS.chapterRooms(s).indexOf(rid) >= 0);
    return D.rooms[rid].hotspots.filter(function (h) {
      if (h.id === "locker-q2" || h.id === "locker-q3") return showLockers;
      return (NS.interviewsAt && NS.interviewsAt(s, rid, h.id).length > 0) || h.exhibits.some(function (id) {
        return NS.inYear(s, id) && (!NS.chapterExhibitOpen || NS.chapterExhibitOpen(s, id));
      });
    });
  };

  NS.lookupsFor = function (s, rid, hid) {
    return D.lookups.filter(function (lk) {
      if (lk.years && lk.years.indexOf(s.year) < 0) return false;
      return (lk.rooms[rid] || []).indexOf(hid) >= 0;
    });
  };

  NS.normaliseCode = function (text) {
    return String(text || "").toUpperCase().replace(/[\s_]/g, "").replace(/^([A-Z]+)-?(\d+)$/, "$1-$2");
  };

  /* Returns {ok, message, opened:[ids]} */
  NS.runLookup = function (s, lk, text) {
    var code = NS.normaliseCode(text);
    if (!code) return { ok: false, message: "Type a " + lk.label.toLowerCase() + " first." };
    var before = (D.years[s.year].exhibits || []).filter(function (id) { return NS.isAvailable(s, id); });
    if (NS.hash("code|" + code) !== lk.acceptHash) {
      return { ok: false, message: "No record matches " + code + ". Check the exhibit you took it from." };
    }
    var u = lk.unlock;
    if (u.type === "lookup") s.flags["lookup:" + u.value] = true;
    else s.flags["choice:" + u.exhibitId + ":" + u.value] = true;
    var opened = D.years[s.year].exhibits.filter(function (id) { return NS.isAvailable(s, id) && before.indexOf(id) < 0; });
    return { ok: true, code: code, opened: opened,
             message: opened.length ? "Record found for " + code + ". New files opened." : "Record found for " + code + ". Those files are already open." };
  };

  NS.collect = function (s, id, meta) {
    var found = s.notebook.filter(function (n) { return n.id === id; })[0];
    if (found) return false;
    s.notebook.push({ id: id, room: meta.room || D.exhibits[id].room, hotspot: meta.hotspot || null, via: meta.via || null, at: Date.now() });
    return true;
  };

  NS.inspect = function (s, id, meta) {
    var isNew = !s.inspected[id];
    s.inspected[id] = true;
    if (id !== "case-board") NS.collect(s, id, meta || {});
    return isNew;
  };

  NS.inNotebook = function (s, id) {
    return s.notebook.some(function (n) { return n.id === id; });
  };

  /* The exhibit's own source and timing, for provenance lines. */
  NS.sourceOf = function (ex) {
    var c = ex.content || {};
    return c.source || c.signedBy || c.author || c.speaker || c.operator || "";
  };

  NS.timesOf = function (ex) {
    var c = ex.content || {}, out = [];
    function add(t, text) { if (t && /^\d{2}:\d{2}(:\d{2})?$/.test(String(t))) out.push({ time: String(t).length === 5 ? t + ":00" : String(t), text: text }); }
    add(c.time, c.event || c.entry && (typeof c.entry === "string" ? c.entry : "") || c.caption || ex.title);
    add(c.timestamp, c.imageDescription ? ex.title : ex.title);
    if (c.entry && typeof c.entry === "object") add(c.entry.time, (c.entry.lot ? "Lot " + c.entry.lot + " " : "") + (c.entry.destination || ""));
    (c.frames || []).forEach(function (f) { add(f.time, f.visual + " Sound: " + f.audio); });
    (c.rows || []).forEach(function (r) {
      if (Array.isArray(r)) {
        if (c.columns && /time/i.test(c.columns[0])) add(r[0], r.slice(1).map(function (v, i) { var col = c.columns[i + 1]; return /event|locker/i.test(col) ? String(v) : col + ": " + v; }).join(" · "));
      } else if (r.time) {
        var rest = Object.keys(r).filter(function (k) { return k !== "time"; }).map(function (k) { return r[k]; }).join(" · ");
        add(r.time, rest);
      }
    });
    (c.annotations || []).forEach(function (a) { add(a.time, a.text); });
    return out;
  };

  NS.timeline = function (s) {
    var rows = [];
    s.notebook.forEach(function (n) {
      if (s.v2 && !NS.isAvailable(s, n.id)) return;
      var ex = D.exhibits[n.id];
      NS.timesOf(ex).forEach(function (t) { rows.push({ time: t.time, text: t.text, id: n.id, title: ex.title }); });
    });
    rows.sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; });
    return rows;
  };

  /* Verdict: evidence groups pinned + an explanation of reasonable length. */
  NS.MIN_WORDS = 12;
  NS.evaluateVerdict = function (s) {
    var req = D.verdict[s.year], results = {}, allOk = true;
    NS.CLAIM_IDS.forEach(function (cid) {
      var claim = req[cid], b = s.board[cid];
      var pinHashes = b.pins.map(function (id) { return NS.hash("pin|" + id); });
      var unmet = claim.groups.filter(function (g) { return !g.anyOf.some(function (h) { return pinHashes.indexOf(h) >= 0; }); });
      var words = NS.wordCount(b.text);
      var cautions = b.pins.filter(function (id) { return claim.cautions[id]; }).map(function (id) { return { id: id, text: claim.cautions[id] }; });
      var status, next;
      if (unmet.length) { status = "evidence"; next = unmet[0].nextStep; }
      else if (words < NS.MIN_WORDS) { status = "explain"; next = "The pinned evidence can support this claim. Write how each exhibit connects to the next, in at least two sentences."; }
      else { status = "supported"; next = null; }
      if (status !== "supported") allOk = false;
      results[cid] = { status: status, next: next, unmetCount: unmet.length, cautions: cautions, words: words };
    });
    return { at: Date.now(), ok: allOk, results: results };
  };

  /* Locker Q3 commitment: the crew names two records that point to it before it opens. */
  NS.checkLockerCommit = function (s, ids) {
    var groups = D.lockerCommit[s.year] || [];
    var hashes = ids.filter(Boolean).map(function (id) { return NS.hash("locker|" + id); });
    if (ids.filter(Boolean).length < 2 || ids[0] === ids[1]) return { ok: false, feedback: "Choose two different records from your notebook." };
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      if (!g.anyOf.some(function (h) { return hashes.indexOf(h) >= 0; })) return { ok: false, feedback: g.feedback };
    }
    return { ok: true, feedback: null };
  };

  /* Hint ladder. */
  NS.leads = function (s) {
    var leads = D.leads[s.year] || [];
    if (!s.v2 || !NS.chapterExhibitOpen) return leads;
    return leads.filter(function (lead) {
      return NS.chapterItemOpen(s, lead.id) && lead.evidence.filter(function (id) { return NS.inYear(s, id); })
        .every(function (id) { return NS.chapterExhibitOpen(s, id); });
    });
  };

  NS.leadProgress = function (s, lead) {
    var ev = lead.evidence.filter(function (id) { return NS.inYear(s, id); });
    var got = ev.filter(function (id) { return s.inspected[id]; });
    return { found: got.length, total: ev.length };
  };

  NS.locationHint = function (s, lead) {
    var missing = lead.evidence.filter(function (id) { return NS.inYear(s, id) && !s.inspected[id]; });
    for (var i = 0; i < missing.length; i++) {
      var where = NS.whereIs(missing[i]);
      if (where.length) {
        var w = where[0];
        var avail = NS.isAvailable(s, missing[i]);
        var g = NS.gateOf(missing[i]);
        var extra = avail ? "" : " " + NS.lockedHint(g);
        return "Try the " + w.hotspot.label.toLowerCase() + " in " + D.rooms[w.room].label + "." + extra;
      }
    }
    return missing.length ? "One record for this lead comes from the opening Dispatch call." : "You have found every record for this lead. Now compare them and write what they show.";
  };

  /* Timer. */
  NS.phaseList = function (s) { return s.v2 && NS.chapterPhases ? NS.chapterPhases(s) : PHASES[s.length] || PHASES[50]; };
  NS.phaseElapsed = function (s) {
    var t = s.timer;
    return t.elapsed + (t.running && t.lastStart ? Date.now() - t.lastStart : 0);
  };
  NS.phaseRemaining = function (s) {
    var p = NS.phaseList(s)[s.timer.phase];
    return p.min * 60000 - NS.phaseElapsed(s);
  };
  NS.timerStart = function (s) {
    if (!s.timer.running) { s.timer.running = true; s.timer.lastStart = Date.now(); }
  };
  NS.timerPause = function (s) {
    if (s.timer.running) { s.timer.elapsed = NS.phaseElapsed(s); s.timer.running = false; s.timer.lastStart = null; }
  };
  NS.timerAdd = function (s, minutes) {
    s.timer.elapsed -= minutes * 60000;
    var chapter = NS.chapter && NS.chapter(s);
    if (chapter) {
      var record = NS.chapterRecord(s, chapter);
      record.addedMs = (record.addedMs || 0) + minutes * 60000;
    }
  };
  NS.setPhase = function (s, index) {
    var list = NS.phaseList(s);
    s.timer.phase = Math.max(0, Math.min(list.length - 1, index));
    s.timer.elapsed = 0;
    if (s.timer.running) s.timer.lastStart = Date.now();
  };
})();
