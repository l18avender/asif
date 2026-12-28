/* Background particles, cursor hearts and bursts. */
(function () {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 700px)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const sky = document.getElementById("sky"), fx = document.getElementById("fx");
  const s = sky.getContext("2d"), f = fx.getContext("2d");
  let w, h;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    for (const c of [sky, fx]) { c.width = w * d; c.height = h * d; c.getContext("2d").setTransform(d, 0, 0, d, 0, 0); }
    if (reduced) drawSky(0);
  }
  function heart(ctx, x, y, r, color, alpha, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(r / 10, r / 10);
    ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-12, 0, -10, -10, -4, -9); ctx.bezierCurveTo(-1, -9, 0, -6, 0, -5);
    ctx.bezierCurveTo(0, -6, 1, -9, 4, -9); ctx.bezierCurveTo(10, -10, 12, 0, 0, 8);
    ctx.fill(); ctx.restore();
  }
  function star(ctx, x, y, r, alpha) {
    ctx.globalAlpha = alpha; ctx.fillStyle = "#fff"; ctx.shadowColor = "#f8a5c2"; ctx.shadowBlur = 8;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, q = i % 2 ? r * .3 : r;
      ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  }
  const colors = ["#FFB6C1", "#F8A5C2", "#c9b3f0", "#ff7fab", "#fff"];
  const dots = Array.from({ length: small ? 28 : 60 }, (_, i) => ({
    x: Math.random(), y: Math.random(), r: 3 + Math.random() * 5, v: .008 + Math.random() * .018,
    p: Math.random() * 6.28, star: i % 2 === 0, c: colors[i % 4]
  }));
  function drawSky(t) {
    s.clearRect(0, 0, w, h);
    for (const d of dots) {
      const y = ((d.y - t * d.v) % 1 + 1) % 1 * h, x = d.x * w + Math.sin(t + d.p) * 14;
      if (d.star) star(s, x, y, d.r, .45 + .5 * Math.sin(t * 2 + d.p) ** 2);
      else heart(s, x, y, d.r * 1.2, d.c, .4, Math.sin(t + d.p) * .3);
    }
  }
  let bits = [];
  function burst(x, y, n = 60) {
    if (reduced) return;
    for (let i = 0; i < (small ? n * .6 : n); i++) {
      const a = Math.random() * 6.28, v = 2 + Math.random() * 8;
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: 4 + Math.random() * 9, life: 1,
        fade: .006 + Math.random() * .01, star: i % 3 === 0, c: colors[i % colors.length], g: .1 });
    }
  }
  let last = 0;
  if (fine && !reduced) addEventListener("pointermove", e => {
    if (e.timeStamp - last < 90) return;
    last = e.timeStamp;
    bits.push({ x: e.clientX + 10, y: e.clientY + 12, vx: Math.random() - .5, vy: -.5, r: 5, life: .8, fade: .02, c: "#f8a5c2", g: 0 });
  });
  let prev = 0;
  function loop(ms) {
    requestAnimationFrame(loop);
    const k = Math.min((ms - prev) / 16.7, 3) || 1; prev = ms;
    drawSky(ms / 1000);
    f.clearRect(0, 0, w, h);
    bits = bits.filter(b => (b.life -= b.fade * k) > 0);
    for (const b of bits) {
      b.vx *= .98; b.vy = b.vy * .98 + b.g * k; b.x += b.vx * k; b.y += b.vy * k;
      if (b.star) star(f, b.x, b.y, b.r, Math.min(b.life, 1));
      else heart(f, b.x, b.y, b.r, b.c, Math.min(b.life, 1), b.vx * .08);
    }
  }
  addEventListener("resize", size);
  size();
  if (!reduced) requestAnimationFrame(loop);
  window.FX = { burst, heart, reduced, small, fine };
})();
