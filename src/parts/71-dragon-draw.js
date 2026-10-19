/* ===== 71-dragon-draw: 第三十六關「地龍」怎麼畫 —— 預告的裂紋、紅條，地龍從底下鑽出來、整條吞城的樣子（模擬在 54-dragon） ===== */
// 地龍的頭（從地底冒出來的那一段）：一截龍身、張著嘴的頭；k 0..1 是冒出來多少，open 嘴張多大，dir 頭朝哪邊
function drawDragonHead(c, x, y, sc, k, open, dir, t) {
  const s = V.s * sc;
  c.save(); c.translate(X(x), Y(y)); c.scale(dir, 1);
  const h = 7 * k;
  c.lineCap = 'round'; c.strokeStyle = '#5a3a14'; c.lineWidth = s * 2.6; c.beginPath(); c.moveTo(0, s * 2); c.quadraticCurveTo(-s * 1.2, -s * h * 0.5, s * 0.6, -s * h); c.stroke();
  c.strokeStyle = '#b8823a'; c.lineWidth = s * 2.1; c.stroke();
  c.strokeStyle = 'rgba(70,40,10,.6)'; c.lineWidth = Math.max(1, s * 0.14); for (let j = 1; j < 5; j++) { const yy = -s * h * j / 5; c.beginPath(); c.arc(-s * 0.4 * Math.sin(j), yy, s * 0.8, 0.3, 2.8); c.stroke(); }
  c.translate(s * 0.6, -s * h); c.rotate(-0.5 + open * 0.2);
  c.fillStyle = '#b07a30'; c.strokeStyle = '#3a2408'; c.lineWidth = Math.max(1, s * 0.12);
  c.beginPath(); c.moveTo(-s * 1.2, -s * 0.2); c.lineTo(s * 3.2, -s * 0.8 - open * s * 0.9); c.lineTo(s * 3.4, -s * 0.2 - open * s * 0.6); c.lineTo(-s * 0.4, s * 0.5); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-s * 1.2, s * 0.4); c.lineTo(s * 3, s * 0.6 + open * s * 1.1); c.lineTo(s * 2.6, s * 1.1 + open * s * 1.1); c.lineTo(-s * 0.6, s * 1.2); c.closePath(); c.fillStyle = '#8a5a20'; c.fill(); c.stroke();
  c.fillStyle = '#ff6a2a'; c.beginPath(); c.moveTo(-s * 0.2, s * 0.4); c.lineTo(s * 2.8, -s * 0.2 - open * s * 0.4); c.lineTo(s * 2.6, s * 0.6 + open * s * 0.9); c.closePath(); c.fill();
  c.fillStyle = '#ffb030'; c.beginPath(); c.ellipse(s * 0.4, -s * 0.5, s * 0.42, s * 0.26, -0.2, 0, TAU); c.fill();
  c.strokeStyle = '#e8dcc0'; c.lineWidth = Math.max(1.5, s * 0.22); c.beginPath(); c.moveTo(-s * 0.6, -s * 0.6); c.quadraticCurveTo(-s * 1.6, -s * 2, -s * 0.9, -s * 2.9); c.moveTo(0, -s * 0.8); c.quadraticCurveTo(-s * 0.3, -s * 2.1, s * 0.6, -s * 2.7); c.stroke();
  c.strokeStyle = '#e8b050'; c.lineWidth = Math.max(1, s * 0.12); c.beginPath(); c.moveTo(s * 2.8, -s * 0.2); c.bezierCurveTo(s * 3.6, s * 0.6 + Math.sin(t * 6) * s * 0.3, s * 3.2, s * 1.6, s * 4, s * 2); c.stroke();
  c.restore();
}
function drawDragon(c, t) {
  const D = S.dragon, s = V.s; if (!D) return;
  const M = D.mark, pul = 0.55 + 0.45 * Math.sin(t * 7);
  if (M && M.t === 'burrow') {
    // 鑽地突襲的預告：地面上一圈紅圈，裂紋從圈心往外裂，越接近開火裂得越開
    const gy = soilY(M.x), R = M.r;
    c.strokeStyle = 'rgba(255,70,40,' + (0.75 * pul).toFixed(3) + ')'; c.lineWidth = Math.max(1.5, s * 0.2); c.setLineDash([s * 0.6, s * 0.4]);
    c.beginPath(); c.ellipse(X(M.x), Y(gy), R * s, R * s * 0.32, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(40,14,4,.85)'; c.lineWidth = Math.max(1.2, s * 0.14); const Rr = mkRand(91 + (M.x * 10 | 0));
    for (let k = 0; k < 7; k++) { let x = M.x, y = gy; const a = (k / 7) * Math.PI + Rr() * 0.3; c.beginPath(); c.moveTo(X(x), Y(y)); for (let j = 0; j < 4; j++) { x += Math.cos(a) * R * 0.25 * (Rr() < 0.5 ? 1 : -1); y -= Rr() * 0.6; c.lineTo(X(x), Y(y)); } c.stroke(); }
    c.fillStyle = 'rgba(255,120,40,' + (0.35 * pul).toFixed(3) + ')'; c.beginPath(); c.ellipse(X(M.x), Y(gy - 0.2), R * s * 0.45, s * 0.35, 0, 0, TAU); c.fill();
  } else if (M && M.t === 'swallow') {
    // 吞城的預告：你城上直直一整條紅色（從地底一路到城頂）
    c.fillStyle = 'rgba(255,60,40,' + (0.16 + 0.12 * pul).toFixed(3) + ')'; c.fillRect(X(M.x - M.hw), Y(M.y1 + 1), M.hw * 2 * s, (M.y1 + 1 - (M.y0 - 2)) * s);
    c.strokeStyle = 'rgba(255,80,60,' + (0.8 * pul).toFixed(3) + ')'; c.lineWidth = Math.max(1.5, s * 0.16); c.setLineDash([s * 0.7, s * 0.5]);
    c.beginPath(); c.moveTo(X(M.x - M.hw), Y(M.y0 - 2)); c.lineTo(X(M.x - M.hw), Y(M.y1 + 1)); c.moveTo(X(M.x + M.hw), Y(M.y0 - 2)); c.lineTo(X(M.x + M.hw), Y(M.y1 + 1)); c.stroke(); c.setLineDash([]);
  } else if (M && M.t === 'quake') {
    // 地動山搖的預告：你城底下的地面一道道波紋
    const st = S.st[0]; c.strokeStyle = 'rgba(255,90,50,' + (0.6 * pul).toFixed(3) + ')'; c.lineWidth = Math.max(1.2, s * 0.14);
    for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = st.x0 - 3; x <= st.x1 + 3; x += 0.6) c.lineTo(X(x), Y(soilY(x) - 0.4 - k * 0.7 + Math.sin(x * 0.9 + t * 8 + k) * 0.18)); c.stroke(); }
  }
  // 鑽出來、吞城：龍頭從地底冒出來再縮回去
  const W = D.show;
  if (W) {
    const f = W.a / W.T, k = f < 0.3 ? smooth(f / 0.3) : f > 0.7 ? smooth((1 - f) / 0.3) : 1;
    if (W.t === 'burrow') drawDragonHead(c, W.x, W.y - 1.2, 1.25, k, 0.6 + 0.4 * Math.sin(W.a * 9), -1, t);
    else { c.save(); c.globalAlpha = 0.95; drawDragonHead(c, W.x, W.y - 2, 2.2, k * (W.h / 14 + 0.6), 1, -1, t); c.restore(); }
  }
}
