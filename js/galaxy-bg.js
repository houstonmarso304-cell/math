const canvas = document.getElementById('galaxyBg');

if (canvas) {
  const ctx = canvas.getContext('2d');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let animId = null;

  const HORIZON_RADIUS = 42;
  const INFLUENCE_RADIUS = 210;

  const pointer = {
    targetX: window.innerWidth * 0.5,
    targetY: window.innerHeight * 0.42,
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.42,
    hasMoved: false,
  };

  const STAR_PALETTE = [
    '248, 250, 252',
    '226, 232, 240',
    '203, 213, 225',
    '186, 230, 253',
  ];

  const stars = [];
  const STAR_COUNT = 320;

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createStar() {
    const nx = Math.random();
    const ny = Math.random();
    return {
      x: nx * Math.max(1, width),
      y: ny * Math.max(1, height),
      size: rand(0.65, 1.85),
      alpha: rand(0.28, 0.85),
      appear: 1,
      twinkleSpeed: rand(0.004, 0.012),
      phase: rand(0, Math.PI * 2),
      color: STAR_PALETTE[Math.floor(Math.random() * STAR_PALETTE.length)],
    };
  }

  function respawnOutsideHole(star, cx, cy) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const rx = Math.random() * width;
      const ry = Math.random() * height;
      if (Math.hypot(rx - cx, ry - cy) > INFLUENCE_RADIUS + 20) {
        star.x = rx;
        star.y = ry;
        star.appear = 0;
        return;
      }
    }
    star.x = Math.random() * width;
    star.y = Math.random() * height;
    star.appear = 0;
  }

  function resize() {
    const prevW = width || window.innerWidth;
    const prevH = height || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!pointer.hasMoved) {
      pointer.targetX = width * 0.52;
      pointer.targetY = height * 0.42;
      pointer.x = pointer.targetX;
      pointer.y = pointer.targetY;
    }

    if (stars.length === 0) {
      for (let i = 0; i < STAR_COUNT; i++) stars.push(createStar());
    } else {
      const sx = width / prevW;
      const sy = height / prevH;
      for (const s of stars) {
        s.x *= sx;
        s.y *= sy;
      }
    }
  }

  function drawSpaceBackdrop() {
    ctx.fillStyle = '#03050A';
    ctx.fillRect(0, 0, width, height);
  }

  function drawBlackHole(cx, cy) {
    // Pure black void with a soft black absorption fade — zero surrounding colors
    const fadeRadius = HORIZON_RADIUS + 34;
    const voidGrad = ctx.createRadialGradient(cx, cy, HORIZON_RADIUS * 0.85, cx, cy, fadeRadius);
    voidGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    voidGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.92)');
    voidGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = voidGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, fadeRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(cx, cy, HORIZON_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }

  function updateAndDrawStars(cx, cy, time, animate) {
    for (const s of stars) {
      if (s.appear < 1) {
        s.appear = Math.min(1, s.appear + 0.015);
      }

      const dx = s.x - cx;
      const dy = s.y - cy;
      const dist = Math.hypot(dx, dy);

      let proximityFade = 1;

      if (animate && dist < INFLUENCE_RADIUS) {
        const proximity = 1 - dist / INFLUENCE_RADIUS;
        const ease = proximity * proximity;
        const invDist = 1 / Math.max(dist, 1);

        // Tangential swirl + slow inward pull only when black hole is close
        const tx = -dy * invDist;
        const ty = dx * invDist;
        const rx = -dx * invDist;
        const ry = -dy * invDist;

        s.x += (tx * 0.55 + rx * 0.22) * ease;
        s.y += (ty * 0.55 + ry * 0.22) * ease;

        if (dist < HORIZON_RADIUS + 20) {
          proximityFade = Math.max(0, (dist - HORIZON_RADIUS * 0.85) / (HORIZON_RADIUS * 0.15 + 20));
        }

        if (dist < HORIZON_RADIUS * 0.78) {
          respawnOutsideHole(s, cx, cy);
          continue;
        }
      }

      const twinkle = 0.78 + 0.22 * Math.sin(time * s.twinkleSpeed + s.phase);
      const finalAlpha = s.alpha * s.appear * proximityFade * twinkle;
      if (finalAlpha <= 0.01) continue;

      ctx.fillStyle = `rgba(${s.color}, ${finalAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let frameCount = 0;
  function frame() {
    if (document.hidden) {
      animId = requestAnimationFrame(frame);
      return;
    }

    frameCount++;
    if (!pointer.hasMoved) {
      const driftAngle = frameCount * 0.0012;
      pointer.targetX = width * 0.52 + Math.cos(driftAngle) * 28;
      pointer.targetY = height * 0.42 + Math.sin(driftAngle * 0.8) * 18;
    }

    // Slow, ambient follow
    pointer.x += (pointer.targetX - pointer.x) * 0.025;
    pointer.y += (pointer.targetY - pointer.y) * 0.025;

    drawSpaceBackdrop();
    updateAndDrawStars(pointer.x, pointer.y, frameCount, true);
    drawBlackHole(pointer.x, pointer.y);

    animId = requestAnimationFrame(frame);
  }

  function renderStatic() {
    drawSpaceBackdrop();
    updateAndDrawStars(pointer.x, pointer.y, 0, false);
    drawBlackHole(pointer.x, pointer.y);
  }

  window.addEventListener('mousemove', (e) => {
    pointer.hasMoved = true;
    pointer.targetX = e.clientX;
    pointer.targetY = e.clientY;
  });

  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) {
        pointer.hasMoved = true;
        pointer.targetX = e.touches[0].clientX;
        pointer.targetY = e.touches[0].clientY;
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    resize();
    if (reducedMotionQuery.matches) renderStatic();
  });

  function start() {
    if (animId) cancelAnimationFrame(animId);
    if (reducedMotionQuery.matches) {
      renderStatic();
    } else {
      animId = requestAnimationFrame(frame);
    }
  }

  reducedMotionQuery.addEventListener('change', start);
  resize();
  start();
}
