/* ===== 36-scene-mesa: 第三十五關「神威大砲」— 黃昏的古戰場。紫紅的天、一輪大夕陽，遠處一層層的山和一座城關的剪影，
   近處是乾黃的草原；中間一座方方的石台（岩層一道一道），台頂上架著神威大砲。風裡飄著戰旗和一點點火星 ===== */
THEMES[34] = (function () {
  let embers = [], flags = [];
  return {
    key: 'mesa',
    build(c, W, H) {
      c.fillStyle = lg(c, 0, Y(80), 0, Y(0), [0, '#2a2048', 0.4, '#7a3a5a', 0.75, '#d86a48', 1, '#f8b060']); c.fillRect(0, 0, W, H);
      const R = mkRand(3535), s = V.s;
      const sx = X(MID), sy = Y(12); c.fillStyle = rg(c, sx, sy, 0, s * 30, [0, 'rgba(255,236,190,1)', 0.08, 'rgba(255,200,130,.9)', 0.35, 'rgba(255,140,90,.3)', 1, 'rgba(255,120,80,0)']); c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,224,170,.95)'; c.beginPath(); c.arc(sx, sy, s * 5.5, 0, TAU); c.fill();
      const f1 = ridgeFn(R, 0.04), f2 = ridgeFn(R, 0.07);
      ridge(c, f1, 16, 8, '#6a3a5a', 1.2);
      // 遠處城關的剪影：一段城牆、兩座城樓
      c.fillStyle = 'rgba(70,34,56,.95)'; const gx = MID + 22; c.fillRect(X(gx - 14), Y(19), s * 28, s * 4); for (const dx of [-10, 6]) { c.fillRect(X(gx + dx), Y(25), s * 5, s * 6); c.beginPath(); c.moveTo(X(gx + dx - 1), Y(25)); c.lineTo(X(gx + dx + 2.5), Y(27.5)); c.lineTo(X(gx + dx + 6), Y(25)); c.closePath(); c.fill(); }
      for (let x = gx - 14; x < gx + 14; x += 1.2) c.fillRect(X(x), Y(19.8), s * 0.6, s * 0.8);
      ridge(c, f2, 6, 4, '#4a2a3e', 1.2);
    },
    terrain(c) {
      const s = V.s, R = mkRand(353), C = S.lv.cannon;
      solidGround(c, { fill: lg(c, 0, Y(0), 0, V.H, [0, '#a08a52', 0.3, '#7a6438', 1, '#3a2c18']), band: '#c8b06a', bandH: 0.35, edge: '#3a2c18', edgeW: 0.22 });
      // 石台：兩邊陡壁上一道一道的岩層、台頂一層青石
      if (C) {
        const top = C.y, xa = C.x - 8.5, xb = C.x + 8.5;
        c.save(); c.beginPath(); traceGround(c, xa - 4, xb + 4, 0, true); c.lineTo(X(xb + 4), Y(-1)); c.lineTo(X(xa - 4), Y(-1)); c.closePath(); c.clip();
        c.fillStyle = lg(c, 0, Y(top), 0, Y(0), [0, '#8a7a6a', 0.5, '#6a5a4a', 1, '#4a3a2c']); c.fillRect(X(xa - 4), Y(top + 0.2), (xb - xa + 8) * s, (top + 1.2) * s);
        c.strokeStyle = 'rgba(40,28,18,.45)'; c.lineWidth = Math.max(1, s * 0.12); for (let y = 1; y < top; y += 1.4) { c.beginPath(); c.moveTo(X(xa - 4), Y(y + R() * 0.3)); c.lineTo(X(xb + 4), Y(y + R() * 0.3)); c.stroke(); }
        c.strokeStyle = 'rgba(30,20,12,.35)'; for (let k = 0; k < 14; k++) { const x = xa - 3 + R() * (xb - xa + 6), y = R() * top; c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x + (R() - 0.5)), Y(y - 1 - R())); c.stroke(); }
        c.restore();
        c.fillStyle = '#8e9488'; c.fillRect(X(xa + 1), Y(top + 0.05), (xb - xa - 2) * s, s * 0.35);
        c.fillStyle = 'rgba(255,230,180,.25)'; c.fillRect(X(xa + 1), Y(top + 0.05), (xb - xa - 2) * s, s * 0.1);
      }
      // 草原上的乾草、碎石
      c.strokeStyle = 'rgba(70,52,24,.55)'; c.lineWidth = Math.max(1, s * 0.08);
      for (let k = 0; k < 90; k++) { const x = V.x0 + R() * (V.x1 - V.x0), y = groundYRaw(x); if (C && Math.abs(x - C.x) < 12) continue; c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x + (R() - 0.5) * 0.6), Y(y + 0.4 + R() * 0.5)); c.stroke(); }
    },
    init() { embers = []; flags = []; const R = mkRand(355); for (let k = 0; k < 5; k++) flags.push({ x: V.x0 + 4 + k * (V.x1 - V.x0 - 8) / 4 + (R() - 0.5) * 4, y: 13 + R() * 4, ph: R() * TAU }); },
    back(c, t, dt) {
      const s = V.s;
      // 遠處山上的戰旗：在風裡飄
      for (const f of flags) { const x = X(f.x), y = Y(f.y); c.strokeStyle = 'rgba(60,30,40,.8)'; c.lineWidth = Math.max(1, s * 0.1); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 2.6); c.stroke(); const w = Math.sin(t * 2.5 + f.ph) * s * 0.3; c.fillStyle = 'rgba(150,40,40,.7)'; c.beginPath(); c.moveTo(x, y - s * 2.6); c.quadraticCurveTo(x + s * 0.8, y - s * 2.4 + w, x + s * 1.6, y - s * 2.2); c.lineTo(x, y - s * 1.8); c.closePath(); c.fill(); }
    },
    front(c, t, dt) {
      const s = V.s, n = FX.low ? 8 : 20;
      while (embers.length < n) embers.push({ x: V.x0 + Math.random() * (V.x1 - V.x0), y: Math.random() * 30, v: 0.6 + Math.random(), ph: Math.random() * TAU, r: 0.05 + Math.random() * 0.08 });
      c.globalCompositeOperation = 'lighter';
      for (const e of embers) { e.y += e.v * dt; e.x += (Math.sin(t + e.ph) * 0.4 + (S.wind || 0) * 0.3) * dt; if (e.y > 34) { e.y = 0; e.x = V.x0 + Math.random() * (V.x1 - V.x0); } c.fillStyle = 'rgba(255,170,90,' + (0.5 + 0.4 * Math.sin(t * 3 + e.ph)).toFixed(3) + ')'; c.beginPath(); c.arc(X(e.x), Y(e.y), Math.max(1, e.r * s), 0, TAU); c.fill(); }
      c.globalCompositeOperation = 'source-over';
    }
  };
})();
