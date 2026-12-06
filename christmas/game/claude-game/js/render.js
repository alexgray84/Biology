/* The Missing North Star: renders exhibit data as readable HTML, tables, charts and diagrams. */
(function () {
  "use strict";
  var NS = (window.NS = window.NS || {});
  var D = window.NS_DATA;
  var esc = NS.esc;

  var DESCRIPTIVE = ["visualDescription", "imageDescription", "textDescription", "accessibleDescription", "description"];
  var TASKS = ["pupilTask", "instruction", "inspectionQuestion"];
  /* Keys handled elsewhere or not for display. */
  var SKIP = { terminals: 1, startRoom: 1, schematic: 1, draw: 1, feedback: 1, measurementChoices: 1, diagramExhibitId: 1, actionLabel: 1, confirmation: 1 };

  function dl(pairs) {
    if (!pairs.length) return "";
    return "<dl class=\"facts\">" + pairs.map(function (p) {
      return "<div><dt>" + esc(p[0]) + "</dt><dd>" + esc(p[1]) + "</dd></div>";
    }).join("") + "</dl>";
  }

  function objectFacts(obj) {
    return dl(Object.keys(obj).filter(function (k) { return obj[k] !== null && typeof obj[k] !== "object"; })
      .map(function (k) { return [NS.label(k), NS.fmtValue(obj[k])]; }));
  }

  function table(headers, rows, caption) {
    return "<div class=\"table-wrap\"><table>" + (caption ? "<caption>" + esc(caption) + "</caption>" : "") +
      "<thead><tr>" + headers.map(function (h) { return "<th scope=\"col\">" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) {
        return "<tr>" + r.map(function (c, i) {
          return i === 0 ? "<th scope=\"row\">" + esc(NS.fmtValue(c)) + "</th>" : "<td>" + esc(NS.fmtValue(c)) + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
  }

  function objectRowsTable(rows, caption, units) {
    var keys = [];
    rows.forEach(function (r) { Object.keys(r).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); });
    var headers = keys.map(function (k) {
      var lab = NS.label(k);
      if (units && units[k]) lab += " (" + units[k] + ")";
      return lab;
    });
    return table(headers, rows.map(function (r) { return keys.map(function (k) { return r[k] === undefined ? "" : r[k]; }); }), caption);
  }

  /* ---------- line chart from points ---------- */
  NS.chart = function (c) {
    var pts = (c.points || []).map(function (p) {
      if (Array.isArray(p)) return [Number(p[0]), Number(p[1])];
      var ks = Object.keys(p);
      return [Number(p[ks[0]]), Number(p[ks[1]])];
    });
    if (!pts.length) return "";
    var W = 640, H = 360, L = 74, R = 24, T = 20, B = 62;
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var landmarks = (c.landmarks || []).map(function (l) { return l.distanceM; });
    var xMax = niceMax(Math.max.apply(null, xs)), yMax = niceMax(Math.max.apply(null, ys.concat(landmarks)));
    function X(v) { return L + (v / xMax) * (W - L - R); }
    function Y(v) { return H - B - (v / yMax) * (H - T - B); }
    var out = ["<svg class=\"chart\" viewBox=\"0 0 " + W + " " + H + "\" role=\"img\" aria-label=\"" +
      esc((c.yAxis ? c.yAxis.label : "Value") + " against " + (c.xAxis ? c.xAxis.label : "time") + ". The data table below lists every point.") + "\">"];
    var xStep = step(xMax), yStep = step(yMax), v;
    for (v = 0; v <= xMax + 1e-9; v += xStep) {
      out.push("<line class=\"grid\" x1=\"" + X(v) + "\" x2=\"" + X(v) + "\" y1=\"" + T + "\" y2=\"" + (H - B) + "\"/>" +
        "<text class=\"tick\" x=\"" + X(v) + "\" y=\"" + (H - B + 20) + "\" text-anchor=\"middle\">" + round(v) + "</text>");
    }
    for (v = 0; v <= yMax + 1e-9; v += yStep) {
      out.push("<line class=\"grid\" x1=\"" + L + "\" x2=\"" + (W - R) + "\" y1=\"" + Y(v) + "\" y2=\"" + Y(v) + "\"/>" +
        "<text class=\"tick\" x=\"" + (L - 8) + "\" y=\"" + (Y(v) + 5) + "\" text-anchor=\"end\">" + round(v) + "</text>");
    }
    (c.landmarks || []).forEach(function (l) {
      out.push("<line class=\"landmark\" x1=\"" + L + "\" x2=\"" + (W - R) + "\" y1=\"" + Y(l.distanceM) + "\" y2=\"" + Y(l.distanceM) + "\"/>" +
        "<text class=\"landmark-label\" x=\"" + (W - R - 4) + "\" y=\"" + (Y(l.distanceM) - 6) + "\" text-anchor=\"end\">" + esc(l.label + " · " + l.distanceM + " m") + "</text>");
    });
    (c.annotations || []).forEach(function (a, ai) {
      out.push("<line class=\"annot\" x1=\"" + X(a.elapsedS) + "\" x2=\"" + X(a.elapsedS) + "\" y1=\"" + T + "\" y2=\"" + (H - B) + "\"/>" +
        "<text class=\"annot-label\" x=\"" + (X(a.elapsedS) - 4) + "\" y=\"" + (T + 14 + ai * 18) + "\" text-anchor=\"end\">" + esc(a.text) + "</text>");
    });
    out.push("<line class=\"axis\" x1=\"" + L + "\" x2=\"" + (W - R) + "\" y1=\"" + (H - B) + "\" y2=\"" + (H - B) + "\"/>");
    out.push("<line class=\"axis\" x1=\"" + L + "\" x2=\"" + L + "\" y1=\"" + T + "\" y2=\"" + (H - B) + "\"/>");
    out.push("<polyline class=\"series\" points=\"" + pts.map(function (p) { return X(p[0]) + "," + Y(p[1]); }).join(" ") + "\"/>");
    pts.forEach(function (p) { out.push("<circle class=\"dot\" cx=\"" + X(p[0]) + "\" cy=\"" + Y(p[1]) + "\" r=\"4.5\"/>"); });
    if (c.xAxis) out.push("<text class=\"axis-label\" x=\"" + ((L + W - R) / 2) + "\" y=\"" + (H - 14) + "\" text-anchor=\"middle\">" + esc(c.xAxis.label + " (" + c.xAxis.unit + ")") + "</text>");
    if (c.yAxis) {
      var yLabel = c.yAxis.label + " (" + c.yAxis.unit + ")";
      var fs = Math.min(17, Math.floor((H - T - B - 8) / (yLabel.length * 0.56)));
      out.push("<text class=\"axis-label\" style=\"font-size:" + fs + "px\" transform=\"translate(18 " + ((T + H - B) / 2) + ") rotate(-90)\" text-anchor=\"middle\">" + esc(yLabel) + "</text>");
    }
    out.push("</svg>");
    var headers = [(c.xAxis ? c.xAxis.label + " (" + c.xAxis.unit + ")" : "x"), (c.yAxis ? c.yAxis.label + " (" + c.yAxis.unit + ")" : "y")];
    return "<figure class=\"chart-figure\">" + out.join("") + "<details class=\"data-table\"><summary>Data table: every plotted point</summary>" + table(headers, pts) + "</details></figure>";
  };

  function niceMax(v) { if (v <= 0) return 1; var s = step(v * 1.1); return Math.ceil((v * 1.05) / s) * s; }
  function step(v) { var raw = v / 6, mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), n = raw / mag; return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag; }
  function round(v) { return Math.round(v * 100) / 100; }

  /* ---------- Year 8 inspection pane ray diagram ---------- */
  NS.paneDiagram = function (c, opts) {
    var d = c.diagram, sel = opts.path, normals = opts.normals;
    var W = 640, H = 560, L = 40, R = 20, T = 20, B = 40;
    var xr = d.coordinateSystem.xRange, yr = d.coordinateSystem.yRange;
    function X(v) { return L + ((v - xr[0]) / (xr[1] - xr[0])) * (W - L - R); }
    function Y(v) { return H - B - ((v - yr[0]) / (yr[1] - yr[0])) * (H - T - B); }
    var out = ["<svg class=\"pane\" viewBox=\"0 0 " + W + " " + H + "\" role=\"img\" aria-label=\"" + esc(c.accessibleDescription) + "\">"];
    d.regions.forEach(function (r) {
      var glass = /glass/i.test(r.medium);
      out.push("<rect class=\"" + (glass ? "glass" : "air") + "\" x=\"" + X(r.xStart) + "\" y=\"" + T + "\" width=\"" + (X(r.xEnd) - X(r.xStart)) + "\" height=\"" + (H - T - B) + "\"/>" +
        "<text class=\"region-label\" x=\"" + ((X(r.xStart) + X(r.xEnd)) / 2) + "\" y=\"" + (H - B + 24) + "\" text-anchor=\"middle\">" + esc(r.medium) + "</text>");
    });
    var rail = d.cameraRail;
    out.push("<line class=\"rail\" x1=\"" + X(rail.x) + "\" x2=\"" + X(rail.x) + "\" y1=\"" + T + "\" y2=\"" + (H - B) + "\"/>");
    out.push("<rect class=\"photo-band\" x=\"" + (X(rail.x) - 9) + "\" y=\"" + Y(rail.observedYCm + rail.readingToleranceCm) + "\" width=\"18\" height=\"" + (Y(rail.observedYCm - rail.readingToleranceCm) - Y(rail.observedYCm + rail.readingToleranceCm)) + "\"/>");
    out.push("<text class=\"rail-label\" x=\"" + (X(rail.x) - 12) + "\" y=\"" + (Y(rail.observedYCm) + 26) + "\" text-anchor=\"end\">Photo " + rail.observedYCm + " cm</text>");
    d.optionPaths.forEach(function (p) {
      var on = sel === p.id;
      out.push("<polyline class=\"ray ray-" + p.id + (on ? " selected" : "") + (sel && !on ? " dim" : "") + "\" points=\"" +
        p.points.map(function (pt) { return X(pt[0]) + "," + Y(pt[1]); }).join(" ") + "\"/>");
      var last = p.points[p.points.length - 1];
      out.push("<text class=\"ray-label ray-" + p.id + "\" x=\"" + (X(last[0]) - 14) + "\" y=\"" + (Y(last[1]) - 8) + "\" text-anchor=\"end\">" + esc(p.label) + "</text>");
      if (normals && on) {
        [1, 2].forEach(function (i) {
          var pt = p.points[i];
          out.push("<line class=\"normal\" x1=\"" + (X(pt[0]) - 60) + "\" x2=\"" + (X(pt[0]) + 60) + "\" y1=\"" + Y(pt[1]) + "\" y2=\"" + Y(pt[1]) + "\"/>" +
            "<text class=\"normal-label\" x=\"" + (X(pt[0]) + 62) + "\" y=\"" + (Y(pt[1]) + 4) + "\">normal</text>");
        });
      }
    });
    if (normals && !sel) {
      out.push("<text class=\"normal-label\" x=\"" + X(15) + "\" y=\"" + (T + 18) + "\" text-anchor=\"middle\">Select a path to draw its normals</text>");
    }
    out.push("<circle class=\"source\" cx=\"" + X(d.source.point[0]) + "\" cy=\"" + Y(d.source.point[1]) + "\" r=\"7\"/>");
    out.push("<text class=\"source-label\" x=\"" + (X(0) + 12) + "\" y=\"" + (Y(0) - 10) + "\">" + esc(d.source.label) + "</text>");
    out.push("</svg>");
    return out.join("");
  };

  /* ---------- generic exhibit content ---------- */
  NS.renderContent = function (ex, s) {
    var c = ex.content || {}, parts = [], used = {};
    function use(k) { used[k] = 1; return c[k]; }

    if (ex.kind === "transcript" && Array.isArray(c.lines)) {
      use("lines");
      parts.push("<div class=\"transcript\">" + c.lines.map(function (l) {
        return "<p><strong>" + esc(c.speaker || "Speaker") + ":</strong> " + esc(l) + "</p>";
      }).join("") + "</div>");
      use("speaker");
    }
    if (Array.isArray(c.lines) && !used.lines) {
      use("lines");
      parts.push("<div class=\"interview\">" + c.lines.map(function (l) {
        return "<div class=\"qa\"><p class=\"q\"><span class=\"kicker\">Question</span> " + esc(l.prompt) + "</p>" +
          "<p class=\"a\"><strong>" + esc(c.speaker) + ":</strong> " + esc(l.response) + "</p></div>";
      }).join("") + "</div>");
      use("speaker");
    }
    if (c.frames) {
      use("frames");
      parts.push(table(["Station time", "What the recording shows", "Sound"], c.frames.map(function (f) { return [f.time, f.visual, f.audio]; }), "Recording frames"));
    }
    if (c.diagram && c.diagram.optionPaths) {
      use("diagram");
      parts.push("<div class=\"pane-tool\" data-pane>" + NS.paneDiagram(c, s ? s.pane : {}) +
        "<fieldset class=\"choice-row\"><legend>Select a path to examine</legend>" +
        c.diagram.optionPaths.map(function (p) {
          return "<label><input type=\"radio\" name=\"pane-path\" value=\"" + p.id + "\" data-action=\"pane-path\"" + (s && s.pane.path === p.id ? " checked" : "") + "> " + esc(p.label) + "</label>";
        }).join("") +
        "</fieldset>" + (s && s.pane.normals ? "<p class=\"small\">Dispatch's hint has drawn the normals on the selected path.</p>" : "") +
        table(["Path", "Enters glass at (cm)", "Leaves glass at (cm)", "Reaches camera rail at (cm)"],
          c.diagram.optionPaths.map(function (p) { return [p.label, p.points[1][1], p.points[2][1], p.points[3][1]]; }), "Path geometry (along-pane position at each boundary)") +
        "<p class=\"small\">Normal: " + esc(c.diagram.normalDirection) + "</p></div>");
    }
    if (c.points) {
      use("points"); use("xAxis"); use("yAxis"); use("landmarks"); use("annotations");
      parts.push(NS.chart(c));
      if (c.landmarks) parts.push(table(["Landmark", "Distance from camera (m)"], c.landmarks.map(function (l) { return [l.label, l.distanceM]; }), "Route survey"));
      if (c.annotations) parts.push(table(["Elapsed (s)", "Station time", "Event"], c.annotations.map(function (a) { return [a.elapsedS, a.time, a.text]; }), "Recorder notes"));
    }
    if (c.columns && c.rows) {
      use("columns"); use("rows");
      parts.push(table(c.columns, c.rows));
    } else if (Array.isArray(c.rows)) {
      use("rows");
      var units = {};
      if (c.unit) ["fat", "carbohydrate", "fibre"].forEach(function (k) { units[k] = c.unit; });
      if (c.breathingUnit) { units.breathingRate = "breaths/min"; units.heartRate = "beats/min"; }
      parts.push(objectRowsTable(c.rows, null, units));
    }
    if (c.entries) {
      use("entries");
      parts.push("<ol class=\"programme\">" + c.entries.map(function (e) {
        return "<li><strong>Day " + e.day + ": " + esc(e.gift) + ".</strong> <span>" + esc(e.illustration) + "</span></li>";
      }).join("") + "</ol>");
    }
    if (c.labels) {
      use("labels");
      parts.push(dl(c.labels.map(function (l) { return [l.label, l.detail]; })));
    }
    if (c.cards || c.samples) {
      var cards = use("cards") || use("samples");
      parts.push("<div class=\"mini-cards\">" + cards.map(function (k) {
        return "<article class=\"mini-card\"><p class=\"kicker\">" + esc(k.sampleId || k.id || "") + (k.scaleBarLabel ? " · scale bar " + esc(k.scaleBarLabel) : "") + "</p>" +
          "<h4>" + esc(k.label) + "</h4><p>" + esc(k.caption || k.visualDescription || "") + "</p>" +
          (k.visualFeatures ? "<ul>" + k.visualFeatures.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" : "") + "</article>";
      }).join("") + "</div>");
    }
    if (c.branches) {
      use("branches");
      parts.push(table(["Branch", "From", "To", "Components in order"], c.branches.map(function (b) { return [b.id, b.from, b.to, b.components.join(", ")]; }), "Parallel branches"));
    }
    if (c.paths) {
      use("paths");
      parts.push(table(["From", "To", "Components in series"], c.paths.map(function (p) { return [p.from, p.to, p.components.join(", ")]; }), "Circuit loop"));
    }
    if (c.states && ex.kind !== "interactive-specimen") {
      use("states");
      parts.push(objectRowsTable(c.states, "Switch states"));
    }
    if (c.referenceElements) {
      use("referenceElements");
      parts.push(table(["Symbol", "Element", "Atomic number"], c.referenceElements.map(function (r) { return [r.symbol, r.name, r.atomicNumber]; }), "Periodic reference card"));
    }
    if (c.dimensions) {
      use("dimensions");
      parts.push(table(["State", "Perpendicular distance from pivot (m)"], c.dimensions.map(function (r) { return [r.state, r.perpendicularDistanceFromPivotM]; })));
    }
    if (c.connections && c.rooms) {
      use("connections"); use("rooms");
      var name = {};
      c.rooms.forEach(function (r) { name[r.id] = r.label; });
      parts.push(table(["Connection", "Between"], c.connections.map(function (k) { return [k.label, name[k.rooms[0]] + " and " + name[k.rooms[1]]]; }), "Station connections"));
    }
    if (Array.isArray(c.conditions)) {
      use("conditions");
      parts.push("<h4 class=\"sub\">Test conditions</h4><ul class=\"plain-list\">" + c.conditions.map(function (k) { return "<li>" + esc(k) + "</li>"; }).join("") + "</ul>");
    }
    ["reverse", "transcription", "entry", "label", "observation", "controlledConditions", "reference"].forEach(function (k) {
      if (c[k] && typeof c[k] === "object") {
        use(k);
        var title = { reverse: "Reverse of the card", transcription: "Transcription", entry: "Docket entry", label: "Visible label", observation: "Photo reading", controlledConditions: "Controlled conditions", reference: c[k].title || "Reference" }[k];
        var obj = Object.assign({}, c[k]);
        delete obj.title;
        parts.push("<h4 class=\"sub\">" + esc(title) + "</h4>" + objectFacts(obj));
      }
    });

    var facts = [];
    Object.keys(c).forEach(function (k) {
      if (used[k] || SKIP[k] || DESCRIPTIVE.indexOf(k) >= 0 || TASKS.indexOf(k) >= 0) return;
      var v = c[k];
      if (v === null || v === undefined || typeof v === "object") return;
      facts.push([NS.label(k), NS.fmtValue(v)]);
    });
    var html = "";
    if (facts.length) html += dl(facts);
    html += parts.join("");
    DESCRIPTIVE.forEach(function (k) {
      if (typeof c[k] === "string") html += "<p class=\"described\"><span class=\"kicker\">" + esc(NS.label(k)) + "</span> " + esc(c[k]) + "</p>";
    });
    TASKS.forEach(function (k) {
      if (typeof c[k] === "string") html += "<p class=\"task\"><span class=\"kicker\">" + esc(NS.label(k)) + "</span> " + esc(c[k]) + "</p>";
    });
    return html;
  };
})();
