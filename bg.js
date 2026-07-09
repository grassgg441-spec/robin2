/* Animated pixel background: scrolling grid + drifting pixels + gold $ coins */
(function () {
  const c = document.getElementById("bg");
  if (!c) return;
  const ctx = c.getContext("2d");
  let W, H;

  function resize() {
    W = c.width = window.innerWidth;
    H = c.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  const P = 4; // pixel snap
  const snap = (v) => Math.round(v / P) * P;

  // drifting particles
  const parts = [];
  for (let i = 0; i < 70; i++) {
    const coin = Math.random() < 0.16;
    parts.push({
      x: Math.random() * W,
      y: Math.random() * H,
      s: coin ? 14 + Math.random() * 8 : 3 + Math.random() * 7,
      v: 0.25 + Math.random() * 0.7,
      wob: Math.random() * Math.PI * 2,
      wobSp: 0.004 + Math.random() * 0.012,
      coin,
      a: 0.12 + Math.random() * 0.5,
    });
  }

  let t = 0;
  function draw() {
    t++;
    ctx.fillStyle = "#070b08";
    ctx.fillRect(0, 0, W, H);

    // scrolling grid
    const g = 64;
    const off = (t * 0.35) % g;
    ctx.strokeStyle = "rgba(88, 224, 122, 0.07)";
    ctx.lineWidth = 2;
    for (let x = -g + off; x < W + g; x += g) {
      ctx.beginPath(); ctx.moveTo(snap(x), 0); ctx.lineTo(snap(x), H); ctx.stroke();
    }
    for (let y = -g + off; y < H + g; y += g) {
      ctx.beginPath(); ctx.moveTo(0, snap(y)); ctx.lineTo(W, snap(y)); ctx.stroke();
    }

    // glow blobs
    const bx = W / 2 + Math.sin(t * 0.004) * W * 0.3;
    const by = H * 0.35 + Math.cos(t * 0.003) * H * 0.2;
    const grad = ctx.createRadialGradient(bx, by, 0, bx, by, 420);
    grad.addColorStop(0, "rgba(88, 224, 122, 0.10)");
    grad.addColorStop(1, "rgba(88, 224, 122, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // particles drift up
    for (const p of parts) {
      p.y -= p.v;
      p.wob += p.wobSp;
      const x = snap(p.x + Math.sin(p.wob) * 26);
      const y = snap(p.y);
      if (p.y < -30) { p.y = H + 30; p.x = Math.random() * W; }
      if (p.coin) {
        // pixel $ coin
        const s = p.s;
        ctx.globalAlpha = Math.min(0.55, p.a);
        ctx.fillStyle = "#f2b233";
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
        ctx.fillStyle = "#8a5f10";
        ctx.fillRect(x - s / 2, y + s / 2 - P, s, P);
        ctx.fillStyle = "#06130a";
        ctx.font = `bold ${Math.round(s * 0.8)}px monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", x, y + 1);
      } else {
        ctx.globalAlpha = p.a;
        ctx.fillStyle = t % 120 < 60 || p.s > 6 ? "#58e07a" : "#2e8a48";
        ctx.fillRect(x, y, snap(p.s) || P, snap(p.s) || P);
      }
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(draw);
  }
  draw();
})();
