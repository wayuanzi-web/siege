/* ===== 71-floe-draw: 第三十四關「冰湖推城」怎麼畫 —— 浮冰、冰錨、冰湖上的翻落線、離紅線還有幾公尺（模擬在 54-floe） ===== */
function floeGY() { return S.lv.ground ? S.lv.ground[0][1] : 0; }
function drawFloes(c, t) {
  const s = V.s, gy = floeGY();
  for (const F of S.floes) {
    const p = F.body.getPosition(), a = F.body.getAngle(), din = F.side === 0 ? 1 : -1;
    if (!F.sunk) {
      // 翻落線：冰湖上一條紅色虛線、頂上一面小紅旗（浮冰的外緣過了這條線就翻進去）
      const xs = F.side === 0 ? F.edge - FLOE_OVER : F.edge + FLOE_OVER, left = floeLeft(F), hot = left < 2.5, pul = hot ? 0.55 + 0.45 * Math.sin(t * 9) : 1;
      c.strokeStyle = 'rgba(255,70,50,' + (0.8 * pul).toFixed(3) + ')'; c.lineWidth = Math.max(1.5, s * 0.18); c.setLineDash([s * 0.5, s * 0.35]);
      c.beginPath(); c.moveTo(X(xs), Y(gy - 1.4)); c.lineTo(X(xs), Y(gy + 6.4)); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(255,74,50,' + pul.toFixed(3) + ')'; c.beginPath(); c.moveTo(X(xs), Y(gy + 6.4)); c.lineTo(X(xs - din * 1.3), Y(gy + 5.95)); c.lineTo(X(xs), Y(gy + 5.5)); c.closePath(); c.fill();
      // 浮冰的外緣到紅線：一條箭頭，上面寫還剩幾公尺（越近越黃、越紅）
      const xo = floeOuter(F), ya = gy + 0.75;
      if (left > 0.05) {
        const col = left > 4 ? '225,242,255' : left > 2 ? '255,216,74' : '255,96,72';
        c.strokeStyle = 'rgba(' + col + ',' + (0.9 * pul).toFixed(3) + ')'; c.lineWidth = Math.max(1.3, s * 0.13); c.lineCap = 'round';
        c.beginPath(); c.moveTo(X(xo), Y(ya)); c.lineTo(X(xs), Y(ya)); c.moveTo(X(xs + din * 0.5), Y(ya + 0.35)); c.lineTo(X(xs), Y(ya)); c.lineTo(X(xs + din * 0.5), Y(ya - 0.35)); c.stroke();
        const fz = Math.max(15, s * 1.7); c.font = '400 ' + fz + 'px ' + F_NUM; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.lineJoin = 'round';
        const tx = X(xo - din * Math.min(1.7, Math.abs(xs - xo) / 2)), ty = Y(ya + 0.3), txt = left.toFixed(1) + 'm';          // 數字貼著浮冰的外緣（右邊的紅線常被按鈕蓋住）
        c.lineWidth = Math.max(2, fz * 0.22); c.strokeStyle = 'rgba(20,40,70,.75)'; c.strokeText(txt, tx, ty); c.fillStyle = 'rgb(' + col + ')'; c.fillText(txt, tx, ty);
      }
      // 冰錨兵站著：浮冰裡側（往冰面中間）打著一根冰錨，一條繩子拉著浮冰
      if (floeBraced(F)) {
        const xk = F.x0 + din * (F.w / 2 + 1.6), xe = p.x + din * F.w / 2, ye = p.y + F.th * 0.3;
        c.strokeStyle = '#7a5a2a'; c.lineWidth = Math.max(1.8, s * 0.17); c.beginPath(); c.moveTo(X(xe), Y(ye)); c.quadraticCurveTo(X((xe + xk) / 2), Y(Math.min(ye, gy + 0.9) - 0.15 * Math.max(0, 1.6 - Math.abs(xk - xe))), X(xk), Y(gy + 0.9)); c.stroke();
        c.strokeStyle = '#2e323c'; c.lineWidth = Math.max(3, s * 0.34); c.beginPath(); c.moveTo(X(xk), Y(gy + 1.3)); c.lineTo(X(xk), Y(gy - 0.5)); c.stroke();
        c.fillStyle = '#d8dce4'; c.strokeStyle = '#2e323c'; c.lineWidth = Math.max(1, s * 0.08); c.beginPath(); c.arc(X(xk), Y(gy + 1.3), Math.max(2.5, s * 0.3), 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(70,120,160,.6)'; c.lineWidth = Math.max(1, s * 0.07); c.beginPath(); c.moveTo(X(xk - 0.5), Y(gy - 0.05)); c.lineTo(X(xk - 0.9), Y(gy - 0.5)); c.moveTo(X(xk + 0.4), Y(gy - 0.05)); c.lineTo(X(xk + 0.8), Y(gy - 0.6)); c.stroke();
      }
      // 正在滑：浮冰後面的冰面刮出幾道白痕
      if (Math.abs(F.v) > 0.25) {
        const xb = p.x - Math.sign(F.v) * F.w / 2, k = Math.min(1, Math.abs(F.v) / 2.5);
        c.strokeStyle = 'rgba(255,255,255,' + (0.7 * k).toFixed(3) + ')'; c.lineWidth = Math.max(1, s * 0.1);
        c.beginPath(); for (let j = 0; j < 3; j++) { const y = gy + 0.08 + j * 0.12; c.moveTo(X(xb), Y(y)); c.lineTo(X(xb - Math.sign(F.v) * (1.5 + j * 0.8) * k * 2), Y(y)); } c.stroke();
      }
    }
    // 浮冰：一大塊青藍色的厚冰（跟底下灰白的冰面分得出來），頂上一層雪，側面一道道裂紋、底下顏色深一點；底下一道影子
    if (!F.sunk) { c.fillStyle = 'rgba(20,60,100,.28)'; c.beginPath(); c.ellipse(X(p.x), Y(gy), F.w * s * 0.53, s * 0.35, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(X(p.x), Y(p.y)); c.rotate(-a);
    const w = F.w * s, h = F.th * s;
    rrect(c, -w / 2, -h / 2, w, h, Math.min(h * 0.3, s * 0.35)); c.fillStyle = lg(c, 0, -h / 2, 0, h / 2, [0, '#d8f6ff', 0.3, '#86d2ee', 1, '#3a86b4']); c.fill();
    c.strokeStyle = '#1f5a80'; c.lineWidth = Math.max(1.5, s * 0.14); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(-w / 2 + s * 0.2, -h / 2, w - s * 0.4, h * 0.2);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (const k of [0.18, 0.47, 0.76]) { c.beginPath(); c.moveTo(-w / 2 + w * k, -h * 0.28); c.lineTo(-w / 2 + w * k + s * 0.9, -h * 0.28); c.lineTo(-w / 2 + w * k + s * 0.2, h * 0.4); c.lineTo(-w / 2 + w * k - s * 0.5, h * 0.4); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(60,110,150,.5)'; c.lineWidth = Math.max(1, s * 0.07); c.beginPath();
    const R = mkRand(77 + F.side * 13); for (let k = 0; k < 9; k++) { let x = -w / 2 + R() * w, y = -h * 0.25; c.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (R() - 0.5) * s * 0.9; y += h * 0.22; c.lineTo(x, y); } } c.stroke();
    if (F.flash > 0) { c.strokeStyle = 'rgba(255,255,255,' + (F.flash * 0.9).toFixed(3) + ')'; c.lineWidth = Math.max(2, s * 0.28); rrect(c, -w / 2, -h / 2, w, h, Math.min(h * 0.3, s * 0.35)); c.stroke(); }
    c.restore();
  }
}
// 有一座翻進冰湖了：湖水蓋在沉下去的城上面（城、兵畫完以後才畫）
function drawFloeWater(c, t) {
  if (!S.floes[0].sunk && !S.floes[1].sunk) return;
  const s = V.s, gy = floeGY(), runs = [[V.x0 - 6, S.floes[0].edge], [S.floes[1].edge, V.x1 + 6]];
  for (const F of S.floes) if (F.hole) {
    runs.push(F.hole);
    // 冰面裂開的洞口：兩邊的冰碴
    c.fillStyle = '#dceefa'; for (const ex of F.hole) for (let k = 0; k < 3; k++) { const x = ex + (ex === F.hole[0] ? 1 : -1) * (0.3 + k * 0.9), w = 0.7 + k * 0.2; c.save(); c.translate(X(x), Y(gy - 0.05)); c.rotate((k - 1) * 0.25); c.fillRect(-w * s / 2, -s * 0.2, w * s, s * 0.4); c.restore(); }
  }
  for (const [xa, xb] of runs) {
    c.fillStyle = 'rgba(22,52,92,.62)'; c.fillRect(X(xa), Y(gy - 0.05), (xb - xa) * s, V.H);
    c.strokeStyle = 'rgba(200,232,250,.7)'; c.lineWidth = Math.max(1, s * 0.12); c.beginPath();
    for (let x = xa; x <= xb; x += 0.8) c.lineTo(X(x), Y(gy - 0.05 + Math.sin(x * 0.9 + t * 2.2) * 0.1)); c.stroke();
  }
}
