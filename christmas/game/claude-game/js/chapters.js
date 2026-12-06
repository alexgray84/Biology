/* Staged investigation, evidence-led scrolls and Dispatch reveals. */
(function () {
  "use strict";
  var NS = window.NS, D = window.NS_DATA, esc = NS.esc;
  var ORDER = ["orient", "ch1", "ch2", "ch3", "final", "individual"];

  NS.gameplay = function (s) { return s.v2 && (D.gameplayV2 || {})[s.year]; };
  NS.phaseId = function (s) { return NS.phaseList(s)[s.timer.phase].id; };
  NS.chapterAllows = function (s, id) {
    if (!NS.gameplay(s) || !id) return true;
    // During Orient the opening call is on screen, but free exploration starts in Chapter 1.
    return ORDER.indexOf(id) >= 0 && ORDER.indexOf(id) <= s.timer.phase;
  };
  NS.chapter = function (s) {
    var v2 = NS.gameplay(s);
    return v2 ? v2.chapters[s.timer.phase - 1] || null : null;
  };
  NS.chapterPhases = function (s) {
    var v2 = NS.gameplay(s), m = v2.phaseMinutes[s.length];
    return [{ id: "orient", label: "Orient", min: m.orient }].concat(v2.chapters.map(function (c, i) {
      return { id: c.id, label: "Chapter " + (i + 1) + " of 3", min: c.minutes[s.length] };
    }), [{ id: "final", label: "Final report", min: m.final }, { id: "individual", label: "Individual check", min: m.check }]);
  };

  NS.chapterRecord = function (s, chapter) {
    return s.chapters[chapter.id] || (s.chapters[chapter.id] = { attempts: 0, selections: {}, locked: {} });
  };

  NS.unlockChapterItems = function (s, ids) {
    (ids || []).forEach(function (id) {
      if (id !== "mara-final-interview" && id !== "dispatch-retest") s.flags["v2-open:" + id] = true;
    });
  };

  NS.chapterItemOpen = function (s, id) {
    var v2 = NS.gameplay(s);
    if (!v2 || s.flags["v2-open:" + id]) return true;
    return !v2.chapters.some(function (chapter) {
      return (chapter.reveal.unlocks || []).indexOf(id) >= 0;
    }) && !v2.interviews.some(function (interview) {
      return interview.statements.some(function (statement) {
        return statement.breakthrough && (statement.breakthrough.opens || []).indexOf(id) >= 0;
      });
    });
  };

  NS.chapterExhibitOpen = function (s, id) {
    var v2 = NS.gameplay(s);
    return !v2 || id === D.openingExhibit ||
      (NS.chapterAllows(s, v2.exhibitChapters[id]) && NS.chapterItemOpen(s, id));
  };

  NS.chapterRooms = function (s) {
    var v2 = NS.gameplay(s);
    if (!v2) return Object.keys(D.rooms);
    var rooms = Object.keys(D.rooms).filter(function (room) {
      return room === D.startRoom || NS.interviewsAt(s, room).length || D.rooms[room].hotspots.some(function (spot) {
        return spot.exhibits.some(function (id) {
          return NS.inYear(s, id) && NS.chapterExhibitOpen(s, id);
        });
      });
    });
    // Retain passage rooms needed to reach a released destination.
    var paths = {};
    paths[D.startRoom] = [D.startRoom];
    var queue = [D.startRoom];
    while (queue.length) {
      var current = queue.shift();
      NS.adjacent(current).forEach(function (next) {
        if (!paths[next]) { paths[next] = paths[current].concat(next); queue.push(next); }
      });
    }
    return rooms.reduce(function (open, room) {
      (paths[room] || [room]).forEach(function (step) { if (open.indexOf(step) < 0) open.push(step); });
      return open;
    }, []);
  };

  function tileSeen(s, tile) {
    return tile.unlockedBy.some(function (id) { return NS.inNotebook(s, id) && NS.isAvailable(s, id); });
  }

  NS.submitScroll = function (s, chapter, selections) {
    var record = NS.chapterRecord(s, chapter), blanks = chapter.scroll.blanks;
    var ids = Object.keys(blanks), feedback = {}, count = 0;
    if (NS.chapter(s) !== chapter || record.closed) return { ok: false, count: 0, total: ids.length, marked: false, feedback: feedback };
    if (record.solved) return { ok: true, count: ids.length, total: ids.length, marked: true, feedback: feedback };
    var choices = ids.map(function (id) {
      var pick = record.locked[id] ? record.selections[id] : selections[id];
      return blanks[id].tiles.find(function (tile) { return tile.text === pick && tileSeen(s, tile); });
    });
    var missing = choices.findIndex(function (tile) { return !tile; });
    if (missing >= 0) return { ok: false, missing: ids[missing], marked: false, feedback: feedback };

    record.attempts++;
    var marked = record.attempts >= 3;
    ids.forEach(function (id, i) {
      var blank = blanks[id], pick = choices[i].text;
      record.selections[id] = pick;
      if (NS.hash("scroll|" + s.year + "|" + chapter.id + "|" + id + "|" + pick) === blank.answerHash) {
        count++;
        if (marked) record.locked[id] = true;
      } else if (marked) {
        feedback[id] = NS.unseal(blank.sealedFeedback)[pick] || "Check the record that supplies this tile.";
      }
    });
    record.solved = count === ids.length;
    if (record.solved) ids.forEach(function (id) { record.locked[id] = true; });
    record.result = { ok: record.solved, count: count, total: ids.length, marked: marked, feedback: feedback };
    return record.result;
  };

  NS.chapterStatus = function (s, chapter) {
    var record = NS.chapterRecord(s, chapter), scroll = !!record.solved;
    var last = (record.submissions || []).slice(-1)[0];
    var required = !(s.length === 40 && chapter.id === "ch1");
    var breakthrough = !required || !!s.breakthroughs[chapter.requiredBreakthrough];
    var claims = !!(last && last.ok);
    return { ok: scroll && claims && breakthrough, scroll: scroll, claims: claims, breakthrough: breakthrough };
  };

  NS.fileChapterClaims = function (s, chapter) {
    if (NS.chapter(s) !== chapter) return null;
    var record = NS.chapterRecord(s, chapter), status = NS.chapterStatus(s, chapter);
    if (record.closed || !status.scroll || !status.breakthrough) return null;
    var submissions = record.submissions || (record.submissions = []);
    var previous = submissions[submissions.length - 1] || null;
    var evaluated = NS.evaluateVerdict(s, previous);
    var results = {};
    chapter.claims.forEach(function (id) { results[id] = evaluated.results[id]; });
    var result = { results: results, ok: chapter.claims.every(function (id) { return results[id].status === "supported"; }) };
    submissions.push(result);
    return result;
  };

  NS.closeChapter = function (s, opts) {
    var chapter = NS.chapter(s);
    if (!chapter) return false;
    var record = NS.chapterRecord(s, chapter);
    if (record.closed) return false;
    var status = NS.chapterStatus(s, chapter);
    opts = opts || {};
    if (opts.carry) {
      if (!opts.teacher && NS.phaseRemaining(s) > -120000) return false;
    } else if (!status.ok) return false;
    record.closed = true;
    record.elapsed = Math.max(0, NS.phaseElapsed(s) + (record.addedMs || 0));
    var submission = (record.submissions || []).slice(-1)[0];
    record.carried = opts.carry ? chapter.claims.filter(function (id) {
      return !submission || submission.results[id].status !== "supported";
    }) : [];
    NS.unlockChapterItems(s, chapter.reveal.unlocks);
    // Once a chapter is filed, wait for the crew to read the reveal before starting the next clock.
    NS.timerPause(s);
    return true;
  };

  NS.advanceChapter = function (s) {
    var chapter = NS.chapter(s);
    if (!chapter || !NS.chapterRecord(s, chapter).closed) return false;
    NS.setPhase(s, s.timer.phase + 1);
    if (!s.timer.paused && !NS.chapter(s)) NS.timerStart(s);
    return true;
  };

  NS.scrollHTML = function (s, chapter) {
    var record = NS.chapterRecord(s, chapter), result = record.result, status = NS.chapterStatus(s, chapter);
    var parts = chapter.scroll.template.split(/\{([^}]+)\}/g);
    var blankIds = parts.filter(function (_, i) { return i % 2; });
    var sentence = parts.map(function (part, i) {
      if (!(i % 2)) return esc(part);
      var blank = chapter.scroll.blanks[part], locked = record.locked[part], label = "Blank " + (i + 1) / 2;
      if (locked) return '<strong class="locked-tile">' + esc(record.selections[part]) + '</strong>';
      return '<label class="sr-only" for="scroll-' + esc(part) + '">' + label + '</label><select id="scroll-' + esc(part) + '" name="' +
        esc(part) + '" data-scroll="' + esc(part) + '" class="scroll-tile" required><option value="">Choose a tile</option>' +
        blank.tiles.filter(function (tile) { return tileSeen(s, tile); }).map(function (tile) {
          return '<option value="' + esc(tile.text) + '"' + (record.selections[part] === tile.text ? ' selected' : '') + '>' + esc(tile.text) + '</option>';
        }).join("") + '</select>';
    }).join("");
    var feedback = result && result.marked ? blankIds.map(function (id, i) {
      var text = result.feedback[id];
      return text ? '<li><strong>Blank ' + (i + 1) + ':</strong> ' + esc(text) + '</li>' : '';
    }).join("") : "";
    return '<p>' + esc(chapter.question) + '</p><form data-form="case-scroll"><p class="small">Inspect records to add tiles to the scroll.</p><p class="scroll-sentence">' +
      sentence + '</p>' + (result ? '<p class="feedback ' + (result.ok ? 'ok' : 'warn') + '" tabindex="-1" data-scroll-result>' + result.count + ' of ' + result.total + ' blanks correct.</p>' : '') +
      (feedback ? '<ul class="scroll-feedback">' + feedback + '</ul>' : '') +
      (!record.solved ? '<button type="submit" class="btn primary">Check scroll</button>' : '') + '</form>' +
      '<section class="chapter-checklist"><h3>Before you close this chapter</h3><ul>' +
      '<li>' + (status.scroll ? "Case scroll checked" : "Complete the case scroll") + '</li><li>' +
      (status.claims ? "Chapter claims supported" : 'Support the chapter claims on the <button type="button" class="link" data-action="scroll-board">Case board</button>') + '</li><li>' +
      (status.breakthrough ? (s.length === 40 && chapter.id === "ch1" && !s.breakthroughs[chapter.requiredBreakthrough] ? "Witness breakthrough optional for this lesson" : "Witness breakthrough recorded") :
        "Present evidence to make a witness breakthrough") + '</li></ul>' +
      '</section>' +
      '<button type="button" class="btn primary" data-action="chapter-close"' + (status.scroll && status.breakthrough ? "" : " disabled") + '>Close chapter</button>' +
      (NS.phaseRemaining(s) <= -120000 ? ' <button type="button" class="btn" data-action="chapter-carry">File as open</button>' : '');
  };

  NS.filedScrollHTML = function (s) {
    return NS.gameplay(s).chapters.map(function (c) {
      var record = NS.chapterRecord(s, c);
      var summary = c.scroll.template.split(/\{([^}]+)\}/g).map(function (part, i) {
        return i % 2 ? (record.selections[part] || "…") : part;
      }).join("");
      return '<li><strong>' + esc(c.title) + '</strong><p>' + (record.solved ? esc(summary) : 'Scroll filed incomplete.') + '</p></li>';
    }).join("");
  };

  NS.carriedClaims = function (s) {
    var v2 = NS.gameplay(s);
    return v2 ? v2.chapters.reduce(function (out, c) {
      return out.concat(NS.chapterRecord(s, c).carried || []);
    }, []) : [];
  };
})();
