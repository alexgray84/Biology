/* Local Three.js trail and accessible controls. Diagrams illustrate the model;
   numerical decisions use the supplied graph readings. */
(() => {
  'use strict';

  const selector = '[data-trail-workbench]';
  const mounted = new Map();
  const route = {lamps: [blankLamp(), blankLamp()], tested: false};
  const circuit = {fault: 'none', slide: null, topology: null};
  let nextId = 0, pending = false;
  const names = ['Lamp A', 'Lamp B'];
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);

  function blankLamp() {
    return {position: null, profile: null};
  }

  function readBrief() {
    const brief = window.TrailBrief;
    if (!brief || !Array.isArray(brief.checkpoints) || !Array.isArray(brief.profiles)) return null;
    return brief;
  }

  function profileFor(brief, id) {
    return brief.profiles.find(profile => profile.id === id);
  }

  function billFor(brief, lamps) {
    if (!lamps.every(lamp => lamp.profile)) return null;
    return brief.fixedCost + lamps.reduce((sum, lamp) => sum + profileFor(brief, lamp.profile).cost, 0);
  }

  function routeReady() {
    return route.lamps.every(lamp => lamp.position !== null && lamp.profile);
  }

  function readingsFor(brief) {
    return brief.checkpoints.map(point => {
      const readings = route.lamps.map(lamp => profileFor(brief, lamp.profile).values[Math.abs(lamp.position - point.position)]);
      const higher = Math.max(...readings);
      return {id: point.id, name: point.name, position: point.position, readings, higher, passes: higher >= brief.threshold};
    });
  }

  function branchState() {
    const topology = circuit.topology ?? 'parallel';
    const wired = circuit.slide !== 'build-display' || circuit.topology !== null;
    const sharedOff = !wired || circuit.fault === 'common' || (topology === 'series' && circuit.fault !== 'none');
    return {
      topology, selectedTopology: circuit.topology,
      leftOn: !sharedOff && circuit.fault !== 'left',
      rightOn: !sharedOff && circuit.fault !== 'right',
    };
  }

  function roundSnapshot() {
    const brief = readBrief();
    if (!brief) return null;
    const cost = billFor(brief, route.lamps);
    const results = route.tested && routeReady() ? readingsFor(brief) : null;
    return {
      lamps: route.lamps.map(lamp => ({...lamp})),
      tested: route.tested, ready: routeReady(), cost, budget: brief.budget, threshold: brief.threshold, results,
      passes: results ? cost <= brief.budget && results.every(point => point.passes) : null,
    };
  }

  function stateFor(mode) {
    const view = [...mounted.values()].find(item => item.mode === mode);
    const renderer = view?.stage.dataset.renderer ?? 'dom';
    if (mode === 'circuit') return {mode, fault: circuit.fault, ...branchState(), renderer};
    const design = roundSnapshot();
    return design ? {mode: 'route', ...design, renderer} : null;
  }

  function optionsFor(brief, kind) {
    if (kind === 'position') {
      return Array.from({length:11}, (_, metre) => `<option value="${metre}">${metre} m</option>`).join('');
    }
    return brief.profiles.map(profile =>
      `<option value="${escape(profile.id)}">${escape(profile.label.replace(/\s+lamp$/i, ''))} · ${profile.cost}</option>`
    ).join('');
  }

  function routeControls(brief, id) {
    return `
      <div class="trail-side">
        ${names.map((name, index) => `<fieldset class="trail-lamp-field trail-lamp-field-${index + 1}">
          <legend>${name}</legend>
          <div class="trail-selects">
            <label for="${id}-pos-${index}">Position
              <select id="${id}-pos-${index}" data-trail-position="${index}">
                <option value="">Choose position</option>${optionsFor(brief, 'position')}
              </select>
            </label>
            <label for="${id}-type-${index}">Type · credits
              <select id="${id}-type-${index}" data-trail-profile="${index}">
                <option value="">Choose type</option>${optionsFor(brief, 'profile')}
              </select>
            </label>
          </div>
        </fieldset>`).join('')}
        <p class="trail-budget"><span>Budget</span><output data-trail-cost aria-live="polite"></output></p>
        <button type="button" class="trail-main-control" data-trail-action="test">Test the design</button>
        <div class="trail-reading-panel" data-trail-output aria-live="polite" hidden></div>
      </div>`;
  }

  function circuitControls(node) {
    const target = node.dataset.faultTarget;
    const tests = [
      ['left', 'Open A’s branch'],
      ['right', 'Open B’s branch'],
      ...(node.hasAttribute('data-common-control') ? [['common', 'Open the shared switch']] : []),
    ];
    const options = tests.filter(([action]) => !target || action === target);
    options.push(['none', 'Close all paths']);
    const building = node.dataset.slide === 'build-display' || node.hasAttribute('data-circuit-builder');
    const choices = building ? `<div class="trail-faults" role="group" aria-label="Choose how to connect the lamps">
      <button type="button" data-trail-topology="series" aria-pressed="false">One loop</button>
      <button type="button" data-trail-topology="parallel" aria-pressed="false">Two branches</button>
    </div>` : `<div class="trail-faults" role="group" aria-label="Circuit path">
        ${options.map(([value, label]) => `<button type="button" data-trail-fault="${value}" aria-pressed="false">${label}</button>`).join('')}
      </div>`;
    return `<div class="trail-side trail-circuit-side">
      ${choices}
      <div class="trail-wire-panel" data-trail-wire></div>
      <div class="trail-circuit-results" data-trail-output aria-live="polite">
        <div><span>Lamp A</span><strong data-trail-left></strong></div>
        <div><span>Lamp B</span><strong data-trail-right></strong></div>
      </div>
    </div>`;
  }

  function drawCircuit(panel, branch, building) {
    if (building && !branch.selectedTopology) {
      panel.innerHTML = '<p class="trail-wire-hint">Choose how to connect your lamps.</p>';
      return;
    }
    const {topology} = branch;
    const {fault} = circuit;
    const switchOpen = fault === 'common';
    const horizontal = (from, to, y, gap = null) => gap === null
      ? `M${from} ${y}H${to}` : `M${from} ${y}H${gap - 7}M${gap + 7} ${y}H${to}`;
    const lamp = (x,y,label) => `<circle cx="${x}" cy="${y}" r="10"/>
      <path d="M${x-6} ${y-6}l12 12M${x+6} ${y-6}l-12 12"/>
      <text x="${x}" y="${y+21}">${label}</text>`;
    const breakMark = (x,y) => `<path class="trail-wire-break" d="M${x-6} ${y-3}v6M${x+6} ${y-3}v6"/>`;
    const frame = '<path d="M32 80V22H76m0-10v20m7-15v10m0-5h119M230 22h51v58"/>';
    const feed = switchOpen ? '<path class="trail-wire-break" d="M202 22l25-11"/>' : '<path d="M202 22h28"/>';
    const source = '<text x="80" y="10">Battery</text><text x="217" y="10">Shared switch</text>';
    const branchLines = topology === 'parallel' ?
      `<path d="M32 47h114${horizontal(166,281,47,fault === 'left' ? 220 : null)}
      M32 80h114${horizontal(166,281,80,fault === 'right' ? 220 : null)}"/>
      ${lamp(156,47,'Lamp A')}${lamp(156,80,'Lamp B')}
      ${fault === 'left' ? breakMark(220,47) : fault === 'right' ? breakMark(220,80) : ''}`
      : `<path d="${horizontal(32,96,80,fault === 'left' ? 62 : null)}
      ${horizontal(116,195,80,fault === 'right' ? 156 : null)}M215 80H281"/>
      ${lamp(106,80,'Lamp A')}${lamp(205,80,'Lamp B')}
      ${fault === 'left' ? breakMark(62,80) : fault === 'right' ? breakMark(156,80) : ''}`;
    const label = topology === 'series' ? 'One loop' : 'Two branches';
    panel.innerHTML = `<p class="trail-layout-label">${label}</p><svg class="trail-circuit-drawing" viewBox="0 0 312 109"
      role="img" aria-label="${label}. Battery and shared switch feed the two lamps.">
      <g>${frame}${feed}${source}${branchLines}</g></svg>`;
  }

  function trailMarkup(brief, mode) {
    const icons = ['⌂', '❧', '✦'];
    return `<div class="trail-scene-column">
      <div class="trail-stage" data-trail-stage data-renderer="dom" aria-hidden="true">
        <div class="trail-fallback">
          <div class="trail-fallback-snow"></div>
          <div class="trail-fallback-rail"></div>
          ${brief.checkpoints.map((point, index) => `<span class="trail-fallback-marker trail-fallback-marker-${index}"
            style="--trail-position:${point.position * 10}%">${icons[index] ?? '✦'}</span>`).join('')}
          <span class="trail-fallback-lamp trail-fallback-lamp-1" data-trail-lamp="0" hidden></span>
          <span class="trail-fallback-lamp trail-fallback-lamp-2" data-trail-lamp="1" hidden></span>
        </div>
      </div>
      <ul class="trail-landmarks" aria-label="Trail checkpoints">
        ${brief.checkpoints.map(point => `<li><b>${escape(point.id)}</b><span>${escape(point.name)}</span><strong>${point.position} m</strong></li>`).join('')}
      </ul>
      ${mode === 'route' ? '<p class="trail-caption">Beams are illustrative. Use the readings to check the design.</p>' : ''}
    </div>`;
  }

  function showReadings(output, design) {
    output.hidden = !design.results;
    if (!design.results) {
      output.replaceChildren();
      return;
    }
    output.innerHTML = `<table class="trail-readings">
      <caption>Compare with ${design.threshold} lux from one lamp</caption>
      <thead><tr><th scope="col">Point</th><th scope="col">Lamp A</th><th scope="col">Lamp B</th><th scope="col">Higher</th></tr></thead>
      <tbody>${design.results.map(point => `<tr><th scope="row">${escape(point.id)}</th>
        <td>${point.readings[0]} lux</td><td>${point.readings[1]} lux</td>
        <td data-passes="${point.passes}">${point.higher} lux<span class="trail-reading-verdict">${point.passes ? ' Pass' : ' Low'}</span></td></tr>`).join('')}</tbody>
    </table>`;
  }

  function updateView(view) {
    const {node, mode, stage, scene} = view;
    const brief = readBrief();
    if (mode === 'route') {
      const design = roundSnapshot();
      if (!design) return;
      route.lamps.forEach((lamp, index) => {
        node.querySelector(`[data-trail-position="${index}"]`).value = lamp.position ?? '';
        node.querySelector(`[data-trail-profile="${index}"]`).value = lamp.profile ?? '';
      });
      const budget = node.querySelector('[data-trail-cost]');
      budget.textContent = design.cost === null ? `${brief.budget} credits available` :
        `${design.cost} of ${brief.budget} credits${design.cost > brief.budget ? ' · Over budget' : ''}`;
      budget.dataset.over = String(design.cost > brief.budget);
      node.querySelector('[data-trail-action="test"]').disabled = !design.ready;
      showReadings(node.querySelector('[data-trail-output]'), design);
    } else {
      const branch = branchState();
      const building = node.dataset.slide === 'build-display' || node.hasAttribute('data-circuit-builder');
      for (const option of node.querySelectorAll('[data-trail-topology]')) {
        option.setAttribute('aria-pressed', String(option.dataset.trailTopology === circuit.topology));
      }
      drawCircuit(node.querySelector('[data-trail-wire]'), branch, building);
      for (const control of node.querySelectorAll('[data-trail-fault]')) {
        control.setAttribute('aria-pressed', String(control.dataset.trailFault === circuit.fault));
        control.disabled = node.dataset.slide === 'fault-test-b' &&
          control.dataset.trailFault === 'right' && circuit.fault === 'left';
      }
      for (const [side, on] of [['left', branch.leftOn], ['right', branch.rightOn]]) {
        const caption = node.querySelector(`[data-trail-${side}]`);
        caption.textContent = building && !branch.selectedTopology ? 'Unwired' : (on ? 'On' : 'Off');
        caption.dataset.on = String(on);
      }
    }
    const branch = branchState();
    const fixtures = mode === 'route' ? route.lamps.map(lamp => ({...lamp, on: Boolean(lamp.profile)})) : [
      {position: 1.5, profile: 'standard', on: branch.leftOn},
      {position: 8.5, profile: 'standard', on: branch.rightOn},
    ];
    fixtures.forEach((lamp, index) => {
      const fallback = stage.querySelector(`[data-trail-lamp="${index}"]`);
      fallback.hidden = lamp.position === null;
      fallback.style.setProperty('--trail-position', `${(lamp.position ?? 0) * 10}%`);
      fallback.dataset.on = String(lamp.on);
      fallback.dataset.profile = lamp.profile ?? 'standard';
    });
    scene?.update(fixtures);
  }

  function updateMode(mode) {
    for (const view of mounted.values()) if (view.mode === mode) updateView(view);
  }

  function mount(node, brief) {
    const mode = node.dataset.mode;
    if (!['route', 'circuit'].includes(mode)) return;
    if (mode === 'circuit' && circuit.slide !== (node.dataset.slide ?? 'circuit')) {
      const nextSlide = node.dataset.slide ?? 'circuit';
      if (circuit.slide !== 'fault-test' || nextSlide !== 'fault-test-b') circuit.fault = 'none';
      circuit.slide = nextSlide;
    }
    const id = 'trail-' + ++nextId;
    node.classList.add('trail-workbench');
    node.innerHTML = trailMarkup(brief, mode) + (mode === 'route' ? routeControls(brief, id) : circuitControls(node));
    const stage = node.querySelector('[data-trail-stage]');
    const scene = createScene(stage, brief);
    const events = new AbortController();
    const view = {node, mode, stage, scene, events};
    mounted.set(node, view);
    node.dataset.trailMounted = 'true';
    node.addEventListener('change', event => {
      if (mode !== 'route') return;
      const control = event.target;
      if (control.matches('[data-trail-position]')) {
        route.lamps[Number(control.dataset.trailPosition)].position = control.value === '' ? null : Number(control.value);
      } else if (control.matches('[data-trail-profile]')) {
        route.lamps[Number(control.dataset.trailProfile)].profile = control.value || null;
      } else {
        return;
      }
      route.tested = false;
      updateMode('route');
    }, {signal: events.signal});
    node.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (mode === 'route' && button.dataset.trailAction === 'test' && routeReady()) {
        route.tested = true;
        updateMode('route');
      }
      if (mode === 'circuit' && ['series','parallel'].includes(button.dataset.trailTopology)) {
        circuit.topology = button.dataset.trailTopology;
        circuit.fault = 'none';
        updateMode('circuit');
      }
      if (mode === 'circuit' && ['none','left','right','common'].includes(button.dataset.trailFault)) {
        circuit.fault = button.dataset.trailFault;
        updateMode('circuit');
      }
    }, {signal: events.signal});
    updateView(view);
  }

  function reconcile() {
    pending = false;
    for (const [node, view] of mounted) {
      if (!node.isConnected) {
        view.events.abort();
        view.scene?.dispose();
        mounted.delete(node);
      }
    }
    const brief = readBrief();
    if (!brief) return;
    for (const node of document.querySelectorAll(selector)) {
      if (!mounted.has(node)) mount(node, brief);
    }
  }

  function queue() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(reconcile);
  }

  function createScene(stage, brief) {
    const T = window.THREE;
    if (!T) return null;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({antialias: true, alpha: false});
    } catch {
      return null;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setClearColor(0x15223c);
    renderer.domElement.className = 'trail-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    stage.append(renderer.domElement);
    stage.dataset.renderer = 'three';
    const world = new T.Scene();
    const camera = new T.OrthographicCamera(-7, 7, 3, -3, .1, 70);
    camera.position.set(1.8, 7.7, 15);
    camera.lookAt(0, .35, 0);

    const mat = (color, options = {}) => new T.MeshStandardMaterial({color, roughness: .8, ...options});
    const palette = {
      snow: mat(0xdeedff), edge: mat(0x30466e), rail: mat(0x233957), cyan: mat(0x3b6687),
      post: mat(0x324259, {metalness: .25}), brass: mat(0xc99a48, {metalness: .3}),
      pine: mat(0x158073), pineDeep: mat(0x0e544f), pineLight: mat(0x239688),
      wood: mat(0x713d37), cedar: mat(0x915b48), red: mat(0xc63b47),
      gold: mat(0xf4b75a, {emissive: 0x6e3817, emissiveIntensity: .4}),
      light: mat(0xffd69d, {emissive: 0xffac52, emissiveIntensity: .8}),
      ornamentBlue: mat(0x7ed6ee, {metalness: .12}),
    };
    const mesh = (group, geometry, material, x, y, z) => {
      const part = new T.Mesh(geometry, material);
      part.position.set(x, y, z);
      group.add(part);
      return part;
    };
    const box = (group, w, h, d, material, x, y, z) => mesh(group, new T.BoxGeometry(w, h, d), material, x, y, z);
    const sphere = (group, r, material, x, y, z) => mesh(group, new T.SphereGeometry(r, 10, 8), material, x, y, z);
    const cylinder = (group, r1, r2, h, material, x, y, z, count = 12) =>
      mesh(group, new T.CylinderGeometry(r1, r2, h, count), material, x, y, z);
    const cone = (group, radius, height, material, x, y, z, count = 12) =>
      mesh(group, new T.ConeGeometry(radius, height, count), material, x, y, z);
    const groupAt = (x, y, z) => {
      const group = new T.Group();
      group.position.set(x, y, z);
      world.add(group);
      return group;
    };

    world.add(new T.HemisphereLight(0xe2f1ff, 0x465472, 2.2));
    const moon = new T.DirectionalLight(0xa4c9ff, 1.7);
    moon.position.set(-4, 7, 3);
    world.add(moon);
    const lantern = new T.DirectionalLight(0xffc585, 1.05);
    lantern.position.set(6, 4, 5);
    world.add(lantern);

    box(world, 12.3, .30, 4.8, palette.edge, 0, -.21, 0);
    box(world, 12.05, .15, 4.56, palette.snow, 0, -.025, 0);
    box(world, 11.3, .084, 1.16, palette.rail, 0, .052, .74);
    for (const side of [-1, 1]) box(world, 11.27, .043, .048, palette.brass, 0, .105, .74 + side * .56);
    for (let metre = 0; metre <= 10; metre++) {
      box(world, .027, .022, metre % 2 ? .32 : .48, palette.cyan, metre - 5, .106, .80);
    }

    function fir(group, height, x, z, dressed = false) {
      cylinder(group, height * .055, height * .07, height * .28, palette.wood, x, height * .14, z);
      for (let i = 0; i < 3; i++) {
        const radius = height * (.36 - .067 * i);
        const mid = height * (.34 + .23 * i);
        cone(group, radius, height * .53, [palette.pineDeep, palette.pine, palette.pineLight][i], x, mid, z, 10);
        if (dressed) for (let j = 0; j < 7; j++) {
          const angle = (j / 7 + .065 * i) * Math.PI * 2;
          sphere(group, height * .035, [palette.red, palette.gold, palette.ornamentBlue][(j + i) % 3],
            x + Math.cos(angle) * radius * .84, mid - height * .16, z + Math.sin(angle) * radius * .84);
        }
      }
      if (dressed) {
        const star = new T.Shape();
        for (let i = 0; i < 10; i++) {
          const angle = Math.PI / 2 + i * Math.PI / 5;
          const length = i % 2 ? .10 : .23;
          const xx = Math.cos(angle) * length, yy = Math.sin(angle) * length;
          if (i === 0) star.moveTo(xx, yy); else star.lineTo(xx, yy);
        }
        star.closePath();
        mesh(group, new T.ShapeGeometry(star), new T.MeshBasicMaterial({color:0xffcf72, side:T.DoubleSide}),
          x, height * 1.10, z + .04);
      }
    }

    function workshop(x) {
      const g = groupAt(x, .05, -.85);
      box(g, 1.75, 1.25, 1.06, palette.cedar, 0, .62, 0);
      const roof = mesh(g, new T.CylinderGeometry(0, 1.32, .65, 3), palette.red, 0, 1.53, 0);
      roof.scale.set(1, 1, .62);
      const snowRoof = mesh(g, new T.CylinderGeometry(0, 1.14, .51, 3), palette.snow, 0, 1.68, 0);
      snowRoof.scale.set(1, 1, .63);
      box(g, .39, .79, .055, palette.wood, 0, .40, .562);
      for (const side of [-1, 1]) {
        box(g, .33, .42, .055, palette.light, .55 * side, .76, .568);
        box(g, .036, .42, .06, palette.wood, .55 * side, .76, .601);
        box(g, .33, .035, .06, palette.wood, .55 * side, .76, .604);
      }
      box(g, .23, .49, .27, palette.wood, .52, 1.74, -.15);
      box(g, .32, .09, .34, palette.snow, .52, 2.01, -.15);
      box(g, .63, .13, .29, palette.snow, 0, .065, .65);
    }

    function arch(x) {
      const g = groupAt(x, .05, -.66);
      const points = [
        new T.Vector3(-.80,.14,0), new T.Vector3(-.78,1.10,0), new T.Vector3(-.47,1.64,0),
        new T.Vector3(0,1.89,0), new T.Vector3(.47,1.64,0), new T.Vector3(.78,1.10,0), new T.Vector3(.80,.14,0),
      ];
      const curve = new T.CatmullRomCurve3(points);
      mesh(g, new T.TubeGeometry(curve, 32, .115, 8, false), palette.pineDeep, 0, 0, 0);
      for (let j = 0; j < 19; j++) {
        const point = curve.getPoint(j / 18);
        const side = j % 2 ? 1 : -1;
        const leaf = sphere(g, .156, j % 3 ? palette.pine : palette.pineLight, point.x, point.y, .025 * side);
        leaf.scale.set(.9, 1.15, .72);
        if (j % 3 === 0) {
          sphere(g, .071, palette.red, point.x, point.y + .02, .135);
          sphere(g, .044, palette.gold, point.x + .074, point.y + .015, .135);
        }
      }
      for (const side of [-1, 1]) box(g, .34, .15, .42, palette.snow, side * .8, .025, 0);
    }

    const landmarks = [workshop, arch, x => fir(groupAt(x, .06, -1.02), 2.18, 0, 0, true)];
    brief.checkpoints.forEach((point, index) => {
      landmarks[index]?.(point.position - 5);
      cylinder(world, .195, .195, .065, palette.gold, point.position - 5, .12, 1.47, 16);
    });
    for (const [x, z, height] of [[-5.5,-1.35,1.2],[-2.52,-1.72,.83],[-1.43,-1.7,1.2],
      [1.45,-1.78,1.10],[2.7,-1.72,.76],[5.53,-1.41,1.02]]) fir(world, height, x, z);
    for (const [x,z,color] of [[3.25,-.84,'red'],[4.75,-.86,'gold'],[-3.14,-.49,'ornamentBlue']]) {
      box(world, .31, .32, .29, palette[color], x, .21, z);
      box(world, .06, .328, .30, palette.snow, x, .21, z);
    }

    let seed = 517;
    const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const snowPoints = [];
    for (let i = 0; i < 104; i++) snowPoints.push((random() - .5) * 13, random() * 3.2 + .12, (random() - .5) * 5.8);
    const snowGeometry = new T.BufferGeometry();
    snowGeometry.setAttribute('position', new T.Float32BufferAttribute(snowPoints, 3));
    world.add(new T.Points(snowGeometry, new T.PointsMaterial({color: 0xf7fbff, size: .034, opacity: .72, transparent:true})));

    function makeFixture(index) {
      const group = groupAt(0, .10, index ? 1.41 : 1.10);
      const tint = index ? 0xffbd69 : 0xffe3a9;
      const bulbOn = new T.MeshBasicMaterial({color: tint});
      const bulbOff = palette.post;
      cylinder(group, .085, .15, .12, palette.post, 0, .06, 0);
      cylinder(group, .047, .059, 1.26, palette.post, 0, .69, 0);
      cylinder(group, .22, .15, .15, palette.post, 0, 1.34, 0);
      const face = sphere(group, .12, bulbOff, 0, 1.24, 0);
      face.scale.y = .47;
      const glow = new T.MeshBasicMaterial({color: tint, transparent: true, opacity:.17, side:T.DoubleSide, depthWrite:false});
      const beam = mesh(group, new T.ConeGeometry(1, 1.22, 20, 1, true), glow, 0, .61, 0);
      const pool = mesh(group, new T.CircleGeometry(1, 28),
        new T.MeshBasicMaterial({color:tint, transparent:true, opacity:.23, depthWrite:false}), 0, .023, 0);
      pool.rotation.x = -Math.PI / 2;
      return {group, face, beam, pool, bulbOn, bulbOff};
    }
    const fixtures = [makeFixture(0), makeFixture(1)];

    function render() {
      const {width, height} = stage.getBoundingClientRect();
      if (!width || !height) return;
      const aspect = width / height;
      const halfHeight = Math.max(3.1, 6.65 / aspect);
      camera.left = -halfHeight * aspect;
      camera.right = halfHeight * aspect;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderer.render(world, camera);
    }

    let resize;
    if (window.ResizeObserver) {
      resize = new ResizeObserver(render);
      resize.observe(stage);
    } else {
      window.addEventListener('resize', render);
    }
    const lost = event => {
      event.preventDefault();
      stage.dataset.renderer = 'dom';
      renderer.domElement.hidden = true;
    };
    renderer.domElement.addEventListener('webglcontextlost', lost);
    return {
      update(selected) {
        selected.forEach((lamp, index) => {
          const fixture = fixtures[index];
          fixture.group.visible = lamp.position !== null;
          fixture.group.position.x = (lamp.position ?? 0) - 5;
          const spread = lamp.profile === 'wide' ? .96 : .59;
          fixture.beam.scale.set(spread, 1, spread * .76);
          fixture.pool.scale.set(spread, spread * .76, 1);
          fixture.beam.visible = fixture.pool.visible = lamp.on;
          fixture.face.material = lamp.on ? fixture.bulbOn : fixture.bulbOff;
        });
        render();
      },
      dispose() {
        resize?.disconnect();
        window.removeEventListener('resize', render);
        renderer.domElement.removeEventListener('webglcontextlost', lost);
        const materials = new Set([...Object.values(palette), ...fixtures.map(fixture => fixture.bulbOn)]);
        world.traverse(part => {
          part.geometry?.dispose();
          if (part.material) materials.add(part.material);
        });
        for (const material of materials) material.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      },
    };
  }

  window.TrailWorkbench = Object.freeze({getState: mode => stateFor(mode ?? 'route')});
  const observer = new MutationObserver(queue);
  observer.observe(document.body, {childList: true, subtree: true});
  window.addEventListener('load', queue, {once: true});
  queue();
})();
