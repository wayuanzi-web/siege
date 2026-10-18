/* ===== 36-scene-icelake: 第三十四關「冰湖推城」— 清晨結冰的湖。淡藍的天、遠處的雪山和一圈松林，湖面是一大片青白的冰，
   冰上一道道裂紋、雪痕；兩邊外側沒結冰的地方是深藍的湖水（城被推出去就翻進去）。冰霧貼著湖面飄 ===== */
THEMES[33] = (function () {
  let mist = [], flakes = [];
  return {
    key: 'icelake',
    build(c, W, H) {
      c.fillStyle = lg(c, 0, Y(80), 0, Y(0), [0, '#6a90c8', 0.5, '#b8d4ec', 0.85, '#e8f2fa', 1, '#f4f8fc']); c.fillRect(0, 0, W, H);
      const R = mkRand(3434), s = V.s;
      const sx = X(MID + 30), sy = Y(30); c.fillStyle = rg(c, sx, sy, 0, s * 22, [0, 'rgba(255,252,236,.95)', 0.08, 'rgba(255,240,210,.6)', 0.4, 'rgba(255,236,210,.15)', 1, 'rgba(255,236,210,0)']); c.fillRect(0, 0, W, H);
      // 雪山：尖尖的山頭、白色的雪頂
      const peaks = (yb, amp, col, cap, n) => { c.beginPath(); c.moveTo(X(V.x0 - 6), V.H); let x = V.x0 - 6; const tops = []; while (x < V.x1 + 6) { const w = 10 + R() * 14, h = yb + amp * (0.5 + R() * 0.5); c.lineTo(X(x + w / 2), Y(h)); tops.push([x + w / 2, h, w]); c.lineTo(X(x + w), Y(yb)); x += w; } c.lineTo(X(V.x1 + 6), V.H); c.closePath(); c.fillStyle = col; c.fill(); c.fillStyle = cap; for (const [tx, th, w] of tops) { c.beginPath(); c.moveTo(X(tx), Y(th)); c.lineTo(X(tx - w * 0.16), Y(th - amp * 0.3)); c.lineTo(X(tx - w * 0.05), Y(th - amp * 0.22)); c.lineTo(X(tx + w * 0.06), Y(th - amp * 0.32)); c.lineTo(X(tx + w * 0.17), Y(th - amp * 0.28)); c.closePath(); c.fill(); } };
      peaks(16, 18, '#8aa2c4', '#f4f8ff', 0); peaks(8, 10, '#6a86ac', '#e8f0fa', 0);
      // 湖邊一圈松林
      const gy = S.lv.ground ? S.lv.ground[0][1] : 0;
      for (let x = V.x0 - 4; x < V.x1 + 4; x += 1.6 + R() * 1.2) { const h = 3 + R() * 3.5, y = gy + 1.2 + R() * 0.8; c.fillStyle = R() < 0.5 ? '#2e4a52' : '#3a5a5e'; c.beginPath(); c.moveTo(X(x), Y(y + h)); c.lineTo(X(x - h * 0.28), Y(y)); c.lineTo(X(x + h * 0.28), Y(y)); c.closePath(); c.fill(); c.fillStyle = 'rgba(240,248,255,.8)'; c.beginPath(); c.moveTo(X(x), Y(y + h)); c.lineTo(X(x - h * 0.1), Y(y + h * 0.65)); c.lineTo(X(x + h * 0.1), Y(y + h * 0.65)); c.closePath(); c.fill(); }
    },
    terrain(c) {
      const s = V.s, R = mkRand(343), gy = S.lv.ground ? S.lv.ground[0][1] : 0;
      // 冰湖：冰面（左右兩邊外側是沒結冰的深藍湖水）
      c.fillStyle = lg(c, 0, Y(gy), 0, V.H, [0, '#2a5a8a', 0.5, '#1a3a62', 1, '#0e2440']); c.fillRect(0, Y(gy + 0.2), V.W, V.H);
      for (const [xa, xb] of groundRuns()) {
        c.fillStyle = lg(c, 0, Y(gy), 0, V.H, [0, '#e8f4fc', 0.12, '#c8e2f2', 0.5, '#9cc4de', 1, '#5a88aa']); c.fillRect(X(xa), Y(gy), (xb - xa) * s, V.H);
        c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = Math.max(1.5, s * 0.22); c.beginPath(); c.moveTo(X(xa), Y(gy)); c.lineTo(X(xb), Y(gy)); c.stroke();
        // 冰的裂紋、雪痕
        c.strokeStyle = 'rgba(70,120,160,.45)'; c.lineWidth = Math.max(1, s * 0.08);
        for (let k = 0; k < 22; k++) { let x = xa + R() * (xb - xa), y = gy - 0.3 - R() * 4; c.beginPath(); c.moveTo(X(x), Y(y)); for (let j = 0; j < 3; j++) { x += (R() - 0.5) * 3; y -= R() * 1.2; c.lineTo(X(x), Y(y)); } c.stroke(); }
        // 冰的邊：碎冰一塊一塊
        c.fillStyle = '#dceefa'; for (const ex of [xa, xb]) if (ex > V.x0 - 5 && ex < V.x1 + 5) for (let k = 0; k < 4; k++) { const x = ex + (ex === xa ? -1 : 1) * (0.6 + k * 1.1 + R() * 0.4), w = 0.6 + R() * 0.7; c.save(); c.translate(X(x), Y(gy - 0.15)); c.rotate((R() - 0.5) * 0.4); c.fillRect(-w * s / 2, -s * 0.18, w * s, s * 0.36); c.restore(); }
      }
    },
    init() { mist = []; flakes = []; const R = mkRand(345); for (let k = 0; k < 10; k++) mist.push({ x: V.x0 + R() * (V.x1 - V.x0), y: (S.lv.ground ? S.lv.ground[0][1] : 0) + 0.5 + R() * 2.5, w: 8 + R() * 10, v: 0.4 + R() * 0.6 }); },
    back(c, t, dt) {
      const s = V.s, L = S.lv.floe, gy = S.lv.ground ? S.lv.ground[0][1] : 0;
      // 湖水在冰的邊上輕輕晃
      c.strokeStyle = 'rgba(160,210,240,.5)'; c.lineWidth = Math.max(1, s * 0.12);
      for (const [xa, xb] of [[V.x0 - 6, L ? L.edge[0] : -6], [L ? L.edge[1] : 118, V.x1 + 6]]) for (let k = 0; k < 3; k++) { const y = gy - 0.4 - k * 0.9; c.beginPath(); for (let x = xa; x <= xb; x += 1) c.lineTo(X(x), Y(y + Math.sin(x * 0.7 + t * 1.6 + k) * 0.12)); c.stroke(); }
      // 冰霧
      for (const m of mist) { m.x += m.v * dt; if (m.x - m.w > V.x1 + 4) m.x = V.x0 - m.w; c.fillStyle = 'rgba(240,248,255,.22)'; c.beginPath(); c.ellipse(X(m.x), Y(m.y), m.w * s * 0.5, s * 0.9, 0, 0, TAU); c.fill(); }
    },
    front(c, t, dt) {
      const s = V.s, n = FX.low ? 12 : 30;
      while (flakes.length < n) flakes.push({ x: V.x0 + Math.random() * (V.x1 - V.x0), y: Math.random() * 60, v: 1 + Math.random() * 1.5, r: 0.06 + Math.random() * 0.1, ph: Math.random() * TAU });
      c.fillStyle = 'rgba(255,255,255,.85)';
      for (const f of flakes) { f.y -= f.v * dt; f.x += (Math.sin(t + f.ph) * 0.4 + (S.wind || 0) * 0.3) * dt; if (f.y < -2) { f.y = 60; f.x = V.x0 + Math.random() * (V.x1 - V.x0); } c.beginPath(); c.arc(X(f.x), Y(f.y), Math.max(1, f.r * s), 0, TAU); c.fill(); }
    }
  };
})();
