/* ===== 36-scene-deep: 第三十二關「海底龍宮」— 海底。上面透下來一道道光，越深越暗；遠處一座龍宮的剪影（重簷、發光的大珍珠），
   一艘沉船、幾座岩拱；海床是細沙，散著貝殼、海星，兩邊長著珊瑚和一叢叢搖擺的海帶；魚群游過，氣泡往上冒。
   上下兩層的海流：水裡一道道細細的流紋，照那一層的方向流（54-deep）；最前面一層淡淡的水色和波光 ===== */
THEMES[31] = (function () {
  let fish = [], streaks = [], bubbles = [];
  const KELP = [];
  return {
    key: 'deep',
    build(c, W, H) {
      c.fillStyle = lg(c, 0, 0, 0, H, [0, '#3fb0c8', 0.35, '#1c7896', 0.7, '#0e4a6e', 1, '#082c48']); c.fillRect(0, 0, W, H);
      const R = mkRand(3232), s = V.s;
      // 遠處的岩拱、海底山
      ridge(c, ridgeFn(R, 0.04), 12, 6, 'rgba(10,50,80,.55)', 1.4);
      c.fillStyle = 'rgba(10,46,74,.6)'; for (const [x, w, h] of [[V.x0 + 10, 9, 18], [V.x1 - 14, 11, 14]]) { c.beginPath(); c.moveTo(X(x - w), Y(0)); c.quadraticCurveTo(X(x - w * 0.9), Y(h), X(x), Y(h)); c.quadraticCurveTo(X(x + w * 0.9), Y(h), X(x + w), Y(0)); c.lineTo(X(x + w * 0.55), Y(0)); c.quadraticCurveTo(X(x), Y(h * 0.7), X(x - w * 0.55), Y(0)); c.closePath(); c.fill(); }
      // 龍宮的剪影：三層重簷、兩側塔樓，簷角往上翹
      { const cx = MID + 4, base = 4, col = 'rgba(14,60,92,.75)'; c.fillStyle = col;
        const tier = (y, w, h) => { c.fillRect(X(cx - w * 0.38), Y(y + h), w * 0.76 * s, h * s); c.beginPath(); c.moveTo(X(cx - w / 2 - 1), Y(y + h + 0.3)); c.quadraticCurveTo(X(cx - w / 2), Y(y + h + 1.2), X(cx - w * 0.3), Y(y + h + 1.6)); c.lineTo(X(cx + w * 0.3), Y(y + h + 1.6)); c.quadraticCurveTo(X(cx + w / 2), Y(y + h + 1.2), X(cx + w / 2 + 1), Y(y + h + 0.3)); c.closePath(); c.fill(); };
        tier(base, 22, 6); tier(base + 7.6, 16, 5); tier(base + 14.2, 10, 4);
        for (const dx of [-17, 17]) { c.fillRect(X(cx + dx - 1.6), Y(base + 13), 3.2 * s, 13 * s); c.beginPath(); c.moveTo(X(cx + dx - 2.6), Y(base + 13)); c.lineTo(X(cx + dx), Y(base + 16)); c.lineTo(X(cx + dx + 2.6), Y(base + 13)); c.closePath(); c.fill(); }
        c.fillStyle = rg(c, X(cx), Y(base + 21.5), 0, s * 4, [0, 'rgba(255,250,230,.95)', 0.25, 'rgba(200,250,255,.6)', 1, 'rgba(160,230,255,0)']); c.beginPath(); c.arc(X(cx), Y(base + 21.5), s * 4, 0, TAU); c.fill(); }
      // 沉船（歪在左邊的海床上）
      { const x = V.x0 + 26, y = 1.2; c.save(); c.translate(X(x), Y(y)); c.rotate(-0.18); c.fillStyle = 'rgba(16,50,70,.75)'; c.beginPath(); c.moveTo(-s * 9, 0); c.quadraticCurveTo(-s * 8, s * 2.6, -s * 2, s * 3); c.lineTo(s * 8, s * 2.6); c.quadraticCurveTo(s * 10, s * 0.5, s * 9, -s * 0.4); c.closePath(); c.fill(); c.fillRect(-s * 0.3, -s * 10, s * 0.6, s * 10); c.fillRect(-s * 3.5, -s * 7.5, s * 7, s * 0.4); c.restore(); }
      // 從上面透下來的光（靜態那一層：幾道很淡的斜光）
      c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 6; k++) { const x = V.x0 + 8 + k * (V.x1 - V.x0 - 16) / 5 + (R() - 0.5) * 8, w = 3 + R() * 4; c.fillStyle = lg(c, 0, 0, 0, Y(0), [0, 'rgba(200,250,255,.18)', 1, 'rgba(200,250,255,0)']); c.beginPath(); c.moveTo(X(x - w), 0); c.lineTo(X(x + w), 0); c.lineTo(X(x + w * 2.4 + 6), Y(0)); c.lineTo(X(x + w * 0.6 + 6), Y(0)); c.closePath(); c.fill(); }
      c.globalCompositeOperation = 'source-over';
    },
    terrain(c) {
      const s = V.s, R = mkRand(323);
      solidGround(c, { fill: lg(c, 0, Y(0), 0, V.H, [0, '#d8c8a0', 0.25, '#b0a078', 1, '#5a5038']), band: '#e8dcb8', bandH: 0.35, edge: '#6a5a3a', edgeW: 0.2 });
      // 沙紋、貝殼、海星
      c.strokeStyle = 'rgba(120,100,60,.35)'; c.lineWidth = Math.max(1, s * 0.1);
      for (let k = 0; k < 40; k++) { const x = V.x0 + R() * (V.x1 - V.x0), y = -0.5 - R() * 7; c.beginPath(); c.moveTo(X(x - 1.2), Y(y)); c.quadraticCurveTo(X(x), Y(y + 0.25), X(x + 1.2), Y(y)); c.stroke(); }
      for (let k = 0; k < 14; k++) { const x = V.x0 + R() * (V.x1 - V.x0), y = -0.3 - R() * 1.5; if (R() < 0.5) { c.fillStyle = '#f0d0c0'; c.beginPath(); c.arc(X(x), Y(y), s * 0.35, Math.PI, 0); c.fill(); c.strokeStyle = '#a07060'; c.lineWidth = 1; c.stroke(); } else { c.fillStyle = '#e87a4a'; c.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, r = (j & 1 ? 0.16 : 0.42) * s; c.lineTo(X(x) + Math.cos(a) * r, Y(y) + Math.sin(a) * r); } c.closePath(); c.fill(); } }
      // 兩邊的珊瑚（分叉的枝、圓圓的腦珊瑚）
      for (const x of [V.x0 + 3, V.x0 + 8, MID - 13, MID + 13, V.x1 - 9, V.x1 - 3]) {
        const col = ['#ff7a8a', '#ffb05a', '#c87aff', '#ff6aa8'][(R() * 4) | 0];
        c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = s * 0.45;
        const br = (x0, y0, a, L, d) => { if (d > 3) return; const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y1)); c.stroke(); br(x1, y1, a - 0.45, L * 0.7, d + 1); br(x1, y1, a + 0.4, L * 0.7, d + 1); };
        br(x, 0, Math.PI / 2 + (R() - 0.5) * 0.3, 1.6 + R(), 0);
        c.fillStyle = '#e8a070'; c.beginPath(); c.arc(X(x + 1.8), Y(0.4), s * 0.9, Math.PI, 0); c.fill();
      }
      for (let k = 0; k < 9; k++) KELP[k] = { x: V.x0 + 4 + k * (V.x1 - V.x0 - 8) / 8 + (R() - 0.5) * 4, h: 7 + R() * 7, ph: R() * TAU };
    },
    init() {
      const R = mkRand(3233); fish = []; streaks = []; bubbles = [];
      for (let g = 0; g < 3; g++) { const n = 6 + ((R() * 5) | 0), y = 26 + R() * 24, dir = R() < 0.5 ? -1 : 1, x = V.x0 + R() * (V.x1 - V.x0); for (let k = 0; k < n; k++) fish.push({ x: x + (R() - 0.5) * 7, y: y + (R() - 0.5) * 3, dir, v: 3 + R() * 1.5, ph: R() * TAU, col: g === 0 ? '#ffd27a' : g === 1 ? '#bfe8ff' : '#ff9a7a' }); }
      for (let k = 0; k < 44; k++) streaks.push({ x: V.x0 + R() * (V.x1 - V.x0), y: 2 + R() * 50, L: 1.8 + R() * 2.4, a: 0.3 + R() * 0.25 });
    },
    back(c, t, dt) {
      const s = V.s, D = S.deep;
      // 會晃的光束
      c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) { const x = MID - 40 + k * 26 + Math.sin(t * 0.3 + k) * 4, w = 2.2 + Math.sin(t * 0.5 + k * 2) * 0.8, a = 0.07 + 0.04 * Math.sin(t * 0.7 + k); c.fillStyle = 'rgba(210,250,255,' + a.toFixed(3) + ')'; c.beginPath(); c.moveTo(X(x - w), 0); c.lineTo(X(x + w), 0); c.lineTo(X(x + w * 2 + 8), Y(0)); c.lineTo(X(x + 8), Y(0)); c.closePath(); c.fill(); }
      c.globalCompositeOperation = 'source-over';
      // 海流的流紋：上下兩層各往自己的方向流（一道道箭頭形的流紋，越強越多越亮）；兩層的交界畫一條淡淡的虛線，兩頭標著這一層往哪邊流
      if (D) {
        c.lineCap = 'round'; c.lineJoin = 'round';
        for (const p of streaks) {
          const v = p.y > D.y ? D.top : D.bot, d = Math.sign(v || 1); p.x += (v * 1.6 + (v === 0 ? 0.2 : 0)) * dt;
          if (p.x > V.x1 + 4) p.x = V.x0 - 4; if (p.x < V.x0 - 4) p.x = V.x1 + 4;
          if (Math.abs(p.y - D.y) < 1.2) continue;
          c.strokeStyle = 'rgba(210,248,255,' + (p.a * Math.min(1, Math.abs(v) / 3.5 + 0.25)).toFixed(3) + ')'; c.lineWidth = Math.max(1.2, s * 0.16);
          c.beginPath(); c.moveTo(X(p.x - d * p.L), Y(p.y)); c.lineTo(X(p.x), Y(p.y)); c.moveTo(X(p.x - d * 0.6), Y(p.y + 0.45)); c.lineTo(X(p.x), Y(p.y)); c.lineTo(X(p.x - d * 0.6), Y(p.y - 0.45)); c.stroke();
        }
        c.strokeStyle = 'rgba(210,248,255,.28)'; c.lineWidth = Math.max(1, s * 0.12); c.setLineDash([s * 1.2, s * 1.2]); c.lineDashOffset = -t * s * 2;
        c.beginPath(); c.moveTo(X(V.x0), Y(D.y)); c.lineTo(X(V.x1), Y(D.y)); c.stroke(); c.setLineDash([]);
        if (D.top || D.bot) { const fz = Math.max(10, s * 1.6); c.font = F_ZH.replace('1px', fz + 'px'); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(220,250,255,.75)';
          const tag = (v) => v === 0 ? '平靜' : (v < 0 ? '←' : '→') + Math.abs(v);
          c.fillText('上層 ' + tag(D.top), X(V.x0 + 1.5), Y(D.y + 1.3)); c.fillText('下層 ' + tag(D.bot), X(V.x0 + 1.5), Y(D.y - 1.3)); }
      }
      // 魚群
      for (const f of fish) {
        f.x += f.dir * f.v * dt; f.y += Math.sin(t * 1.3 + f.ph) * dt * 0.6; if (f.dir > 0 && f.x > V.x1 + 6) f.x = V.x0 - 6; if (f.dir < 0 && f.x < V.x0 - 6) f.x = V.x1 + 6;
        const x = X(f.x), y = Y(f.y), w = Math.sin(t * 9 + f.ph) * 0.25;
        c.fillStyle = f.col; c.globalAlpha = 0.85; c.beginPath(); c.ellipse(x, y, s * 0.55, s * 0.24, 0, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(x - f.dir * s * 0.45, y); c.lineTo(x - f.dir * s * 0.9, y - s * (0.25 + w)); c.lineTo(x - f.dir * s * 0.9, y + s * (0.25 - w)); c.closePath(); c.fill(); c.globalAlpha = 1;
      }
      // 海帶：一節一節往上，跟著水波搖
      c.lineCap = 'round';
      for (const k of KELP) {
        let x = k.x, y = 0; c.strokeStyle = 'rgba(40,120,70,.85)'; c.lineWidth = s * 0.42; c.beginPath(); c.moveTo(X(x), Y(0));
        for (let j = 1; j <= 8; j++) { const f = j / 8; x = k.x + Math.sin(t * 1.1 + k.ph + f * 2.2) * f * 1.6 + (D ? (y > D.y ? D.top : D.bot) * f * 0.25 : 0); y = k.h * f; c.lineTo(X(x), Y(y)); }
        c.stroke();
      }
    },
    front(c, t, dt) {
      const s = V.s;
      // 氣泡一串一串往上冒
      if (bubbles.length < (FX.low ? 12 : 30) && Math.random() < dt * 8) bubbles.push({ x: V.x0 + Math.random() * (V.x1 - V.x0), y: -1, r: 0.12 + Math.random() * 0.25, v: 2 + Math.random() * 3, ph: Math.random() * TAU });
      c.strokeStyle = 'rgba(230,252,255,.6)'; c.lineWidth = Math.max(1, s * 0.07);
      for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.y += b.v * dt; b.x += Math.sin(t * 3 + b.ph) * dt * 0.5; if (b.y > 66) { bubbles.splice(i, 1); continue; } c.beginPath(); c.arc(X(b.x), Y(b.y), b.r * s, 0, TAU); c.stroke(); }
      // 水色：上面亮、下面暗一點，整片罩一層（在水裡的感覺）
      c.fillStyle = lg(c, 0, 0, 0, V.H, [0, 'rgba(120,220,240,.10)', 0.6, 'rgba(20,90,130,.12)', 1, 'rgba(6,30,60,.22)']); c.fillRect(0, 0, V.W, V.H);
      // 波光：幾條細細的亮紋慢慢扭動
      if (!FX.low) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(200,250,255,.045)'; c.lineWidth = s * 0.25; for (let k = 0; k < 4; k++) { const y0 = 54 - k * 4; c.beginPath(); for (let x = V.x0; x <= V.x1; x += 3) c.lineTo(X(x), Y(y0 + Math.sin(x * 0.18 + t * 1.2 + k) * 0.6 + Math.sin(x * 0.07 - t * 0.6) * 0.9)); c.stroke(); } c.globalCompositeOperation = 'source-over'; }          // 波光只留在最上面幾條（不跟流紋搶）
    }
  };
})();
