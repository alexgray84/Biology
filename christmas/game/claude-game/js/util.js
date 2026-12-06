/* The Missing North Star: shared helpers. Plain browser JS, no build step. */
(function () {
  "use strict";
  var NS = (window.NS = window.NS || {});

  NS.esc = function (value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  NS.$ = function (sel, root) { return (root || document).querySelector(sel); };
  NS.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  NS.el = function (html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };

  /* Words for camelCase keys, with units where the key carries one. */
  var LABELS = {
    assetSerial: "Asset serial", massKg: "Mass (kg)", supplyVoltageV: "Supply voltage (V)",
    runDurationS: "Run duration (s)", vibrationProfile: "Vibration profile", netContentsKg: "Net contents (kg)",
    cameraRailPositionCm: "Camera rail position (cm)", readingToleranceCm: "Reading tolerance (cm)",
    strengthNewtonPerKilogram: "Gravitational field strength (N/kg)", increaseNewtons: "Increase (N)",
    distanceMetres: "Distance (m)", distanceM: "Distance (m)", elapsedSeconds: "Elapsed time (s)", elapsedS: "Elapsed time (s)",
    intervalPeakN: "Peak over interval (N)", maximumLatchMomentNm: "Maximum latch moment (N·m)",
    perpendicularDistanceFromPivotM: "Perpendicular distance from pivot (m)", measuredLinearRangeCm: "Measured linear range (cm)",
    breathingRate: "Breathing rate", heartRate: "Heart rate", breathingUnit: "Breathing unit", heartRateUnit: "Heart rate unit",
    recordedCurrentA: "Recorded current (A)", beaconCurrentA: "Beacon branch current (A)", indicatorCurrentA: "Indicator branch current (A)",
    massNumber: "Mass number", atomicNumber: "Atomic number", sampleId: "Sample", sampleLayer: "Sample layer",
    signedBy: "Signed by", receivedBy: "Received by", dispatchResponse: "Dispatch response", dispatchNote: "Dispatch note",
    equipmentTag: "Equipment tag", locationLabel: "Location", receivingLocker: "Receiving locker", assetMark: "Asset mark",
    recordingClock: "Clock", timeReference: "Time reference", distancePrecision: "Distance precision",
    technicianNote: "Technician note", programmeNote: "Programme note", witnessNote: "Witness note", marginNote: "Margin note",
    scaleNote: "Scale note", attachedSample: "Attached sample", benchReference: "Bench reference",
    verticalForce: "Vertical force", textDescription: "Description", visualDescription: "What you can see",
    imageDescription: "What the image shows", accessibleDescription: "Description", pupilTask: "Task",
    inspectionQuestion: "Question", actionLabel: "Action", cradleSwitch: "Cradle switch", indicatorLit: "Indicator lit",
    beaconTestLampLit: "Beacon test lamp lit", fat: "Fat", carbohydrate: "Carbohydrate", fibre: "Fibre", basis: "Basis",
    lot: "Lot", product: "Product", locker: "Locker", time: "Time", timestamp: "Time", source: "Source", clock: "Clock",
    caption: "Caption", note: "Note", entry: "Entry", event: "Event", sensor: "Sensor", reader: "Reader", credential: "Credential",
    operator: "Operator", individual: "Individual", team: "Team", status: "Status", confirmation: "Confirmation",
    serial: "Serial", author: "Author", finding: "Finding", recommendation: "Recommendation", attachment: "Attachment",
    lookup: "Lookup", inspection: "How to inspect", front: "Front", trolley: "Trolley", destination: "Destination",
    delivery: "Delivery", show: "Show", cue: "Cue", lamp: "Lamp", filter: "Filter", prop: "Prop", action: "Action",
    location: "Location", label: "Label", state: "State", plate: "Plate", "switch": "Switch", day: "Day", gift: "Gift",
    illustration: "Illustration", origin: "Origin", description: "Description", statement: "Statement", pivot: "Pivot",
    measurement: "Measurement", direction: "Direction", scope: "Scope", instruction: "Task", charge: "Charge", protons: "Protons",
    observation: "Observation", heading: "Heading", speaker: "Speaker", startTime: "Start time", scale: "Scale"
  };

  NS.label = function (key) {
    if (LABELS[key]) return LABELS[key];
    var words = String(key).replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ").toLowerCase();
    return words.charAt(0).toUpperCase() + words.slice(1);
  };

  NS.fmtValue = function (v) {
    if (v === true) return "Yes";
    if (v === false) return "No";
    if (v === null || v === undefined) return "";
    if (Array.isArray(v)) return v.map(NS.fmtValue).join(" to ");
    return String(v);
  };

  NS.kindLabel = function (kind) {
    return NS.label(kind || "exhibit").replace(/^Interactive specimen$/, "Interactive test");
  };

  NS.clock = function (date) {
    var d = date ? new Date(date) : new Date();
    return d.toTimeString().slice(0, 5);
  };

  NS.mmss = function (ms) {
    var neg = ms < 0;
    var s = Math.round(Math.abs(ms) / 1000);
    var out = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    return neg ? "+" + out : out;
  };

  NS.wordCount = function (text) {
    return (String(text || "").trim().match(/\S+/g) || []).length;
  };

  NS.addSeconds = function (hms, seconds) {
    var p = String(hms).split(":").map(Number);
    var t = p[0] * 3600 + p[1] * 60 + (p[2] || 0) + Math.floor(seconds);
    return [Math.floor(t / 3600) % 24, Math.floor(t / 60) % 60, t % 60].map(function (n) { return String(n).padStart(2, "0"); }).join(":");
  };

  NS.memberLetter = function (i, s) { return (s && s.v2 && s.crewSize === 4 ? "ABCE" : "ABCDEFGH").charAt(i); };

  /* Salted FNV-1a, matching nhash() in tools/build_data.py. Answer keys ship only as these hashes. */
  NS.hash = function (text) {
    var s = "north-star|" + text, x = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 0x01000193) >>> 0;
    return ("0000000" + x.toString(16)).slice(-8);
  };

  /* Canonical form of a typed key value: number, list of integers or hh:mm:ss time. */
  NS.canonValue = function (kind, text) {
    var t = String(text || "").trim();
    if (!t) return "";
    if (kind === "list") return (t.match(/\d+/g) || []).join(",");
    if (kind === "time") {
      var p = t.match(/\d{1,2}/g);
      if (!p || p.length < 2) return "";
      return p.slice(0, 3).map(function (n) { return ("0" + n).slice(-2); }).concat(p.length < 3 ? ["00"] : []).join(":");
    }
    var m = t.replace(/,/g, ".").match(/-?\d+(?:\.\d+)?/);
    if (!m) return "";
    return String(Math.round(Number(m[0]) * 1000) / 1000);
  };

  /* Sealed exhibit content (final interview) is decoded only after the verdict is accepted. */
  NS.unseal = function (b64) {
    var key = "christmas-eve", raw = atob(b64), bytes = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    return JSON.parse(new TextDecoder("utf-8").decode(bytes));
  };

  /* Soft privacy check: warn (never block) when free text looks as if it holds a name. */
  var CASE_WORDS = ("Mara Kit Noor Rudolph Day Five Q2 Q3 North Star Pole Carol Hall Gallery Beacon Service Passage Engineering East " +
    "Quarantine Dispatch Christmas Eve Member Crew The This That These Those Then When What Which Why How Where Who It Its A An " +
    "If In On At And But So Because Path Locker Lot Trolley Reindeer Year Station Gold Rings Witness Camera Hatch Front Rear Seal " +
    "Kitchen Sleigh Mince Pies Menu Register Alert Engineer Attendant Indicator Ammeter Cradle Rehearsal Cracker NS TR Hold Launch").split(" ");
  NS.looksLikeName = function (text) {
    var t = String(text || "");
    if (/\bmy name\b/i.test(t) || /\b(?:I am|I'm|called)\s+[A-Z][a-z]+/.test(t)) return true;
    var re = /\b([A-Z][a-z]+)\s+([A-Z][a-z]+)\b/g, m;
    while ((m = re.exec(t))) {
      if (CASE_WORDS.indexOf(m[1]) < 0 && CASE_WORDS.indexOf(m[2]) < 0) return true;
    }
    return false;
  };

  /* Reduce-motion is stored per device as well as per crew, defaulting to the system setting. */
  NS.deviceReduceMotion = function (value) {
    try {
      if (value !== undefined) { localStorage.setItem("ns-claude-device:reduce-motion", value ? "1" : "0"); return value; }
      var v = localStorage.getItem("ns-claude-device:reduce-motion");
      if (v !== null) return v === "1";
    } catch (e) { /* storage unavailable */ }
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  var fixtureStore = window.NS_DATA && window.NS_DATA.gameplayFixture;
  var storePrefix = fixtureStore ? "ns-claude-fixture:" : "ns-claude-game:";
  NS.store = {
    key: function (crew, year) { return storePrefix + "v1:" + crew + ":Y" + year; },
    load: function (crew, year) {
      try { var raw = localStorage.getItem(NS.store.key(crew, year)); return raw ? JSON.parse(raw) : null; }
      catch (e) { return null; }
    },
    save: function (state) {
      try {
        localStorage.setItem(NS.store.key(state.crew, state.year), JSON.stringify(state));
        localStorage.setItem(storePrefix + "last", JSON.stringify({ crew: state.crew, year: state.year }));
        return true;
      } catch (e) { return false; }
    },
    remove: function (crew, year) {
      try { localStorage.removeItem(NS.store.key(crew, year)); } catch (e) { /* storage unavailable */ }
    },
    clearAll: function () {
      try {
        Object.keys(localStorage).filter(function (k) { return k.indexOf(storePrefix) === 0; })
          .forEach(function (k) { localStorage.removeItem(k); });
      } catch (e) { /* storage unavailable */ }
    },
    last: function () {
      try { return JSON.parse(localStorage.getItem(storePrefix + "last") || "null"); } catch (e) { return null; }
    }
  };
})();
