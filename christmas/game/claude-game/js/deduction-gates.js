/* Claim checks: each case-board claim needs its deduction checks answered as well as pinned evidence and an
   explanation. Definitions come from tools/build_data.py (D.deductions); correct choices and key values ship
   only as salted hashes, so view-source does not reveal them. */
(function () {
  "use strict";
  var NS = window.NS, D = window.NS_DATA;
  var evaluatePinnedEvidence = NS.evaluateVerdict;
  var esc = NS.esc;

  function checksFor(s, cid) {
    var shared = (D.deductions.shared || {})[cid] || [];
    var year = (D.deductions[s.year] || {})[cid] || [];
    return shared.concat(year);
  }
  NS.checksFor = checksFor;

  function specialistReady(s, item) {
    return !NS.specialistReady || NS.specialistReady(s, item.id);
  }

  function blockedMessage(s, item) {
    return specialistReady(s, item) ? item.discover : "Open the matching file in Specialist files, then explain it to your crew to unlock this check.";
  }

  function ready(s, item) {
    return specialistReady(s, item) && (!item.needsCircuitTest || (s.circuit && s.circuit.done))
      && item.sources.every(function (id) { return NS.inYear(s, id) && s.inspected[id]; });
  }

  function selected(s, item) { return (s.deductionEvidence || {})[item.id]; }
  function typed(s, v) { return (s.deductionValues || {})[v.id] || ""; }

  NS.renderClaimChecks = function (s, cid) {
    var items = checksFor(s, cid);
    if (!items.length) return "";
    var content = items.map(function (item) {
      if (!ready(s, item)) return '<p class="small check-locked">' + esc(blockedMessage(s, item)) + '</p>';
      var values = item.values.map(function (v) {
        var id = "kv-" + v.id;
        return '<div class="kv-row"><label for="' + esc(id) + '">' + esc(v.label) + (v.unit ? " (" + esc(v.unit) + ")" : "") + '</label>' +
          '<input id="' + esc(id) + '" class="kv-input" autocomplete="off" spellcheck="false" inputmode="' + (v.kind === "number" ? "decimal" : "text") + '"' +
          (v.kind === "time" ? ' placeholder="hh:mm:ss"' : v.kind === "list" ? ' placeholder="e.g. 2,8,8"' : "") +
          ' value="' + esc(typed(s, v)) + '" data-bind="deductionValues.' + esc(v.id) + '"></div>';
      }).join("");
      var radios = item.choices.map(function (label, i) {
        var value = "abc"[i], rid = "ded-" + item.id + "-" + value;
        return '<label class="radio-card choice-card" for="' + esc(rid) + '"><input type="radio" id="' + esc(rid) + '" name="ded-' + esc(item.id) + '" value="' + value + '"' +
          (selected(s, item) === value ? " checked" : "") + ' data-bind="deductionEvidence.' + esc(item.id) + '"><span>' + esc(label) + '</span></label>';
      }).join("");
      return '<div class="deduction-choice">' +
        (values ? '<fieldset class="kv"><legend>Key values: work them out from your records</legend>' + values + '</fieldset>' : "") +
        '<fieldset class="choices"><legend>' + esc(item.prompt) + '</legend>' + radios + '</fieldset></div>';
    }).join("");
    return '<div class="deduction-checks" role="group" aria-label="Check your deduction"><p class="kicker">Check your deduction</p>' + content + "</div>";
  };

  NS.renderChallenge = function (s, res) {
    var c = D.challenges[s.year];
    if (!c) return "";
    var words = NS.wordCount(s.challenge);
    return '<section class="claim challenge" aria-labelledby="claim-challenge"><header><p class="kicker">Challenge · think harder</p>' +
      '<span class="badge ' + (res ? (res.status === "supported" ? "ok" : "warn") : "") + '">' + (res ? (res.status === "supported" ? "Submitted for teacher review" : "Needs more") : "Not yet submitted") + '</span></header>' +
      '<h3 id="claim-challenge">' + esc(c.prompt) + '</h3>' +
      '<label class="textarea-label" for="exp-challenge">Your crew\'s answer (at least ' + c.minWords + ' words). Your teacher reviews it.</label>' +
      '<textarea id="exp-challenge" rows="4" data-bind="challenge">' + esc(s.challenge) + '</textarea>' +
      '<p class="small wordcount" data-count-for="challenge">' + words + ' words</p><p class="small name-warn" data-name-warn-for="challenge" hidden>This looks as if it may contain a name. Use member letters only.</p>' +
      (res && res.status !== "supported" ? '<p class="feedback warn"><strong>Next step:</strong> ' + esc(res.next) + '</p>' : "") + '</section>';
  };

  function mark(result, status, next) {
    result.status = status;
    result.next = next;
    result.nextStep = next;
  }

  function normalised(text) {
    return String(text || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  /* What the crew has put into a claim, for "did the revision change anything?" */
  function snapshot(s, cid) {
    var items = checksFor(s, cid);
    return JSON.stringify([
      s.board[cid].pins.slice().sort(), normalised(s.board[cid].text),
      items.map(function (it) { return selected(s, it) || ""; }),
      items.map(function (it) { return it.values.map(function (v) { return NS.canonValue(v.kind, typed(s, v)); }); })
    ]);
  }

  var STOP = { the: 1, and: 1, from: 1, with: 1, that: 1, this: 1, into: 1, over: 1, under: 1, their: 1, card: 1, sheet: 1, note: 1, notes: 1, record: 1, records: 1, photo: 1, image: 1, still: 1, year: 1, crew: 1 };
  function stems(text) {
    return normalised(text).split(" ").filter(function (w) { return (w.length >= 4 || /\d/.test(w)) && !STOP[w]; })
      .map(function (w) { return /\d/.test(w) ? w : w.slice(0, 5); });
  }
  /* An explanation must engage with its evidence: a word from a pinned exhibit's title, or a key value it has worked out. */
  function citesEvidence(s, cid, text) {
    var words = {};
    stems(text).forEach(function (w) { words[w] = 1; });
    var raw = " " + normalised(text) + " ";
    var titleHit = s.board[cid].pins.some(function (id) {
      var ex = D.exhibits[id];
      return ex && stems(ex.title).some(function (w) { return words[w]; });
    });
    if (titleHit) return true;
    var terms = (D.claimTerms || {})[cid] || [];
    if (terms.some(function (k) { var t = normalised(k); return t && (t.indexOf(" ") >= 0 || /\d/.test(t) ? raw.indexOf(" " + t + " ") >= 0 : words[t.slice(0, 5)] || raw.indexOf(" " + t) >= 0); })) return true;
    return checksFor(s, cid).some(function (item) {
      return item.values.some(function (v) {
        var t = normalised(typed(s, v));
        if (t && raw.indexOf(" " + t + " ") >= 0) return true;
        return stems(v.label).some(function (w) { return words[w]; });
      });
    });
  }
  NS.citesEvidence = citesEvidence;
  function onTopic(c, text) {
    if (!c.topic || !c.topic.length) return true;
    var raw = normalised(text).replace(/\s+/g, " ");
    var toks = raw.split(" "), hits = 0;
    c.topic.forEach(function (k) {
      var key = normalised(k);
      if (!key) return;
      if (key.indexOf(" ") >= 0 || /\d/.test(key) ? (" " + raw + " ").indexOf(" " + key + " ") >= 0 : toks.some(function (t) { return t.indexOf(key) === 0; })) hits++;
    });
    return hits >= 2;
  }

  NS.evaluateVerdict = function (s, previous) {
    var verdict = evaluatePinnedEvidence(s);
    var texts = {};
    NS.CLAIM_IDS.forEach(function (id) { texts[id] = normalised(s.board[id].text); });
    if (previous === undefined) previous = s.submissions.length ? s.submissions[s.submissions.length - 1] : null;
    verdict.revised = 0;
    NS.CLAIM_IDS.forEach(function (cid) {
      var result = verdict.results[cid];
      result.snap = snapshot(s, cid);
      var before = previous && previous.results[cid];
      if (before && before.status !== "supported" && before.snap && before.snap !== result.snap) verdict.revised++;
      if (result.status !== "evidence") {
        var checks = checksFor(s, cid);
        var unseen = checks.filter(function (item) { return !ready(s, item); })[0];
        if (unseen) mark(result, "evidence", blockedMessage(s, unseen));
        else {
          var problem = null;
          checks.some(function (item) {
            return item.values.some(function (v) {
              var canon = NS.canonValue(v.kind, typed(s, v));
              if (!canon) { problem = "Work out the key value “" + v.label + "” from your records and enter it."; return true; }
              if (NS.hash("value|" + v.id + "|" + canon) !== v.answerHash) {
                problem = (v.misconceptions && v.misconceptions[canon]) || v.retry || item.retry;
                return true;
              }
              return false;
            }) || (function () {
              var sel = selected(s, item);
              if (!sel) { problem = "Choose an interpretation for each check on this claim."; return true; }
              if (NS.hash("choice|" + item.id + "|" + sel) !== item.correctHash) { problem = item.retry; return true; }
              return false;
            })();
          });
          if (problem) mark(result, "deduction", problem);
          else {
            var mine = texts[cid];
            var repeats = mine && NS.CLAIM_IDS.filter(function (id) { return texts[id] === mine; }).length > 1;
            if (result.status === "supported" && repeats) {
              mark(result, "explain", "This explanation is repeated on another claim. Explain what the exhibits pinned here establish about this specific claim.");
            } else if (result.status === "supported" && !citesEvidence(s, cid, mine)) {
              mark(result, "explain", "Name the evidence in your explanation: refer to at least one pinned exhibit or one of your key values, then say what it shows (for example, \u201cthe … shows …, so …\u201d).");
            }
          }
        }
      }
      if (result.status !== "supported" && before && before.status !== "supported" && before.snap === result.snap) {
        result.unchanged = true;
        mark(result, result.status, "Nothing on this claim has changed since the last feedback. " + result.next);
      }
    });
    var ch = D.challenges[s.year], chText = normalised(s.challenge);
    if (ch) {
      var chRes = { status: "supported", next: null };
      if (NS.wordCount(s.challenge) < ch.minWords) chRes = { status: "explain", next: "Answer the challenge in at least " + ch.minWords + " words: describe the situation, then justify it with a record or a calculation." };
      else if (NS.CLAIM_IDS.some(function (id) { return texts[id] && texts[id] === chText; })) chRes = { status: "explain", next: "The challenge needs its own answer, not a copy of a claim explanation." };
      else if (!onTopic(ch, s.challenge)) chRes = { status: "explain", next: "Your answer needs to deal with this challenge's science. Re-read the question, use the key terms it involves, and justify with a record or a calculation." };
      verdict.challenge = chRes;
    }
    verdict.ok = NS.CLAIM_IDS.every(function (cid) { return verdict.results[cid].status === "supported"; }) &&
      (!verdict.challenge || verdict.challenge.status === "supported");
    return verdict;
  };
})();
