/* ===== 71-simul-draw: 第三十三關「雙城齊發」怎麼畫 —— 煙幕（模擬在 54-simul） ===== */
// 一團煙幕：一堆灰白的圓疊起來，慢慢翻滾；剛冒出來的時候從小變大
function drawSmoke(c, o, t) {
  const s = V.s, k = clamp((S.time - o.t0) / 0.8, 0, 1), R = o.r * (0.45 + 0.55 * smooth(k)), n = FX.low ? 7 : 12;
  for (let j = 0; j < n; j++) {
    const a = j / n * TAU + t * 0.15 * (j & 1 ? 1 : -1), d = R * (0.25 + 0.5 * ((j * 37 % 10) / 10)), x = X(o.x + Math.cos(a) * d), y = Y(o.y + Math.sin(a) * d * 0.6), r = s * R * (0.42 + 0.12 * Math.sin(t * 0.8 + j));
    c.fillStyle = j & 1 ? 'rgba(224,224,228,.42)' : 'rgba(196,198,206,.4)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
}
function drawSmokes(c, t) { for (const o of S.objs) if (o.t === 'smoke') drawSmoke(c, o, t); }
