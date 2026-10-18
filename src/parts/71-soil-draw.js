/* ===== 71-soil-draw: 第三十一關「崩土高原」怎麼畫 —— 一層一層的黃土、底下的岩層、新挖出來的坑（模擬在 54-soil） =====
   黃土的剖面一張圖（土色一條一條的地層、小石子、草根）只畫一次；地面每改一次（S.soil.ver），照現在的地面剪一次貼上去 */
const SOILD = { cv: null, key: '', strata: null, skey: '' };
function soilStrata() {
  const key = V.W + '|' + V.H + '|' + V.s + '|' + V.padL;
  if (SOILD.strata && SOILD.skey === key) return SOILD.strata;
  const cv = SOILD.strata && SOILD.strata.width === V.W && SOILD.strata.height === V.H ? SOILD.strata : mkCanvas(V.W, V.H), c = cv.getContext('2d'), s = V.s, R = mkRand(3131);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, V.W, V.H);
  c.fillStyle = lg(c, 0, Y(10), 0, V.H, [0, '#e6c88e', 0.35, '#d2aa6a', 0.7, '#b48a52', 1, '#8a6438']); c.fillRect(0, 0, V.W, V.H);
  // 地層：一條一條微微起伏的色帶（淺黃、土黃、帶紅的古土壤）
  const cols = ['rgba(250,226,170,.45)', 'rgba(180,128,70,.32)', 'rgba(160,90,50,.28)', 'rgba(236,206,150,.4)', 'rgba(120,84,48,.22)'];
  let y = 12;
  while (y > -26) {
    const h = 0.4 + R() * 1.3, ph = R() * TAU, col = cols[(R() * cols.length) | 0];
    c.beginPath(); c.moveTo(X(V.x0 - 4), Y(y));
    for (let x = V.x0 - 4; x <= V.x1 + 4; x += 1.5) c.lineTo(X(x), Y(y + Math.sin(x * 0.11 + ph) * 0.22 + Math.sin(x * 0.37 + ph * 2) * 0.08));
    for (let x = V.x1 + 4; x >= V.x0 - 4; x -= 1.5) c.lineTo(X(x), Y(y - h + Math.sin(x * 0.13 + ph + 1) * 0.2));
    c.closePath(); c.fillStyle = col; c.fill();
    y -= h + R() * 0.8;
  }
  // 小石子、鈣質結核、細細的草根
  for (let k = 0; k < 260; k++) { const x = V.x0 + R() * (V.x1 - V.x0), yy = 10 - R() * 30, r = s * (0.06 + R() * 0.16); c.fillStyle = R() < 0.5 ? 'rgba(255,244,214,.55)' : 'rgba(110,76,42,.4)'; c.beginPath(); c.ellipse(X(x), Y(yy), r * 1.4, r, R() * 3, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(110,80,44,.25)'; c.lineWidth = Math.max(1, s * 0.06);
  for (let k = 0; k < 70; k++) { const x = V.x0 + R() * (V.x1 - V.x0), yy = 1 - R() * 9; c.beginPath(); c.moveTo(X(x), Y(yy)); c.quadraticCurveTo(X(x + (R() - 0.5) * 1.2), Y(yy - 0.6), X(x + (R() - 0.5) * 1.6), Y(yy - 1.2 - R())); c.stroke(); }
  SOILD.strata = cv; SOILD.skey = key;
  return cv;
}
function soilRender() {
  const G = S.soil, cv = SOILD.cv && SOILD.cv.width === V.W && SOILD.cv.height === V.H ? SOILD.cv : (SOILD.cv = mkCanvas(V.W, V.H)), c = cv.getContext('2d'), s = V.s;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, V.W, V.H);
  const xa = Math.max(G.x0, V.x0 - 6), xb = Math.min(G.x1, V.x1 + 6), i0 = Math.max(0, Math.floor((xa - G.x0) / SOIL_DX)), i1 = Math.min(G.n - 1, Math.ceil((xb - G.x0) / SOIL_DX));
  const surf = () => { c.beginPath(); c.moveTo(X(G.x0 + i0 * SOIL_DX), V.H + 4); for (let i = i0; i <= i1; i++) c.lineTo(X(G.x0 + i * SOIL_DX), Y(G.h[i])); c.lineTo(X(G.x0 + i1 * SOIL_DX), V.H + 4); c.closePath(); };
  // 黃土：照現在的地面剪下剖面圖
  c.save(); surf(); c.clip(); c.drawImage(soilStrata(), 0, 0);
  // 底下的岩層（深灰褐色，一道一道裂紋）
  c.beginPath(); c.moveTo(X(G.x0 + i0 * SOIL_DX), V.H + 4); for (let i = i0; i <= i1; i++) c.lineTo(X(G.x0 + i * SOIL_DX), Y(G.bed[i])); c.lineTo(X(G.x0 + i1 * SOIL_DX), V.H + 4); c.closePath();
  c.fillStyle = lg(c, 0, Y(3), 0, V.H, [0, '#7a6a5e', 0.4, '#5e5048', 1, '#3a302a']); c.fill();
  c.strokeStyle = 'rgba(30,22,18,.5)'; c.lineWidth = Math.max(1, s * 0.12);
  { const R = mkRand(3132); for (let k = 0; k < 40; k++) { const x = xa + R() * (xb - xa), by = soilBedY(x) - 0.5 - R() * 3; c.beginPath(); c.moveTo(X(x), Y(by)); c.lineTo(X(x + (R() - 0.5) * 2), Y(by - 0.8 - R())); c.lineTo(X(x + (R() - 0.5) * 3), Y(by - 1.6 - R() * 1.5)); c.stroke(); } }
  c.beginPath(); c.moveTo(X(G.x0 + i0 * SOIL_DX), Y(G.bed[i0])); for (let i = i0; i <= i1; i++) c.lineTo(X(G.x0 + i * SOIL_DX), Y(G.bed[i])); c.strokeStyle = 'rgba(40,30,24,.7)'; c.lineWidth = Math.max(1, s * 0.22); c.stroke();
  // 新挖出來的地方：表面那一層顏色深一點、濕一點（挖到岩層的地方也看得到一層碎土）
  c.beginPath(); let open = false;
  for (let i = i0; i <= i1; i++) {
    const x = G.x0 + i * SOIL_DX, d = G.h0[i] - G.h[i];
    if (d > 0.25) { if (!open) { c.moveTo(X(x), Y(G.h[i])); open = true; } else c.lineTo(X(x), Y(G.h[i])); }
    else if (open) { c.lineTo(X(x), Y(G.h[i])); open = false; }
  }
  c.strokeStyle = 'rgba(110,62,30,.55)'; c.lineWidth = s * 1.1; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  c.strokeStyle = 'rgba(70,40,20,.35)'; c.lineWidth = s * 0.45; c.stroke();
  c.restore();
  // 地面的邊：沒動過的地方一層草（零零星星的草叢），挖過的地方是碎土
  c.lineJoin = 'round';
  c.beginPath(); for (let i = i0; i <= i1; i++) { const x = G.x0 + i * SOIL_DX; if (i === i0) c.moveTo(X(x), Y(G.h[i])); else c.lineTo(X(x), Y(G.h[i])); }
  c.strokeStyle = '#6a4626'; c.lineWidth = Math.max(1.5, s * 0.28); c.stroke();
  const R2 = mkRand(3133);
  for (let i = i0; i <= i1; i++) {
    const x = G.x0 + i * SOIL_DX, intact = Math.abs(G.h[i] - G.h0[i]) < 0.12, r = R2(), r2 = R2();
    if (intact) {
      c.fillStyle = r < 0.5 ? '#8aa04a' : '#a4b45a'; c.fillRect(X(x - SOIL_DX / 2), Y(G.h[i]) - s * 0.2, SOIL_DX * s + 1, s * 0.34);
      if (r2 < 0.35) { const px = X(x), py = Y(G.h[i]); c.strokeStyle = r < 0.5 ? '#6a8a34' : '#94a848'; c.lineWidth = Math.max(1, s * 0.09); c.beginPath(); for (const dx of [-0.25, 0, 0.25]) { c.moveTo(px + dx * s, py); c.lineTo(px + (dx * 1.8 + (r - 0.5) * 0.3) * s, py - (0.45 + r * 0.4) * s); } c.stroke(); }
    } else if (r2 < 0.3) { c.fillStyle = r < 0.5 ? '#9a6e3e' : '#7a5230'; c.beginPath(); c.arc(X(x + (r - 0.5) * 0.4), Y(G.h[i]) - s * 0.08, s * (0.12 + r * 0.14), 0, TAU); c.fill(); }
  }
  SOILD.key = G.id + ':' + G.ver + '|' + V.W + '|' + V.H + '|' + V.s + '|' + V.padL;
}
// 每一幀：畫在佈景後面、城的前面（城基的磚擱在土上）
function drawSoil(c, t) {
  const G = S.soil; if (!G) return;
  if (SOILD.key !== G.id + ':' + G.ver + '|' + V.W + '|' + V.H + '|' + V.s + '|' + V.padL) soilRender();
  c.drawImage(SOILD.cv, 0, 0);
}
