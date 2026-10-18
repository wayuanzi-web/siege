/* ===== 36-scene-wall: 第三十三關「雙城齊發」— 夕陽下的長城。遠處一層一層的山，長城順著稜線蜿蜒，一座座烽火台冒著狼煙；
   近處是長城腳下的草坡、碎石；兩座關樓隔著一段打不壞的城牆對峙 ===== */
THEMES[32] = (function () {
  let smokes = [], birds = [];
  // 沿著一條稜線畫長城（城牆兩條線、垛口一格一格）
  function wallOn(c, fn, yb, amp, x0, x1, col, h) {
    const s = V.s; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(1, s * h * 0.5);
    c.beginPath(); for (let x = x0; x <= x1; x += 1) { const y = yb + amp * fn(x) + h; if (x === x0) c.moveTo(X(x), Y(y)); else c.lineTo(X(x), Y(y)); } c.stroke();
    for (let x = x0; x <= x1; x += 1.4) { const y = yb + amp * fn(x) + h; c.fillRect(X(x), Y(y + h * 0.9), s * 0.55, s * h * 0.6); }
  }
  return {
    key: 'wall',
    build(c, W, H) {
      c.fillStyle = lg(c, 0, Y(80), 0, Y(0), [0, '#4a3a6a', 0.35, '#c06a5a', 0.7, '#f4a860', 1, '#ffd890']); c.fillRect(0, 0, W, H);
      const R = mkRand(3333), s = V.s;
      const sx = X(MID - 4), sy = Y(14); c.fillStyle = rg(c, sx, sy, 0, s * 28, [0, 'rgba(255,244,200,1)', 0.07, 'rgba(255,220,150,.9)', 0.35, 'rgba(255,170,100,.3)', 1, 'rgba(255,150,90,0)']); c.fillRect(0, 0, W, H);
      const f1 = ridgeFn(R, 0.03), f2 = ridgeFn(R, 0.05), f3 = ridgeFn(R, 0.08);
      ridge(c, f1, 20, 7, '#8a5a6a', 1.2); wallOn(c, f1, 20, 7, V.x0 - 4, V.x1 + 4, 'rgba(110,60,70,.9)', 0.6);
      this.towers = [];
      for (let k = 0; k < 5; k++) { const x = V.x0 + 8 + k * (V.x1 - V.x0 - 16) / 4 + (R() - 0.5) * 6, y = 20 + 7 * f1(x) + 0.6; c.fillStyle = 'rgba(110,60,70,.95)'; c.fillRect(X(x - 1.1), Y(y + 3.2), s * 2.2, s * 3.2); for (let j = 0; j < 3; j++) c.fillRect(X(x - 1.1 + j * 0.8), Y(y + 3.8), s * 0.5, s * 0.6); this.towers.push([x, y + 3.8]); }
      ridge(c, f2, 11, 5, '#6a4a5a', 1.2); wallOn(c, f2, 11, 5, V.x0 - 4, V.x1 + 4, 'rgba(84,52,62,.95)', 0.8);
      ridge(c, f3, 3, 2.4, '#5a6a4a', 1.2);
    },
    terrain(c) {
      const s = V.s, R = mkRand(334);
      solidGround(c, { fill: lg(c, 0, Y(0), 0, V.H, [0, '#7a8a5a', 0.3, '#5a6a42', 1, '#2a3220']), band: '#9aaa6a', bandH: 0.4, edge: '#2a3220', edgeW: 0.25 });
      c.fillStyle = '#8a8a7a'; for (let k = 0; k < 40; k++) { const x = V.x0 + R() * (V.x1 - V.x0), y = -0.4 - R() * 5; c.beginPath(); c.ellipse(X(x), Y(y), s * (0.15 + R() * 0.25), s * (0.1 + R() * 0.15), 0, 0, TAU); c.fill(); }
    },
    init() { smokes = []; birds = []; const R = mkRand(335); for (let k = 0; k < 4; k++) birds.push({ x: V.x0 + R() * (V.x1 - V.x0), y: 40 + R() * 14, v: 3 + R() * 2, ph: R() * TAU }); },
    back(c, t, dt) {
      const s = V.s;
      // 烽火台的狼煙：一柱一柱往上飄，被風吹歪
      for (const [x, y] of (this.towers || [])) if (smokes.length < 60 && Math.random() < dt * 3) smokes.push({ x, y, a: 0, life: 5 + Math.random() * 3, r: 0.5 });
      for (let i = smokes.length - 1; i >= 0; i--) { const p = smokes[i]; p.a += dt; p.y += dt * 2.2; p.x += dt * (0.6 + (S.wind || 0) * 0.35); p.r += dt * 0.35; if (p.a > p.life) { smokes.splice(i, 1); continue; } c.fillStyle = 'rgba(70,50,60,' + (0.4 * (1 - p.a / p.life)).toFixed(3) + ')'; c.beginPath(); c.arc(X(p.x), Y(p.y), p.r * s, 0, TAU); c.fill(); }
      // 歸鳥
      c.strokeStyle = 'rgba(40,24,30,.7)'; c.lineWidth = Math.max(1, s * 0.12);
      for (const b of birds) { b.x += b.v * dt; if (b.x > V.x1 + 4) b.x = V.x0 - 4; const x = X(b.x), y = Y(b.y + Math.sin(t + b.ph) * 0.6), f = Math.sin(t * 7 + b.ph) * 0.3; c.beginPath(); c.moveTo(x - s * 0.8, y - s * (0.2 + f)); c.quadraticCurveTo(x - s * 0.3, y - s * 0.35, x, y); c.quadraticCurveTo(x + s * 0.3, y - s * 0.35, x + s * 0.8, y - s * (0.2 + f)); c.stroke(); }
    },
    front() {}
  };
})();
