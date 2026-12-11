// The braid: many agent threads and one human thread cross the emblem, then run down through every project.
// Decorative only, drawn in page coordinates behind the content. Each .node in the page is a knot on the braid.
(() => {
  const canvas = document.getElementById('threads'), c = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GOLD = '236,203,134', WHITE = '244,241,234', AGENT = '165,161,255', SPARK = '255,240,208';
  const GLOW = [['rgba(227,191,116,.035)', 22], ['rgba(227,191,116,.05)', 14], ['rgba(227,191,116,.09)', 8], [`rgba(${GOLD},.95)`, 2.6]];
  const MAX_PIXELS = 6e6, INTRO = 2.6; // seconds for the threads to grow
  let W, H, scale, G, started = null;

  const rnd = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const bezier = (p, t) => {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
    return [a * p[0] + b * p[2] + d * p[4] + e * p[6], a * p[1] + b * p[3] + d * p[5] + e * p[7]];
  };
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };

  function layout() {
    const projects = box(document.querySelector('.projects')), hero = box(document.querySelector('.hero'));
    const mark = box(document.querySelector('.mark')), words = box(document.getElementById('thread-words'));
    const knots = [...document.querySelectorAll('.node')].map((n) => { const b = box(n); return [b.x + b.w / 2, b.y + b.h / 2]; });
    W = document.documentElement.clientWidth;
    H = Math.ceil(projects.y + projects.h);
    scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (W * H)));
    const pw = Math.round(W * scale), ph = Math.round(H * scale);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw; canvas.height = ph;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    }
    const narrow = W <= 900;
    const hub = { x: mark.x + mark.w * .51, y: mark.y + mark.h * .48, r: mark.w * .48 };

    // agents: a fan of threads coming in from the right edge
    const count = narrow ? 18 : 34, top = narrow ? hub.y - hub.r * 2.1 : -80, bottom = narrow ? hub.y + hub.r * 2.1 : hero.h + 40;
    const agents = [];
    for (let i = 0; i < count; i++) {
      const k = i / (count - 1), y = top + (bottom - top) * k;
      const alpha = .4 + .5 * rnd(i + 21), ink = c.createLinearGradient(W, 0, hub.x, 0);
      ink.addColorStop(0, `rgba(120,114,255,${alpha * .8})`);
      ink.addColorStop(.6, `rgba(${AGENT},${alpha})`);
      ink.addColorStop(.86, `rgba(207,205,255,${alpha})`);
      ink.addColorStop(1, 'rgba(255,240,205,.1)');
      agents.push({
        path: [W + 60, y, hub.x + hub.r * (2.2 + .5 * rnd(i)), y + (rnd(i + 50) - .5) * 120, hub.x + hub.r * 1.35, hub.y + (k - .5) * hub.r * .9, hub.x, hub.y],
        ink, width: rnd(i + 8) > .75 ? 2 : 1.1, sway: 10 + 26 * rnd(i + 9), waves: 2 + 3 * rnd(i + 3), speed: .35 + .5 * rnd(i + 5), phase: rnd(i) * 6.3,
        pulse: rnd(i + 77), pulseSpeed: .1 + .09 * rnd(i + 33),
      });
    }

    // the human: on wide screens the thread is the underline of the golden words, then flies to the emblem
    const x1 = words.x, y1 = words.y + words.h - 2, x2 = words.x + words.w;
    const human = narrow
      ? { path: [-40, hub.y + hub.r * .9, W * .12, hub.y + hub.r * 1.5, hub.x - hub.r, hub.y + hub.r * .3, hub.x, hub.y] }
      : { path: [x2, y1, x2 + (hub.x - x2) * .42, y1 + 6, hub.x - hub.r * 1.25, hub.y + hub.r * .75, hub.x, hub.y], line: [x1, y1, x2] };

    // the braid: from the emblem to the first knot, then straight down to the last one
    const [tx, ty] = knots[0], end = knots[knots.length - 1][1];
    const exit = narrow
      ? [hub.x, hub.y, hub.x, hub.y + hub.r * 1.75, tx, hub.y + hub.r * 1.1, tx, ty - 8]
      : [hub.x, hub.y, hub.x - 20, projects.y + 120, tx + 30, projects.y - 260, tx, ty - 10];
    const fadeFrom = knots[Math.max(0, knots.length - 2)][1];
    const ink = (col, a) => { const g = c.createLinearGradient(0, fadeFrom, 0, end - 14); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.5, `rgba(${col},${a * .35})`); g.addColorStop(1, `rgba(${col},0)`); return g; };
    const strands = [[GOLD, 0, 2.4, .95], [AGENT, 2.09, 1.5, .9], [WHITE, 4.18, 1.5, .85], [AGENT, 1.05, 1, .5], ['227,191,116', 3.14, 1, .45]]
      .map(([col, phase, width, a]) => ({ ink: ink(col, a), phase, width }));
    G = { agents, human, exit, strands, tx, start: exit[7], drop: end - exit[7], bend: Math.hypot(exit[6] - exit[0], exit[7] - exit[1]) * 1.12, twist: narrow ? 46 : 62, amp: narrow ? 5 : 9 };
  }

  function line(at, steps, ink, width) {
    c.beginPath();
    for (let i = 0; i <= steps; i++) { const q = at(i / steps); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
    c.strokeStyle = ink; c.lineWidth = width; c.stroke();
  }
  function spark(q, r, col, a) {
    if (a <= 0) return;
    const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.25, `rgba(${col},${a * .5})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r);
  }

  function draw(t) {
    const intro = still ? 9 : t / INTRO;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round';

    const grown = smooth(0, 1, intro);
    for (const a of G.agents) {
      const at = (u) => {
        const q = bezier(a.path, u), k = Math.sin(u * Math.PI) * (1 - u) * a.sway;
        return [q[0] + Math.cos(u * a.waves * 2 - t * a.speed + a.phase) * k * .5, q[1] + Math.sin(u * a.waves * 3 - t * a.speed + a.phase) * k * 2];
      };
      line((u) => at(u * grown), 46, a.ink, a.width);
      const u = (a.pulse + t * a.pulseSpeed) % 1;
      if (u < grown) spark(at(u), 12, '205,203,255', .95 * smooth(0, .1, u) * (1 - smooth(.86, 1, u)));
    }

    // one single stroke: the underline (if any), then the flight
    const { human } = G, part = human.line ? .4 : 0, flown = smooth(part, 1, intro);
    const fly = (u) => { const q = bezier(human.path, u); return [q[0], q[1] + Math.sin(u * 5 - t * .8) * 9 * Math.sin(u * Math.PI)]; };
    const golden = (u) => {
      if (u >= part) return fly((u - part) / (1 - part));
      const [x1, y1, x2] = human.line, k = u / part;
      return [x1 + (x2 - x1) * k, y1 - 3 * Math.sin(k * Math.PI)];
    };
    const drawn = part * smooth(0, part || 1, intro) + (1 - part) * flown;
    if (drawn > 0) for (const [ink, width] of GLOW) line((u) => golden(u * drawn), 80, ink, width);
    for (let k = 0; k < 2; k++) { const u = (t * .2 + k / 2) % 1; if (u < flown) spark(fly(u), 18, '255,231,176', smooth(0, .08, u) * (1 - smooth(.88, 1, u))); }

    // u from 0 to 1 is the bend, from 1 to 2 the straight run through the projects
    const trunk = (u) => (u <= 1 ? bezier(G.exit, Math.max(0, u)) : [G.tx, G.start + (u - 1) * G.drop]);
    const reach = still ? 2 : 2 * smooth(.75, 1.9, intro);
    if (reach > 0) for (const s of G.strands) {
      line((v) => {
        const u = v * reach, q = trunk(u), e = trunk(u - .004), dx = q[0] - e[0], dy = q[1] - e[1], d = Math.hypot(dx, dy) || 1;
        const along = u <= 1 ? u * G.bend : G.bend + (u - 1) * G.drop, o = Math.sin(along / G.twist - t * 1.1 + s.phase) * G.amp * smooth(0, .25, u);
        return [q[0] - dy / d * o, q[1] + dx / d * o];
      }, 200, s.ink, s.width);
    }
    for (let k = 0; k < 3; k++) { const u = ((t * .13 + k / 3) % 1) * 2; if (u < reach) spark(trunk(u), 26, SPARK, .9 * smooth(0, .1, u) * (1 - smooth(1.6, 1.95, u))); }
  }

  function frame(now) {
    if (started === null) started = now;
    draw((now - started) / 1000);
    requestAnimationFrame(frame);
  }
  const relayout = () => { layout(); if (still) draw(9); };

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    relayout();
    addEventListener('resize', relayout);
    addEventListener('hic:lang', relayout);
    new ResizeObserver(relayout).observe(document.body);
    if (!still) requestAnimationFrame(frame);
  });
})();
