/* ===== 36-scene-dragon: 第三十六關「地龍」— 黃土高原的血色黃昏。天邊暗紅，遠處的土塬一道道裂開、裂縫裡透著熔岩的光，
   一條巨大的龍影在遠方的塵雲裡翻身；近處風沙一陣一陣，偶爾大地輕輕一震。地面是可以炸的黃土（71-soil-draw 畫） ===== */
THEMES[35] = (function () {
  let dust = [];
  function mesas(c, R, yTop, depth, col, glow) {
    const x0 = V.x0 - 6, x1 = V.x1 + 6; c.beginPath(); c.moveTo(X(x0), V.H + 2); c.lineTo(X(x0), Y(yTop));
    let x = x0; const cracks = [];
    while (x < x1) { const run = 6 + R() * 12; c.lineTo(X(x + run), Y(yTop + (R() - 0.5) * 0.8)); x += run; if (R() < 0.5) { const w = 1.5 + R() * 3, d = depth * (0.4 + R() * 0.6); c.lineTo(X(x + w * 0.3), Y(yTop - d)); c.lineTo(X(x + w * 0.7), Y(yTop - d * 0.9)); c.lineTo(X(x + w), Y(yTop)); cracks.push([x + w * 0.5, yTop - d]); x += w; } }
    c.lineTo(X(x1), V.H + 2); c.closePath(); c.fillStyle = col; c.fill();
    if (glow) for (const [cx, cy] of cracks) { c.fillStyle = rg(c, X(cx), Y(cy), 0, V.s * 3, [0, 'rgba(255,140,50,.55)', 1, 'rgba(255,90,30,0)']); c.fillRect(X(cx) - V.s * 3, Y(cy) - V.s * 3, V.s * 6, V.s * 6); c.strokeStyle = 'rgba(255,170,70,.7)'; c.lineWidth = Math.max(1, V.s * 0.12); c.beginPath(); c.moveTo(X(cx), Y(cy)); c.lineTo(X(cx + (R() - 0.5)), Y(cy + 1.5 + R())); c.stroke(); }
  }
  return {
    key: 'dragon',
    build(c, W, H) {
      c.fillStyle = lg(c, 0, Y(80), 0, Y(0), [0, '#24142a', 0.4, '#6a2a2a', 0.75, '#c0582e', 1, '#e8a060']); c.fillRect(0, 0, W, H);
      const R = mkRand(3636), s = V.s;
      const sx = X(MID - 20), sy = Y(18); c.fillStyle = rg(c, sx, sy, 0, s * 26, [0, 'rgba(255,214,150,1)', 0.08, 'rgba(255,160,90,.8)', 0.4, 'rgba(220,90,50,.25)', 1, 'rgba(200,70,40,0)']); c.fillRect(0, 0, W, H);
      // 遠方塵雲裡的龍影：一條長長的身子、一個龍頭
      c.strokeStyle = 'rgba(60,24,30,.45)'; c.lineCap = 'round'; c.lineWidth = s * 3.2;
      c.beginPath(); c.moveTo(X(MID + 40), Y(30)); c.bezierCurveTo(X(MID + 24), Y(46), X(MID + 8), Y(26), X(MID - 6), Y(40)); c.bezierCurveTo(X(MID - 16), Y(50), X(MID - 30), Y(44), X(MID - 34), Y(38)); c.stroke();
      c.fillStyle = 'rgba(60,24,30,.5)'; c.beginPath(); c.ellipse(X(MID - 36), Y(37), s * 3.4, s * 1.8, 0.3, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(60,24,30,.5)'; c.lineWidth = s * 0.5; c.beginPath(); c.moveTo(X(MID - 35), Y(38.6)); c.lineTo(X(MID - 33), Y(42)); c.moveTo(X(MID - 37), Y(38.6)); c.lineTo(X(MID - 38), Y(42)); c.stroke();
      mesas(c, R, 22, 7, '#7a4a3a', true);
      mesas(c, R, 15, 6, '#8a5a3e', true);
      mesas(c, R, 8, 5, '#9a6a44', false);
    },
    terrain(c) {},          // 地面是炸得出坑的黃土（71-soil-draw 的 drawSoil）
    init() { dust = []; },
    back(c, t, dt) {},
    front(c, t, dt) {
      const s = V.s, w = S.wind || 0, n = FX.low ? 12 : 30 + Math.abs(w) * 6;
      while (dust.length < n) dust.push({ x: V.x0 + Math.random() * (V.x1 - V.x0), y: Math.random() * 30 - 2, v: 0.6 + Math.random() * 1.4, r: 0.05 + Math.random() * 0.12, a: 0.25 + Math.random() * 0.4 });
      if (dust.length > n) dust.length = n;
      c.fillStyle = 'rgba(214,150,100,.55)';
      for (const p of dust) { p.x += (w * 2.2 + (w >= 0 ? 2 : -2)) * p.v * dt; p.y += Math.sin(t * 2 + p.x) * dt * 0.4; if (p.x > V.x1 + 2) p.x = V.x0 - 2; if (p.x < V.x0 - 2) p.x = V.x1 + 2; c.globalAlpha = p.a; c.beginPath(); c.ellipse(X(p.x), Y(p.y), s * p.r * 3, s * p.r, 0, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
    }
  };
})();
