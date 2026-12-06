/* Witness statements, evidence matching and crew-scoped testimony. */
(function () {
  "use strict";
  var NS = window.NS, D = window.NS_DATA, esc = NS.esc;
  // Older generated pupil data does not contain the validated witness hotspot.
  var WITNESS_SPOTS = { gallery: "gallery-window", "carol-hall": "hall-files", dispatch: "radio", "service-passage": "clipboard" };

  NS.interviewsAt = function (s, room, hotspot) {
    var v2 = NS.gameplay(s);
    return v2 ? v2.interviews.filter(function (i) {
      var witnessSpot = i.hotspot || WITNESS_SPOTS[i.room];
      return i.room === room && witnessSpot && (!hotspot || hotspot === witnessSpot) && NS.chapterAllows(s, i.chapter);
    }) : [];
  };

  NS.presentEvidence = function (s, statement, exhibitId) {
    if (!NS.inNotebook(s, exhibitId) || !NS.isAvailable(s, exhibitId)) return { ok: false, message: "Choose an open record from your notebook." };
    var v2 = NS.gameplay(s);
    var interview = v2 && v2.interviews.find(function (item) { return item.statements.indexOf(statement) >= 0; });
    if (!interview || !NS.chapterAllows(s, interview.chapter)) return { ok: false, message: "That statement is not open yet." };
    var match = statement.breakthrough;
    if (match && NS.hash("interview|" + s.year + "|" + statement.id + "|" + exhibitId) === match.triggerHash) {
      return { ok: true, message: match.question };
    }
    var lines = D.reactions[interview.speaker] || {};
    var reaction = lines[exhibitId];
    return { ok: false, message: (typeof reaction === "string" && reaction) || lines._default || "The witness reads the record. “That doesn't change my account.”" };
  };

  function leadDirections(ids) {
    return (ids || []).map(function (id) {
      var exhibit = D.exhibits[id];
      if (!exhibit) return "";
      var location = NS.whereIs(id).find(function (entry) { return entry.room === exhibit.room; });
      if (!location) return "";
      return "Visit " + D.rooms[location.room].label + " and look for “" + exhibit.title +
        "” under “" + location.hotspot.label + "”.";
    }).filter(Boolean);
  }

  NS.testimonyLeadHTML = function (exhibit) {
    var leads = exhibit.content.leads || [];
    return leads.length ? '<div class="note witness-lead"><p><strong>New ' +
      (leads.length === 1 ? "lead" : "leads") + '</strong></p>' +
      leads.map(function (lead) { return '<p>' + esc(lead) + '</p>'; }).join("") + '</div>' : "";
  };

  function registerTestimony(s, interview, statement) {
    var id = "testimony-" + s.year + "-" + statement.id;
    if (!D.exhibits[id]) {
      D.exhibits[id] = {
        id: id, year: s.year, room: interview.room, kind: "testimony",
        title: interview.speaker + " · " + (statement.breakthrough.title || "Testimony"),
        availability: { after: "breakthrough", value: statement.id },
        relatedExhibits: [],
        content: {
          speaker: interview.speaker,
          quote: NS.unseal(statement.breakthrough.sealed),
          leads: leadDirections(statement.breakthrough.opens)
        }
      };
    }
    return id;
  }

  NS.restoreTestimonies = function (s) {
    var v2 = NS.gameplay(s);
    if (!v2) return;
    v2.interviews.forEach(function (interview) {
      interview.statements.forEach(function (statement) {
        if (statement.breakthrough && s.breakthroughs[statement.id]) {
          registerTestimony(s, interview, statement);
          NS.unlockChapterItems(s, statement.breakthrough.opens);
        }
      });
    });
  };

  NS.answerContradiction = function (s, interview, statement, exhibitId, choice) {
    if (interview.statements.indexOf(statement) < 0) return { ok: false, message: "This is not the witness who made that statement." };
    var attempt = NS.presentEvidence(s, statement, exhibitId);
    if (!attempt.ok) return attempt;
    var match = statement.breakthrough;
    if (!Number.isInteger(choice) || choice < 0 || choice >= match.choices.length) return { ok: false, message: "Choose the contradiction supported by the record." };
    if (NS.hash("contradiction|" + s.year + "|" + statement.id + "|" + choice) !== match.choiceHash) {
      return { ok: false, message: NS.unseal(match.sealedFeedback)[choice] || "Look again at what the record establishes." };
    }
    var id = registerTestimony(s, interview, statement);
    if (!s.breakthroughs[statement.id]) {
      s.breakthroughs[statement.id] = id;
      NS.inspect(s, id, { room: interview.room, via: "Witness interview" });
      NS.unlockChapterItems(s, match.opens);
    }
    var content = D.exhibits[id].content;
    return { ok: true, id: id, message: [content.quote].concat(content.leads).join(" ") };
  };

  NS.interviewHTML = function (s, interview, view, notebookOptions) {
    return '<p class="witness-line">' + esc(interview.opening) + '</p><ol class="interview-transcript">' +
      interview.statements.map(function (statement) {
        var id = statement.id, block = view[id] || {}, testimonyId = s.breakthroughs[id];
        var panel = "";
        if (block.picker) {
          panel = '<form data-form="interview-evidence" data-statement="' + esc(id) + '" class="inline-form">' +
            '<label for="interview-record-' + esc(id) + '">Notebook exhibit</label><select id="interview-record-' + esc(id) + '" name="exhibit">' +
            notebookOptions + '</select><button class="btn primary" type="submit">Show exhibit</button></form>';
        }
        if (block.exhibit) {
          var b = statement.breakthrough;
          panel = '<form data-form="interview-contradiction" data-statement="' + esc(id) + '"><fieldset class="choices"><legend>' + esc(b.question) + '</legend>' +
            b.choices.map(function (choice, i) {
              return '<label class="radio-card choice-card"><input type="radio" name="choice" value="' + i + '" required' +
                (block.choice === i ? " checked" : "") + '><span>' + esc(choice) + '</span></label>';
            }).join("") + '</fieldset><button class="btn primary" type="submit">Explain the contradiction</button></form>';
        }
        return '<li><p class="witness-line">' + esc(statement.text) + '</p>' +
          '<div class="btn-row"><button type="button" class="btn" data-action="interview-press" data-id="' + esc(id) + '" aria-expanded="' + !!block.press + '">Press</button>' +
          (testimonyId ? '<button type="button" class="btn" data-action="open-exhibit" data-id="' + esc(testimonyId) + '">Open testimony</button>'
            : '<button type="button" class="btn" data-action="interview-present" data-id="' + esc(id) + '">Present evidence</button>') + '</div>' +
          (block.press ? '<p class="witness-reply">' + esc(statement.press) + '</p>' : '') +
          (block.message ? '<p class="feedback warn">' + esc(block.message) + '</p>' : '') + panel +
          (testimonyId ? '<blockquote class="witness-reply"><strong>Breakthrough · testimony filed</strong><p>' +
            esc(D.exhibits[testimonyId].content.quote) + '</p></blockquote>' +
            NS.testimonyLeadHTML(D.exhibits[testimonyId]) : '') + '</li>';
      }).join("") + '</ol>';
  };
})();
