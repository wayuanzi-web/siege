/* ===== 36-scene-loess: 第三十一關「崩土高原」— 黃土高原的午後。昏黃的天、遠處一層一層平頂的土塬，塬上切出一道道溝，
   半山腰一階一階的梯田，最遠的稜線上一座烽火台；天上一隻老鷹盤旋，風一吹黃沙滿天。地面本身是可以炸的黃土（71-soil-draw 畫） ===== */
THEMES[30] = (function () {
  let dust = [], hawk = { a: 0 };
  // 一層平頂的土塬：頂是平的，邊上一道道往下切的溝
  function tableland(c, R, yTop, depth, col, gul) {
    const s = V.s, x0 = V.x0 - 6, x1 = V.x1 + 6;
    c.beginPath(); c.moveTo(X(x0), V.H + 2); c.lineTo(X(x0), Y(yTop));
    let x = x0;
    while (x < x1) {
      const run = 6 + R() * 12; c.lineTo(X(x + run), Y(yTop + (R() - 0.5) * 0.8)); x += run;
      if (R() < gul) { const w = 1.5 + R() * 3, d = depth * (0.4 + R() * 0.6); c.lineTo(X(x + w * 0.3), Y(yTop - d)); c.lineTo(X(x + w * 0.7), Y(yTop - d * 0.9)); c.lineTo(X(x + w), Y(yTop)); x += w; }
    }
    c.lineTo(X(x1), V.H + 2); c.closePath(); c.fillStyle = col; c.fill();
  }
  return {
    key: 'loess',
    build(c, W, H) {
      c.fillStyle = lg(c, 0, Y(80), 0, Y(0), [0, '#7a9ac0', 0.4, '#c8c0a4', 0.75, '#ecd2a0', 1, '#f2dcb0']); c.fillRect(0, 0, W, H);
      const R = mkRand(3030), s = V.s;
      // 太陽隔著黃沙：一團霧霧的光
      const sx = X(MID + 22), sy = Y(40); c.fillStyle = rg(c, sx, sy, 0, s * 30, [0, 'rgba(255,248,226,.95)', 0.06, 'rgba(255,236,196,.8)', 0.35, 'rgba(250,214,160,.3)', 1, 'rgba(250,214,160,0)']); c.fillRect(0, 0, W, H);
      tableland(c, R, 22, 7, '#c9b08a', 0.55);
      // 最遠那層塬上的烽火台
      { const tx = MID - 30, ty = 22; c.fillStyle = '#b09a78'; c.beginPath(); c.moveTo(X(tx - 1.6), Y(ty)); c.lineTo(X(tx - 1.2), Y(ty + 4.2)); c.lineTo(X(tx + 1.2), Y(ty + 4.2)); c.lineTo(X(tx + 1.6), Y(ty)); c.closePath(); c.fill(); for (let k = 0; k < 3; k++) c.fillRect(X(tx - 1.3 + k * 1.0), Y(ty + 4.9), s * 0.55, s * 0.7); }
      tableland(c, R, 15, 6, '#bf9f74', 0.5);
      // 梯田：一階一階的弧線
      c.strokeStyle = 'rgba(120,96,60,.35)'; c.lineWidth = Math.max(1, s * 0.12);
      for (let k = 0; k < 7; k++) { const y = 13.5 - k * 1.2, cx = MID + 30 + (R() - 0.5) * 6; c.beginPath(); c.ellipse(X(cx), Y(y), s * (12 - k * 0.6), s * 0.9, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
      tableland(c, R, 8, 5, '#b08c5e', 0.45);
      // 近處稀稀落落的棗樹、窯洞的門洞
      for (const x of [V.x0 + 6, V.x0 + 17, V.x1 - 15, V.x1 - 5]) { const h = 4 + R() * 2; c.fillStyle = '#6a4a2c'; c.fillRect(X(x - 0.2), Y(h * 0.6 + 2), 0.4 * s, h * 0.6 * s); c.fillStyle = '#7a8a46'; c.beginPath(); c.arc(X(x), Y(h + 2), h * 0.28 * s, 0, TAU); c.arc(X(x - h * 0.22), Y(h * 0.85 + 2), h * 0.2 * s, 0, TAU); c.arc(X(x + h * 0.22), Y(h * 0.9 + 2), h * 0.22 * s, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(70,46,26,.55)'; for (let k = 0; k < 6; k++) { const x = V.x0 + 6 + R() * (V.x1 - V.x0 - 12), y = 4 + R() * 3; c.beginPath(); c.moveTo(X(x - 0.8), Y(y - 1.4)); c.lineTo(X(x - 0.8), Y(y)); c.arc(X(x), Y(y), s * 0.8, Math.PI, 0); c.lineTo(X(x + 0.8), Y(y - 1.4)); c.closePath(); c.fill(); }
    },
    terrain(c) {},          // 地面是炸得出坑的黃土：每一幀照現在的樣子畫（71-soil-draw 的 drawSoil）
    init() { dust = []; hawk = { a: 0 }; },
    back(c, t, dt) {
      const s = V.s;
      // 老鷹在高空盤旋
      hawk.a += dt * 0.35; const hx = X(MID - 12 + Math.cos(hawk.a) * 14), hy = Y(46 + Math.sin(hawk.a * 2) * 2), fl = Math.sin(t * 5) * 0.3;
      c.strokeStyle = 'rgba(60,44,30,.75)'; c.lineWidth = Math.max(1, s * 0.16); c.lineCap = 'round';
      c.beginPath(); c.moveTo(hx - s * 1.6, hy - s * (0.4 + fl)); c.quadraticCurveTo(hx - s * 0.7, hy - s * 0.7, hx, hy); c.quadraticCurveTo(hx + s * 0.7, hy - s * 0.7, hx + s * 1.6, hy - s * (0.4 + fl)); c.stroke();
    },
    front(c, t, dt) {
      // 風一吹，黃沙一陣一陣斜斜地掃過去（風越大越多）
      const s = V.s, w = S.wind || 0, n = FX.low ? 14 : 34 + Math.abs(w) * 6;
      while (dust.length < n) dust.push({ x: V.x0 + Math.random() * (V.x1 - V.x0), y: Math.random() * 30 - 2, v: 0.6 + Math.random() * 1.4, r: 0.05 + Math.random() * 0.12, a: 0.25 + Math.random() * 0.4 });
      if (dust.length > n) dust.length = n;
      c.fillStyle = 'rgba(222,190,130,.55)';
      for (const p of dust) {
        p.x += (w * 2.2 + (w >= 0 ? 2 : -2)) * p.v * dt; p.y += Math.sin(t * 2 + p.x) * dt * 0.4;
        if (p.x > V.x1 + 2) p.x = V.x0 - 2; if (p.x < V.x0 - 2) p.x = V.x1 + 2;
        c.globalAlpha = p.a; c.beginPath(); c.ellipse(X(p.x), Y(p.y), s * p.r * 3, s * p.r, 0, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    }
  };
})();
