/* ===== 71-deep-draw: 第三十二關「海底龍宮」怎麼畫 —— 水雷、浮囊（模擬在 54-deep） ===== */
// 水雷：一顆黑鐵球、一圈觸角，腰上一道分敵我的色帶，頂上一顆一閃一閃的小燈（停著的時候閃得慢，往上浮的時候閃得快）
function drawMine(c, o, t) {
  const s = V.s, x = X(o.x), y = Y(o.y + 0.55), r = s * 0.85, up = o.rest <= 0;
  c.save(); c.translate(x, y);
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.55; const gs = glowSprite(o.side === 0 ? C_SKY : C_PINK), gr = r * 2.6; c.drawImage(gs, -gr, -gr, gr * 2, gr * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.rotate(Math.sin(t * 2 + o.x) * 0.15);
  c.strokeStyle = '#1a1e26'; c.lineWidth = Math.max(1, s * 0.12); c.beginPath();
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); c.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); } c.stroke();
  c.fillStyle = '#3a3f4a'; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45, s * 0.1, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = rg(c, -r * 0.35, -r * 0.35, r * 0.1, r * 1.1, [0, '#7a808c', 0.5, '#3a3f4a', 1, '#14171c']); c.fill();
  c.fillStyle = o.side === 0 ? '#3d86ff' : '#e8402e'; c.fillRect(-r, -r * 0.14, r * 2, r * 0.28);
  const bl = (Math.sin(t * (up ? 14 : 4)) + 1) / 2; c.fillStyle = 'rgba(255,' + (up ? 90 : 220) + ',70,' + (0.55 + 0.45 * bl).toFixed(2) + ')'; c.beginPath(); c.arc(0, -r * 0.95, s * 0.24, 0, TAU); c.fill();
  c.strokeStyle = o.side === 0 ? 'rgba(120,190,255,.9)' : 'rgba(255,130,120,.9)'; c.lineWidth = Math.max(1, s * 0.1); c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.stroke();
  c.restore();
}
// 浮囊：一個鼓鼓的帆布氣囊（越拔越鼓），一條繩子綁在下面那塊磚、那個兵身上
function drawFloat(c, o, t) {
  const s = V.s, k = clamp((S.time - o.t0) / 0.3, 0, 1), x = X(o.x), y = Y(o.y + 1.6 + 1.2 * k), rx = s * (0.7 + 0.5 * k), ry = s * (0.9 + 0.6 * k);
  c.strokeStyle = '#6a5030'; c.lineWidth = Math.max(1, s * 0.1); c.beginPath(); c.moveTo(X(o.x), Y(o.y)); c.lineTo(x, y + ry * 0.9); c.stroke();
  c.save(); c.translate(x, y + Math.sin(t * 5) * s * 0.08);
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fillStyle = rg(c, -rx * 0.4, -ry * 0.4, rx * 0.1, ry * 1.2, [0, '#fff4d8', 0.5, o.side === 0 ? '#e8c070' : '#e89a70', 1, o.side === 0 ? '#9a6a28' : '#9a4a28']); c.fill();
  c.strokeStyle = 'rgba(80,50,20,.7)'; c.lineWidth = Math.max(1, s * 0.08); c.stroke();
  c.beginPath(); c.moveTo(-rx * 0.95, 0); c.quadraticCurveTo(0, ry * 0.35, rx * 0.95, 0); c.moveTo(0, -ry); c.lineTo(0, ry); c.stroke();
  c.restore();
}
function drawDeepObjs(c, t) {
  for (const o of S.objs) { if (o.t === 'mine') drawMine(c, o, t); else if (o.t === 'float') drawFloat(c, o, t); }
}
