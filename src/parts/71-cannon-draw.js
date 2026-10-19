/* ===== 71-cannon-draw: 第三十五關「神威大砲」怎麼畫 —— 石台上的神威大砲、誰佔住了石台、大砲裝填了沒、鐵盾牌（模擬在 54-cannon） ===== */
function drawCannon(c, t) {
  const C = S.cannon, s = V.s, px = C.x, py = C.y + SW_PIVOT, held = mesaHeld();
  // 台頂上算「佔住」的範圍：兩頭各一根小木樁，中間一條淡淡的虛線
  c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = Math.max(1, s * 0.1); c.setLineDash([s * 0.6, s * 0.5]);
  c.beginPath(); c.moveTo(X(C.x - C.hw), Y(C.y + 0.15)); c.lineTo(X(C.x + C.hw), Y(C.y + 0.15)); c.stroke(); c.setLineDash([]);
  for (const x of [C.x - C.hw, C.x + C.hw]) { c.fillStyle = '#6a4a26'; c.fillRect(X(x) - s * 0.12, Y(C.y + 1.1), s * 0.24, s * 1.1); }
  // 砲架：兩個大木輪、一副木架
  c.fillStyle = '#5a3a1e'; c.strokeStyle = '#2a1a0c'; c.lineWidth = Math.max(1, s * 0.1);
  c.beginPath(); c.moveTo(X(px - 3.2), Y(C.y + 1.2)); c.lineTo(X(px - 0.6), Y(py + 0.5)); c.lineTo(X(px + 0.6), Y(py + 0.5)); c.lineTo(X(px + 3.2), Y(C.y + 1.2)); c.closePath(); c.fill(); c.stroke();
  for (const dx of [-2.3, 2.3]) {
    c.beginPath(); c.arc(X(px + dx), Y(C.y + 1.5), s * 1.5, 0, TAU); c.fillStyle = '#6a4626'; c.fill(); c.strokeStyle = '#2a1a0c'; c.stroke();
    c.strokeStyle = '#3a2410'; c.lineWidth = Math.max(1, s * 0.14); c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; c.moveTo(X(px + dx) + Math.cos(a) * s * 1.4, Y(C.y + 1.5) + Math.sin(a) * s * 1.4); c.lineTo(X(px + dx) - Math.cos(a) * s * 1.4, Y(C.y + 1.5) - Math.sin(a) * s * 1.4); } c.stroke();
    c.strokeStyle = '#c8a050'; c.lineWidth = Math.max(1.5, s * 0.16); c.beginPath(); c.arc(X(px + dx), Y(C.y + 1.5), s * 1.5, 0, TAU); c.stroke();
    c.beginPath(); c.arc(X(px + dx), Y(C.y + 1.5), s * 0.35, 0, TAU); c.fillStyle = '#c8a050'; c.fill(); c.strokeStyle = '#2a1a0c'; c.lineWidth = Math.max(1, s * 0.1);
  }
  // 砲身：青銅，一圈一圈的箍，砲口一圈獸頭紋；開過砲往後一縮
  c.save(); c.translate(X(px), Y(py)); c.rotate(-C.ang); c.translate(-C.recoil * s * 0.9, 0);
  const L = SW_LEN * s, r0 = s * 1.25, r1 = s * 0.9;
  c.beginPath(); c.moveTo(-s * 1.4, -r0); c.lineTo(L, -r1); c.lineTo(L, r1); c.lineTo(-s * 1.4, r0); c.closePath();
  c.fillStyle = lg(c, 0, -r0, 0, r0, [0, '#f0d08a', 0.35, '#c89a48', 0.75, '#8a6424', 1, '#5a3e14']); c.fill(); c.strokeStyle = '#3a2408'; c.lineWidth = Math.max(1.2, s * 0.12); c.stroke();
  c.beginPath(); c.arc(-s * 1.4, 0, r0, Math.PI / 2, Math.PI * 1.5); c.fill(); c.stroke();
  c.strokeStyle = '#5a3e14'; c.lineWidth = Math.max(1.5, s * 0.2); for (const k of [0.15, 0.45, 0.75]) { const x = L * k, r = r0 + (r1 - r0) * k; c.beginPath(); c.moveTo(x, -r - s * 0.08); c.lineTo(x, r + s * 0.08); c.stroke(); }
  c.fillStyle = '#c89a48'; rrect(c, L - s * 0.5, -r1 - s * 0.25, s * 0.7, (r1 + s * 0.25) * 2, s * 0.15); c.fill(); c.stroke();
  c.fillStyle = '#14100a'; c.beginPath(); c.ellipse(L + s * 0.2, 0, s * 0.12, r1 * 0.7, 0, 0, TAU); c.fill();
  // 裝填了：尾巴的引信冒火星
  if (C.load >= 0) { const f = 0.6 + 0.4 * Math.sin(t * 14); c.fillStyle = 'rgba(255,200,90,' + f.toFixed(3) + ')'; c.beginPath(); c.arc(-s * 2.2, -r0 * 0.4, s * (0.25 + 0.12 * f), 0, TAU); c.fill(); }
  if (C.flash > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,220,140,' + (C.flash * 0.8).toFixed(3) + ')'; c.beginPath(); c.arc(L + s * 1.2, 0, s * (1.6 + (1 - C.flash) * 2), 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; }
  c.restore();
  // 砲架上的小旗：誰佔住了石台（藍：我方、紅：敵軍、白：兩邊都有人或沒人）
  const fx = px, fy = C.y + 6.2, col = held === 0 ? '#3d86ff' : held === 1 ? '#e8402e' : '#e8e4da';
  c.strokeStyle = '#3a2410'; c.lineWidth = Math.max(1, s * 0.12); c.beginPath(); c.moveTo(X(fx), Y(C.y + 1.6)); c.lineTo(X(fx), Y(fy + 1.8)); c.stroke();
  const wv = Math.sin(t * 3) * 0.15; c.fillStyle = col; c.beginPath(); c.moveTo(X(fx), Y(fy + 1.8)); c.quadraticCurveTo(X(fx + 1.1), Y(fy + 1.8 + wv), X(fx + 2.2), Y(fy + 1.5)); c.lineTo(X(fx), Y(fy + 0.9)); c.closePath(); c.fill();
  // 裝填了：大砲上面一行字（往要打的那一邊）
  if (C.load >= 0) {
    const fz = Math.max(13, s * 1.45), pul = 0.75 + 0.25 * Math.sin(t * 6); c.font = F_ZH.replace('1px', fz + 'px'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const txt = C.load === 0 ? '神威大砲 → 敵城' : '← 神威大砲對準你', tx = X(C.x), ty = Y(C.y + 10.6);
    c.lineWidth = Math.max(3, fz * 0.24); c.strokeStyle = 'rgba(20,14,8,.8)'; c.strokeText(txt, tx, ty); c.fillStyle = C.load === 0 ? 'rgba(170,210,255,' + pul.toFixed(3) + ')' : 'rgba(255,130,110,' + pul.toFixed(3) + ')'; c.fillText(txt, tx, ty);
  }
}
// 盾衛立下的鐵盾牌：照磚的位置畫一面盾（邊框分敵我、中間一個銅獸面）
function drawPavises(c, t) {
  const s = V.s;
  for (const b of S.rubble.blocks) {
    if (!b.pavise || b.dead || !b.body) continue;
    const p = b.body.getPosition(), a = b.body.getAngle(), w = b.w * s, h = b.h * s;
    c.save(); c.translate(X(p.x), Y(p.y)); c.rotate(-a);
    rrect(c, -w / 2, -h / 2, w, h, s * 0.12); c.fillStyle = lg(c, -w / 2, 0, w / 2, 0, [0, '#8a909a', 0.5, '#d4d8e0', 1, '#5e646e']); c.fill();
    c.strokeStyle = b.pvSide ? '#c0302a' : '#2a6ad8'; c.lineWidth = Math.max(1.5, s * 0.14); c.strokeRect(-w / 2 + s * 0.1, -h / 2 + s * 0.1, w - s * 0.2, h - s * 0.2);
    c.beginPath(); c.arc(0, 0, Math.min(w, h) * 0.32, 0, TAU); c.fillStyle = '#c8a050'; c.fill(); c.strokeStyle = '#3a2a10'; c.lineWidth = Math.max(1, s * 0.07); c.stroke();
    const k = 1 - b.hp / b.hm; if (k > 0.3) { c.strokeStyle = 'rgba(30,30,36,.8)'; c.lineWidth = Math.max(1, s * 0.07); c.beginPath(); c.moveTo(-w * 0.3, -h * 0.3); c.lineTo(w * 0.1, -h * 0.05); c.lineTo(-w * 0.15, h * 0.25); c.stroke(); }
    c.restore();
  }
}
