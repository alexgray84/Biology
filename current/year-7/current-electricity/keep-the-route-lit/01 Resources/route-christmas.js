/* Original Three.js decoration for the local Year 7 projector. */
(() => {
  'use strict';

  const T = window.THREE;
  const screen = document.getElementById('screen');
  const stage = screen?.closest('.lesson-stage');
  const navigation = document.querySelector('.lesson-nav');
  const phaseLabel = navigation?.querySelector('.phase-context');
  const nextLabel = navigation?.querySelector('.next-context');
  const workspace = document.getElementById('lesson-main');
  if (!T || !stage || !navigation || !phaseLabel || !nextLabel || !workspace) return;

  const sphere = new T.SphereGeometry(1, 22, 16);
  const cube = new T.BoxGeometry(1, 1, 1);
  const cylinder = new T.CylinderGeometry(1, 1, 1, 24);
  const colours = {
    pine: 0x194f42, forest: 0x26725a, tip: 0x31836c, holly: 0x27724c,
    vein: 0x80aa65, red: 0xb5233b, berry: 0xd2384a, gold: 0xe0ae45,
    white: 0xfff2d5, snow: 0xe8f3ef, ink: 0x172a3e, dark: 0x192227,
    rose: 0xe7947b, skin: 0xe9a575, deepSkin: 0xbd7653, hair: 0x462b25,
    paper: 0xefd6a7, blue: 0x376c86, silver: 0xc4d8d0, pink: 0xdd6683,
  };
  const materials = Object.fromEntries(Object.entries(colours).map(([key, color]) => [key,
    new T.MeshStandardMaterial({color, roughness: key === 'gold' ? 0.38 : 0.68, metalness: key === 'gold' ? 0.42 : 0.03}),
  ]));
  const silk = new T.MeshStandardMaterial({color: 0xffdb77, roughness: 0.3, metalness: 0.52, vertexColors: false});
  const vector = (x, y, z) => new T.Vector3(x, y, z);

  function add(parent, geometry, material, position, size = [1, 1, 1]) {
    const object = new T.Mesh(geometry, material);
    object.position.set(...position);
    object.scale.set(...size);
    parent.add(object);
    return object;
  }

  function round(parent, material, position, size) {
    return add(parent, sphere, material, position, size);
  }

  function strand(parent, points, material, radius) {
    const path = new T.CatmullRomCurve3(points.map((point) => Array.isArray(point) ? vector(...point) : point));
    add(parent, new T.TubeGeometry(path, Math.max(12, points.length * 3), radius, 7), material, [0, 0, 0]);
    return path;
  }

  function foil(parent, path, count, radius) {
    const diamonds = new T.InstancedMesh(new T.OctahedronGeometry(radius, 0), silk, count);
    const transform = new T.Object3D();
    const shades = [0xe6b956, 0xffe2a0, 0xc58832, 0xffcc62];
    for (let index = 0; index < count; index++) {
      const point = path.getPoint(index / (count - 1));
      transform.position.copy(point).add(vector(0.038 * Math.sin(index * 2.4), 0.042 * Math.cos(index * 1.74), 0.045 * Math.sin(index * 4.25)));
      transform.rotation.set(index * 0.63, index * 0.39, index * 1.23);
      transform.scale.set(0.7 + (index % 5) * 0.12, 1.62, 0.64);
      transform.updateMatrix();
      diamonds.setMatrixAt(index, transform.matrix);
      diamonds.setColorAt(index, new T.Color(shades[index % shades.length]));
    }
    parent.add(diamonds);
  }

  function holly(parent, position, scale, rotation) {
    const sprig = new T.Group();
    sprig.position.set(...position);
    sprig.scale.setScalar(scale);
    sprig.rotation.z = rotation;
    parent.add(sprig);

    const contour = new T.Shape();
    contour.moveTo(0, 0);
    contour.quadraticCurveTo(-0.12, 0.1, -0.23, 0.18);
    contour.quadraticCurveTo(-0.12, 0.24, -0.29, 0.41);
    contour.quadraticCurveTo(-0.13, 0.39, -0.13, 0.66);
    contour.quadraticCurveTo(-0.035, 0.58, 0, 0.82);
    contour.quadraticCurveTo(0.035, 0.58, 0.13, 0.66);
    contour.quadraticCurveTo(0.13, 0.39, 0.29, 0.41);
    contour.quadraticCurveTo(0.12, 0.24, 0.23, 0.18);
    contour.quadraticCurveTo(0.12, 0.1, 0, 0);
    const leaf = new T.ExtrudeGeometry(contour, {depth: 0.018, bevelSize: 0.02, bevelThickness: 0.022, bevelSegments: 2, curveSegments: 6});

    [-1.12, -0.35, 0.54, 1.18].forEach((angle, index) => {
      const blade = new T.Group();
      blade.rotation.set(index % 2 ? -0.22 : 0.18, 0, angle);
      sprig.add(blade);
      add(blade, leaf, index % 2 ? materials.holly : materials.forest, [0, 0, 0]);
      strand(blade, [[0, 0.12, 0.035], [0.012, 0.36, 0.047], [0, 0.67, 0.038]], materials.vein, 0.012);
    });
    [[-0.12, 0.07, 0.06], [0.11, 0.08, 0.075], [0, 0.25, 0.083]].forEach((point, index) => {
      round(sprig, index === 1 ? materials.red : materials.berry, point, [0.13, 0.13, 0.13]);
      round(sprig, materials.pink, [point[0] - 0.033, point[1] + 0.039, point[2] + 0.105], [0.035, 0.025, 0.014]);
    });
  }

  function present(parent, position, size, colour, ribbonColour, rotation = 0) {
    const gift = new T.Group();
    gift.position.set(...position);
    gift.rotation.y = rotation;
    gift.scale.setScalar(size);
    parent.add(gift);
    add(gift, cube, colour, [0, 0.31, 0], [0.72, 0.61, 0.65]);
    add(gift, cube, colour, [0, 0.627, 0], [0.77, 0.1, 0.7]);
    add(gift, cube, ribbonColour, [0, 0.35, 0], [0.14, 0.69, 0.668]);
    add(gift, cube, ribbonColour, [0, 0.35, 0], [0.738, 0.69, 0.13]);
    for (const sign of [-1, 1]) {
      strand(gift, [[0, 0.69, 0], [sign * 0.16, 0.8, 0], [sign * 0.23, 0.755, 0.045], [sign * 0.13, 0.69, 0.06], [0, 0.69, 0]], ribbonColour, 0.043);
    }
    round(gift, ribbonColour, [0, 0.71, 0], [0.09, 0.069, 0.07]);
  }

  function elf(parent, x, z, scale, coat, skin, direction) {
    const figure = new T.Group();
    figure.position.set(x, 0.03, z);
    figure.scale.setScalar(scale);
    figure.rotation.y = direction * 0.18;
    parent.add(figure);
    const sleeve = coat === materials.red ? materials.forest : materials.red;

    for (const sign of [-1, 1]) {
      const legX = sign * 0.145;
      add(figure, cylinder, materials.white, [legX, 0.4, 0], [0.095, 0.43, 0.095]);
      [0.24, 0.38, 0.52].forEach((height) => add(figure, cylinder, sleeve, [legX, height, 0], [0.1, 0.061, 0.1]));
      round(figure, materials.ink, [legX, 0.13, 0.08], [0.135, 0.12, 0.24]);
      round(figure, coat, [legX + sign * 0.03, 0.16, 0.21], [0.093, 0.06, 0.09]);
      round(figure, materials.gold, [legX + sign * 0.035, 0.17, 0.287], [0.038, 0.038, 0.033]);
    }
    round(figure, coat, [0, 0.89, 0], [0.34, 0.35, 0.23]);
    round(figure, materials.ink, [0, 0.78, 0], [0.336, 0.087, 0.232]);
    add(figure, cube, materials.gold, [0, 0.785, 0.227], [0.15, 0.125, 0.047]);
    add(figure, cube, materials.ink, [0, 0.79, 0.255], [0.076, 0.061, 0.015]);
    round(figure, materials.white, [0, 1.153, 0], [0.235, 0.096, 0.195]);
    [0.96, 1.035].forEach((height) => round(figure, materials.gold, [0, height, 0.228], [0.032, 0.032, 0.027]));

    for (const sign of [-1, 1]) {
      const raised = sign === direction;
      const elbow = [sign * 0.39, raised ? 1.0 : 0.84, 0.08];
      const hand = [sign * 0.52, raised ? 1.28 : 0.75, 0.16];
      strand(figure, [[sign * 0.22, 1.055, 0], elbow, hand], sleeve, 0.092);
      round(figure, materials.white, hand, [0.11, 0.105, 0.091]);
      round(figure, materials.red, [hand[0] + sign * 0.027, hand[1] + (raised ? 0.083 : -0.076), hand[2] + 0.017], [0.099, 0.103, 0.088]);
    }

    round(figure, skin, [0, 1.49, 0], [0.3, 0.315, 0.275]);
    round(figure, materials.hair, [0, 1.651, -0.077], [0.293, 0.163, 0.25]);
    const ear = new T.ConeGeometry(0.106, 0.25, 20);
    for (const sign of [-1, 1]) {
      const point = add(figure, ear, skin, [sign * 0.306, 1.514, 0], [1, 1, 0.7]);
      point.rotation.z = -sign * 1.15;
      round(figure, materials.rose, [sign * 0.167, 1.422, 0.233], [0.059, 0.034, 0.021]);
      round(figure, materials.dark, [sign * 0.101, 1.526, 0.26], [0.036, 0.046, 0.022]);
      round(figure, materials.white, [sign * 0.098 - 0.012, 1.542, 0.280], [0.011, 0.014, 0.009]);
    }
    round(figure, skin, [0, 1.464, 0.275], [0.064, 0.061, 0.06]);
    strand(figure, [[-0.068, 1.395, 0.258], [0, 1.364, 0.277], [0.068, 1.395, 0.258]], materials.hair, 0.014);
    round(figure, materials.white, [0, 1.704, 0], [0.326, 0.095, 0.295]);
    const cap = new T.LatheGeometry([[0, 0], [0.30, 0], [0.288, 0.13], [0.214, 0.29], [0.125, 0.43], [0, 0.55]].map(([a, b]) => new T.Vector2(a, b)), 28);
    add(figure, cap, sleeve, [0, 1.73, 0]).rotation.z = direction * 0.27;
    round(figure, materials.white, [-direction * 0.16, 2.271, 0.01], [0.095, 0.095, 0.095]);
    return figure;
  }

  function star(parent, position, scale) {
    const outline = new T.Shape();
    for (let index = 0; index < 10; index++) {
      const angle = Math.PI / 2 + index * Math.PI / 5;
      const radius = index % 2 === 0 ? 0.32 : 0.143;
      outline[index === 0 ? 'moveTo' : 'lineTo'](Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    outline.closePath();
    add(parent, new T.ExtrudeGeometry(outline, {depth: 0.09, bevelThickness: 0.026, bevelSize: 0.024, bevelSegments: 3}),
      materials.gold, position, [scale, scale, scale]);
  }

  function createWorkshop() {
    const scene = new T.Scene();
    const centre = new T.Group();
    scene.add(centre);
    add(centre, cylinder, materials.ink, [0, -0.12, 0], [3.28, 0.27, 1.4]);
    add(centre, cylinder, materials.snow, [0, 0, 0], [3.25, 0.09, 1.39]);
    add(centre, cylinder, materials.hair, [0, 0.38, -0.04], [0.17, 0.7, 0.17]);

    [[0.5, 1.29, 1.4], [1.11, 1.05, 1.31], [1.81, 0.81, 1.23], [2.39, 0.57, 1.08]].forEach(([bottom, width, height], index) => {
      const profile = [[0, 0.03], [0.79, 0.01], [1, 0.08], [0.92, 0.19], [0.71, 0.39], [0.46, 0.64], [0.22, 0.85], [0, 1]];
      const geo = new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x * width, y * height)), 44);
      add(centre, geo, [materials.pine, materials.forest, materials.pine, materials.tip][index], [0, bottom, -0.04]);
    });

    const spiral = Array.from({length: 68}, (_, index) => {
      const fraction = index / 67;
      const angle = fraction * Math.PI * 4.65 + 0.5;
      const radius = 1.35 - fraction * 1.04;
      return [Math.cos(angle) * radius, 0.67 + fraction * 2.31 + 0.065 * Math.sin(angle * 1.5), Math.sin(angle) * radius - 0.04];
    });
    const loop = strand(centre, spiral, materials.gold, 0.025);
    foil(centre, loop, 195, 0.053);
    for (let index = 0; index < 22; index++) {
      const position = loop.getPoint((index + 0.65) / 23);
      position.y -= index % 3 === 0 ? 0.155 : 0.1;
      position.x *= 1.035;
      position.z *= 1.035;
      const colour = [materials.red, materials.silver, materials.blue, materials.pink, materials.gold][index % 5];
      const radius = 0.079 + (index % 3) * 0.014;
      round(centre, colour, [position.x, position.y, position.z], [radius, radius, radius]);
      round(centre, materials.gold, [position.x, position.y + radius, position.z], [0.034, 0.028, 0.032]);
    }
    star(centre, [0, 3.57, -0.02], 1.05);
    elf(centre, -2.04, 0.41, 1.03, materials.forest, materials.skin, 1);
    elf(centre, 2.07, 0.45, 0.93, materials.red, materials.deepSkin, -1);
    present(centre, [-1.29, 0.025, 0.68], 0.56, materials.red, materials.gold, 0.22);
    present(centre, [1.17, 0.025, 0.69], 0.55, materials.blue, materials.white, -0.28);
    present(centre, [0.63, 0.025, 0.86], 0.42, materials.paper, materials.red, 0.11);
    present(centre, [2.66, 0.025, 0.57], 0.42, materials.forest, materials.gold, -0.35);
    holly(centre, [-2.68, 0.19, 1.01], 0.57, -0.24);
    holly(centre, [2.93, 0.2, 0.81], 0.53, 0.21);
    for (let index = 0; index < 12; index++) {
      const x = -2.9 + index * 0.51;
      const z = 0.91 + (index % 3 - 1) * 0.14;
      round(centre, materials.white, [x, 0.045, z], [0.044 + (index % 3) * 0.025, 0.025, 0.049]);
    }
    light(scene);
    return scene;
  }

  function createGarland() {
    const scene = new T.Scene();
    const points = Array.from({length: 25}, (_, index) => {
      const fraction = index / 24;
      return [-4.2 + fraction * 8.4, 0.67 - 0.46 * Math.sin(fraction * Math.PI), 0];
    });
    const line = strand(scene, points, materials.pine, 0.033);
    foil(scene, line, 131, 0.095);
    elf(scene, -4.8, 0.22, 0.53, materials.forest, materials.skin, 1).position.y = -0.53;
    elf(scene, 4.8, 0.22, 0.53, materials.red, materials.deepSkin, -1).position.y = -0.53;
    holly(scene, [-3.9, 0.34, 0.15], 0.83, -0.48);
    holly(scene, [3.9, 0.34, 0.15], 0.83, 0.48);
    for (let index = 1; index < 12; index++) {
      const point = line.getPoint(index / 12);
      const amount = !((index - 2) % 3) ? 0.24 : 0.15;
      const material = [materials.berry, materials.forest, materials.gold][index % 3];
      strand(scene, [[point.x, point.y, 0], [point.x, point.y - amount, 0]], materials.gold, 0.018);
      round(scene, material, [point.x, point.y - amount - 0.15, 0], [0.139, 0.16, 0.134]);
    }
    light(scene);
    return scene;
  }

  function createCorner(side) {
    const scene = new T.Scene();
    const right = side === 'right';
    const direction = right ? 1 : -1;
    add(scene, cylinder, materials.ink, [0, -0.08, 0], [1.04, 0.13, 0.58]);
    add(scene, cylinder, materials.snow, [0, 0, 0], [1.025, 0.06, 0.56]);
    elf(scene, direction * 0.19, 0.065, 0.94,
      right ? materials.red : materials.forest, right ? materials.deepSkin : materials.skin, -direction);
    present(scene, [-direction * 0.64, 0.02, 0.15], 0.43,
      right ? materials.forest : materials.red, materials.gold, direction * 0.25);
    holly(scene, [direction * 0.65, 0.11, 0.41], 0.47, direction * 0.5);
    const tinsel = strand(scene, [[-0.87, 0.02, 0.21], [-0.54, -0.03, 0.47], [0, -0.03, 0.55],
      [0.54, -0.03, 0.46], [0.87, 0.02, 0.21]], materials.gold, 0.026);
    foil(scene, tinsel, 44, 0.04);
    light(scene);
    return scene;
  }

  function light(scene) {
    scene.add(new T.HemisphereLight(0xfff9df, 0x6481a0, 1.36));
    const key = new T.DirectionalLight(0xffe5b8, 2.05);
    key.position.set(-4, 7, 6);
    scene.add(key);
    const fill = new T.DirectionalLight(0xd9e9ff, 0.72);
    fill.position.set(5, 4, -4);
    scene.add(fill);
  }

  function mountCanvas(className, host) {
    const renderer = new T.WebGLRenderer({alpha: true, antialias: true, powerPreference: 'low-power'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    const container = document.createElement('div');
    container.className = className;
    container.hidden = true;
    container.setAttribute('aria-hidden', 'true');
    container.append(renderer.domElement);
    host.append(container);
    return {container, renderer};
  }

  let hero;
  let trim;
  try {
    hero = mountCanvas('christmas-hero', stage);
    trim = mountCanvas('christmas-garland', navigation);
  } catch {
    hero?.container.remove();
    hero?.renderer.dispose();
    return;
  }

  const workshop = createWorkshop();
  const garland = createGarland();
  const corners = {left: createCorner('left'), right: createCorner('right')};
  const heroCamera = new T.OrthographicCamera(-3.7, 3.7, 2.7, -2.7, 0.1, 55);
  heroCamera.position.set(1.55, 4, 10);
  heroCamera.lookAt(0, 1.65, 0);
  const cornerCamera = new T.OrthographicCamera(-1.45, 1.45, 1.45, -1.45, 0.1, 30);
  cornerCamera.position.set(0.48, 2.7, 7);
  cornerCamera.lookAt(0, 1.03, 0);
  const trimCamera = new T.OrthographicCamera(-5.45, 5.45, 0.88, -0.88, 0.1, 30);
  trimCamera.position.set(0, 0.25, 6);
  trimCamera.lookAt(0, 0.24, 0);
  navigation.classList.add('christmas-navigation');

  function render(view, scene, camera, worldWidth, worldHeight) {
    const {width, height} = view.container.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    const aspect = width / height;
    const y = Math.max(worldHeight / 2, worldWidth / (2 * aspect));
    camera.left = -y * aspect;
    camera.right = y * aspect;
    camera.top = y;
    camera.bottom = -y;
    camera.updateProjectionMatrix();
    view.renderer.setSize(width, height, false);
    view.renderer.render(scene, camera);
    view.container.dataset.rendered = 'true';
  }

  function visible(selector) {
    return [...screen.querySelectorAll(selector)].some((item) => item.getClientRects().length > 0);
  }

  function labelRight(label) {
    const range = document.createRange();
    return Math.max(...[...label.children].map((element) => {
      range.selectNodeContents(element);
      return Math.min(element.getBoundingClientRect().right, range.getBoundingClientRect().right);
    }), label.getBoundingClientRect().left);
  }

  function findCorner(phase, compact) {
    if (window.innerWidth <= 1000) return null;
    const stageRect = stage.getBoundingClientRect();
    const offset = Math.round(Math.max(12, Math.min(stageRect.width * 0.017, 26)));
    const size = Math.round(Math.max(100, Math.min(stageRect.width * 0.132, 188)) * (compact ? 0.75 : 1));
    const content = screen.querySelectorAll([
      '.route-head', '.route-prompt', '.route-slice-cue', '.route-evidence > *', '.route-options',
      '.route-actions', '.route-notice', '.route-outcomes', '.route-scaffold', '.route-check',
      'button', 'a',
    ].join(','));
    const occupied = [...content].flatMap((element) => [...element.getClientRects()]);
    const preferred = ['read-example', 'plot', 'test-v1', 'review', 'graph-revise', 'graph-fresh'].includes(phase)
      ? ['left', 'right'] : ['right', 'left'];

    for (const length of [size, Math.round(size * 0.76)]) {
      for (const side of preferred) {
        const left = side === 'left' ? stageRect.left + offset : stageRect.right - offset - length;
        const bottom = stageRect.bottom - offset;
        const overlaps = occupied.some((rect) => left < rect.right + 10 && left + length > rect.left - 10 &&
          bottom - length < rect.bottom + 10 && bottom > rect.top - 10);
        if (!overlaps) return {side, offset, length};
      }
    }
    return null;
  }

  function arrange() {
    const phase = window.LessonDebug?.phase()?.id || 'propose';
    const coverPhases = window.RouteStudyOptions?.coverSlides ?? ['propose', 'outcomes'];
    const cover = coverPhases.includes(phase) && window.innerWidth > 1000 &&
      !workspace.classList.contains('has-drawer') && !visible('#given-route, #given-price-list');
    const protectedCheck = ['readiness-retry', 'recovery-check', 'graph-fresh', 'fresh'].includes(phase);
    screen.classList.toggle('christmas-cover', cover);
    const corner = cover ? null : findCorner(phase, protectedCheck);
    hero.container.className = cover ? 'christmas-hero' : 'christmas-edge';
    hero.container.hidden = !cover && !corner;
    if (cover) {
      render(hero, workshop, heroCamera, 7.5, 4.8);
    } else if (corner) {
      hero.container.dataset.side = corner.side;
      hero.container.style.setProperty('--christmas-edge-size', `${corner.length}px`);
      hero.container.style.setProperty('--christmas-edge-offset', `${corner.offset}px`);
      render(hero, corners[corner.side], cornerCamera, 2.58, 2.55);
    }

    const navRect = navigation.getBoundingClientRect();
    const left = Math.max(labelRight(phaseLabel), navRect.left) + 14;
    const right = Math.min(nextLabel.getBoundingClientRect().left, navRect.right) - 14;
    const width = Math.min(right - left, 0.31 * navRect.width, 420);
    trim.container.hidden = width < 138;
    if (!trim.container.hidden) {
      trim.container.style.width = `${width}px`;
      trim.container.style.left = `${(left + right - width) / 2 - navRect.left}px`;
      render(trim, garland, trimCamera, 11.05, 1.76);
    }
  }

  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; arrange(); });
  }
  new MutationObserver(schedule).observe(screen, {childList: true});
  new MutationObserver(schedule).observe(workspace, {attributes: true, attributeFilter: ['class']});
  const resize = new ResizeObserver(schedule);
  resize.observe(stage);
  resize.observe(navigation);
  screen.addEventListener('load', schedule, true);
  window.addEventListener('resize', schedule);
  document.fonts?.ready.then(schedule);
  schedule();
})();
