/* The Missing North Star: Year 7 Gallery panel circuit test, built from y7-gallery-circuit-test. */
(function () {
  "use strict";
  var NS = (window.NS = window.NS || {});
  var D = window.NS_DATA;
  var esc = NS.esc;

  function spec() { return D.exhibits["y7-gallery-circuit-test"].content; }

  /* What the panel does for the current meter position and switch state. */
  NS.circuitReading = function (s) {
    var c = spec(), cs = s.circuit;
    var st = c.states.filter(function (x) { return x.cradleSwitch === cs.sw; })[0] || c.states[0];
    var supplyOn = cs.meter === "beacon-series" || cs.meter === "indicator-series";
    var reading = null;
    if (cs.meter === "beacon-series") reading = st.beaconCurrentA;
    if (cs.meter === "indicator-series") reading = st.indicatorCurrentA;
    return {
      supplyOn: supplyOn,
      indicatorLit: supplyOn && st.indicatorLit,
      beaconLit: supplyOn && st.beaconTestLampLit,
      reading: reading,
      feedback: cs.meter ? (c.feedback[cs.meter] || "") : ""
    };
  };

  function lamp(x, y, lit, label) {
    return "<g class=\"lamp" + (lit ? " lit" : "") + "\"><circle class=\"glow\" cx=\"" + x + "\" cy=\"" + y + "\" r=\"30\"/>" +
      "<circle class=\"bulb\" cx=\"" + x + "\" cy=\"" + y + "\" r=\"18\"/>" +
      "<line x1=\"" + (x - 12.7) + "\" y1=\"" + (y - 12.7) + "\" x2=\"" + (x + 12.7) + "\" y2=\"" + (y + 12.7) + "\"/>" +
      "<line x1=\"" + (x - 12.7) + "\" y1=\"" + (y + 12.7) + "\" x2=\"" + (x + 12.7) + "\" y2=\"" + (y - 12.7) + "\"/>" +
      "<text class=\"comp-label\" x=\"" + x + "\" y=\"" + (y + 44) + "\" text-anchor=\"middle\">" + esc(label) + (lit ? " (lit)" : " (off)") + "</text></g>";
  }
  function meter(x, y, reading) {
    return "<g class=\"meter\"><circle cx=\"" + x + "\" cy=\"" + y + "\" r=\"19\"/><text x=\"" + x + "\" y=\"" + (y + 7) + "\" text-anchor=\"middle\" class=\"meter-a\">A</text>" +
      "<text class=\"meter-read\" x=\"" + x + "\" y=\"" + (y - 28) + "\" text-anchor=\"middle\">" + (reading === null ? "no reading" : reading.toFixed(2) + " A") + "</text></g>";
  }
  function wire(x1, y1, x2, y2) { return "<line class=\"wire\" x1=\"" + x1 + "\" y1=\"" + y1 + "\" x2=\"" + x2 + "\" y2=\"" + y2 + "\"/>"; }

  NS.circuitSVG = function (s) {
    var r = NS.circuitReading(s), cs = s.circuit, m = cs.meter;
    var out = ["<svg class=\"circuit\" viewBox=\"0 0 640 400\" role=\"img\" aria-label=\"" + esc(describe(s, r)) + "\">"];
    if (s.scaffolds["y7-indicator-deduction"]) {
      out.push("<rect class=\"scaffold-band\" x=\"70\" y=\"286\" width=\"500\" height=\"68\" rx=\"12\"/>" +
        "<text class=\"scaffold-text\" x=\"320\" y=\"278\" text-anchor=\"middle\">Every charge that passes through the beacon lamp travels along this branch</text>");
    }
    // supply and rails
    out.push(wire(90, 60, 296, 60), wire(344, 60, 550, 60), wire(90, 60, 90, 320), wire(550, 60, 550, 320));
    out.push("<g class=\"cell\"><line x1=\"304\" y1=\"40\" x2=\"304\" y2=\"80\"/><line class=\"short\" x1=\"318\" y1=\"48\" x2=\"318\" y2=\"72\"/>" +
      "<line x1=\"328\" y1=\"40\" x2=\"328\" y2=\"80\"/><line class=\"short\" x1=\"342\" y1=\"48\" x2=\"342\" y2=\"72\"/></g>" +
      "<text class=\"comp-label\" x=\"320\" y=\"28\" text-anchor=\"middle\">" + D.exhibits[spec().diagramExhibitId].content.supplyVoltageV + " V supply" + (r.supplyOn ? " (on)" : " (off until meter is in series)") + "</text>");
    // indicator branch (y=190)
    if (m === "indicator-series") out.push(wire(90, 190, 181, 190), meter(200, 190, r.reading), wire(219, 190, 382, 190));
    else out.push(wire(90, 190, 382, 190));
    out.push(lamp(400, 190, r.indicatorLit, "Indicator lamp"), wire(418, 190, 550, 190));
    // beacon branch (y=320)
    if (m === "beacon-series") out.push(wire(90, 320, 121, 320), meter(140, 320, r.reading), wire(159, 320, 200, 320));
    else out.push(wire(90, 320, 200, 320));
    out.push("<circle class=\"node\" cx=\"200\" cy=\"320\" r=\"5\"/><circle class=\"node\" cx=\"244\" cy=\"320\" r=\"5\"/>");
    out.push(cs.sw === "closed" ? "<line class=\"switch\" x1=\"200\" y1=\"320\" x2=\"244\" y2=\"320\"/>" : "<line class=\"switch\" x1=\"200\" y1=\"320\" x2=\"238\" y2=\"294\"/>");
    out.push("<text class=\"comp-label\" x=\"200\" y=\"390\" text-anchor=\"middle\">Cradle switch (" + cs.sw + ")</text>");
    out.push(wire(244, 320, 452, 320), lamp(470, 320, r.beaconLit, "Beacon test lamp"), wire(488, 320, 550, 320));
    if (m === "beacon-parallel") {
      out.push(wire(430, 320, 430, 262), wire(430, 262, 451, 262), meter(470, 262, null), wire(489, 262, 510, 262), wire(510, 262, 510, 320));
    }
    out.push("<circle class=\"node\" cx=\"90\" cy=\"190\" r=\"5\"/><circle class=\"node\" cx=\"550\" cy=\"190\" r=\"5\"/></svg>");
    return out.join("");
  };

  function describe(s, r) {
    var c = spec(), m = s.circuit.meter;
    var place = m ? c.measurementChoices.filter(function (x) { return x.id === m; })[0].label.toLowerCase() : "not placed";
    return "Circuit: 6 volt supply with two parallel branches. Ammeter " + place + ". Cradle switch " + s.circuit.sw + ". Indicator lamp " +
      (r.indicatorLit ? "lit" : "off") + ". Beacon test lamp " + (r.beaconLit ? "lit" : "off") + ". Meter " + (r.reading === null ? "shows no reading" : "reads " + r.reading + " amps") + ".";
  }

  NS.circuitDescribe = function (s) { return describe(s, NS.circuitReading(s)); };

  NS.circuitView = function (s) {
    var c = spec(), cs = s.circuit, r = NS.circuitReading(s);
    var predicted = !!cs.prediction;
    var html = "<div class=\"circuit-tool\" data-circuit>" +
      "<p class=\"task\"><span class=\"kicker\">Task</span> " + esc(c.instruction) + "</p>" +
      "<div class=\"circuit-grid\"><div class=\"circuit-figure\">" + NS.circuitSVG(s) +
      "<p class=\"live\">" + esc(describe(s, r)) + "</p></div><div class=\"circuit-controls\">" +
      "<fieldset><legend>1. Place the ammeter</legend>" + c.measurementChoices.map(function (ch) {
        return "<label class=\"radio-card\"><input type=\"radio\" name=\"meter\" value=\"" + ch.id + "\" data-action=\"circuit-meter\"" + (cs.meter === ch.id ? " checked" : "") + "> " + esc(ch.label) + "</label>";
      }).join("") + "</fieldset>";
    if (r.feedback) html += "<p class=\"feedback warn\">" + esc(r.feedback) + "</p>";
    html += "<fieldset><legend>2. Predict before you open the switch</legend>";
    if (!predicted) {
      html += "<p>When the cradle switch opens, what will the indicator lamp do?</p>" +
        "<div class=\"choice-row\">" + ["stays lit", "goes out", "not sure"].map(function (o) {
          return "<button type=\"button\" class=\"btn small\" data-action=\"circuit-predict\" data-value=\"" + o + "\">It " + o.replace("not sure", "might do either") + "</button>";
        }).join("") + "</div>";
    } else {
      html += "<p>Crew prediction: the indicator lamp <strong>" + esc(cs.prediction) + "</strong>.</p>";
    }
    html += "</fieldset><fieldset><legend>3. Test</legend>" +
      "<button type=\"button\" class=\"btn\" data-action=\"circuit-switch\"" + (predicted ? "" : " disabled") + " aria-pressed=\"" + (cs.sw === "open") + "\">" +
      (cs.sw === "closed" ? "Open the cradle switch" : "Close the cradle switch") + "</button>" +
      " <button type=\"button\" class=\"btn ghost\" data-action=\"circuit-record\"" + (cs.meter ? "" : " disabled") + ">Record this reading</button>" +
      (predicted ? "" : "<p class=\"small\">Make a prediction first.</p>") + "</fieldset></div></div>";
    if (cs.log.length) {
      html += "<div class=\"table-wrap\"><table><caption>Readings recorded by your crew</caption><thead><tr><th scope=\"col\">Ammeter position</th><th scope=\"col\">Cradle switch</th><th scope=\"col\">Indicator lamp</th><th scope=\"col\">Beacon test lamp</th><th scope=\"col\">Meter reading</th></tr></thead><tbody>" +
        cs.log.map(function (row) {
          return "<tr><th scope=\"row\">" + esc(row.place) + "</th><td>" + esc(row.sw) + "</td><td>" + (row.ind ? "lit" : "off") + "</td><td>" + (row.bea ? "lit" : "off") + "</td><td>" + (row.reading === null ? "no reading" : row.reading.toFixed(2) + " A") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    if (cs.done) {
      html += "<p class=\"feedback ok\">You have measured the beacon branch with the cradle switch open. Compare that reading with your prediction and with what Noor saw. Pin this test to the case board and explain what the lit indicator does and does not tell you.</p>";
    }
    return html + "</div>";
  };

  NS.circuitAction = function (s, action, value) {
    var cs = s.circuit;
    if (action === "circuit-meter") cs.meter = value;
    if (action === "circuit-predict") cs.prediction = value;
    if (action === "circuit-switch" && cs.prediction) cs.sw = cs.sw === "closed" ? "open" : "closed";
    if (action === "circuit-record" && cs.meter) {
      var r = NS.circuitReading(s);
      var place = spec().measurementChoices.filter(function (x) { return x.id === cs.meter; })[0].label;
      cs.log.push({ place: place, sw: cs.sw, ind: r.indicatorLit, bea: r.beaconLit, reading: r.reading });
      if (cs.meter === "beacon-series" && cs.sw === "open") cs.done = true;
    }
  };
})();
