/* sudosu.dev - helix.js (hero project helix) */
(() => {
  const root = document.getElementById('helix');
  if (!root) return;

  const BASE = 'assets/';
  const PROJECTS = [
    ['Tataphone',      'tataphone.webp',            'https://tataphone.co.il'],
    ['Tibeb Travel',   'tibeb.png',                'https://tibebtravel.com'],
    ['AriaDNA',        'ariadna.png',              'https://ariadna-bio.com'],
    ['Krokee',         'krokee.webp', 'https://mykrokee.com'],
    ['Israly',         'israly.png',               'https://israly.com'],
    ['Wohl Institute', 'wohl.png',                 'https://wohl-hadassah.org/'],
    ['RankIt',         'rankit.webp',      'https://getrankit.com'],
    ['Urban Boxing',   'urbanboxing.webp',          '#solutions'],
  ];

  // Tuning knobs
  const SPEED = 0.16;              // slots per second (higher = faster)
  const TWIST = Math.PI / 4;       // angle between two levels (8 levels = 1 turn)
  const TILT  = -8;                // helix axis tilt, in degrees
  const MAX_BLUR = 6;              // px, for cards at the back

  const N = PROJECTS.length;
  const COLORS = ['#56cffc', '#2dd4a0', '#fbbf24'];

  function makeCard([name, file, url], isCopy) {
    const a = document.createElement('a');
    a.className = 'helix-card';
    a.href = url;
    if (url.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
    if (isCopy) { a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); }
    const img = new Image();
    img.alt = name;
    img.onerror = () => img.remove();   // the label stays if an image fails
    img.src = BASE + file;
    const label = document.createElement('span');
    label.textContent = name;
    a.append(img, label);
    root.append(a);
    return a;
  }

  // One level = two opposite cards (the two DNA strands) + one base pair
  const levels = PROJECTS.map((p, i) => {
    const rung = document.createElement('div');
    rung.className = 'helix-rung';
    rung.style.setProperty('--c', COLORS[i % COLORS.length]);
    root.append(rung);
    return { rung, cards: [makeCard(p, false), makeCard(PROJECTS[(i + 1) % N], true)] };
  });

  let W = 0, H = 0, cardW = 0;
  function resize() {
    W = Math.max(root.clientWidth - 80, 0); // 80px = side bleed set in helix.css
    H = root.clientHeight;
    cardW = Math.min(W * 0.46, 290);
    levels.forEach(l => l.cards.forEach(c => c.style.width = cardW + 'px'));
    render();
  }

  let t = 0;
  function render() {
    const radius = Math.min(W * 0.30, 220);
    // Level spacing is taller than a card, so neighbours can never cross
    const step = cardW * 10 / 16 * 1.18;
    const slope = Math.tan(TILT * Math.PI / 180);

    levels.forEach((level, i) => {
      const u = (((i - t) % N) + N) % N;          // position along the axis, loops
      const y = (u - (N - 1) / 2) * step;
      const axisX = y * slope;
      const angle = u * TWIST;

      level.cards.forEach((card, strand) => {
        const a = angle + strand * Math.PI;
        const depth = (Math.cos(a) + 1) / 2;      // 1 = front, 0 = back
        const x = axisX + Math.sin(a) * radius;
        const scale = 0.62 + depth * 0.42;
        const hovered = card.matches(':hover, :focus-visible');
        const blur = hovered ? 0 : Math.round(Math.pow(1 - depth, 1.4) * MAX_BLUR * 2) / 2;

        card.style.transform =
          `translate(-50%,-50%) translate(${x}px,${y}px) perspective(900px) ` +
          `rotateY(${Math.sin(a) * 28}deg) scale(${scale})`;
        card.style.filter = `blur(${blur}px) brightness(${hovered ? 1 : 0.45 + depth * 0.55})`;
        card.style.opacity = 0.4 + depth * 0.6;
        card.style.zIndex = Math.round(depth * 100);
        card.style.pointerEvents = depth > 0.55 ? 'auto' : 'none';
      });

      const width = Math.abs(Math.sin(angle)) * radius * 2;
      level.rung.style.width = width + 'px';
      level.rung.style.transform = `translate(${axisX - width / 2}px,${y}px)`;
      level.rung.style.zIndex = 50;               // between back and front cards
      level.rung.style.opacity = 0.55;
    });
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, paused = false, last = performance.now();

  root.addEventListener('pointerover', e => paused = !!e.target.closest('.helix-card'));
  root.addEventListener('pointerleave', () => paused = false);
  root.addEventListener('focusin', () => paused = true);
  root.addEventListener('focusout', () => paused = false);
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(root);
  new ResizeObserver(resize).observe(root);

  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (visible) {
      if (!paused && !reduced) t += dt * SPEED;
      render();
    }
    requestAnimationFrame(loop);
  }
  resize();
  requestAnimationFrame(loop);
})();
