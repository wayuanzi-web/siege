/* ===== 54-soil: 第三十一關「崩土高原」（第六篇）=====
   地面是一整片黃土（每 0.5 公尺一欄的高度），炸得出坑：
   - 每一炸都把土挖掉一圈（炸在地上挖出坑；炸在土裡面，挖空的那一截塌下去，地面跟著陷）。底下有一層打不穿的岩層（bed）
   - 城腳下的土被挖掉，城基就跟著掉下去，城歪掉、垮一段
   - 崩土兵：崩土彈落地先鑽進土裡一截才炸，挖出一個大坑（打磚只是小小一炸）
   - 夯土兵：不開火；每一輪開火時把自己城腳下被挖掉的土夯回去（沒有坑就在城前堆一道土堤）
   地面每改一次，物理世界的地面在下一步之前重建（54-soil 的 soilRebuild），壓在上面的磚、兵叫醒 */
const SOIL_DX = 0.5;          // 一欄多寬
const SOIL_K = 0.55;          // 一般的砲彈挖土：爆炸半徑的幾倍
const SOIL_RMAX = 7.5;        // 一炸最多挖多大的坑
function polyAt(p, x) {
  if (x <= p[0][0]) return p[0][1];
  const n = p.length; if (x >= p[n - 1][0]) return p[n - 1][1];
  for (let i = 1; i < n; i++) if (x <= p[i][0]) { const a = p[i - 1], b = p[i]; return a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0])); }
  return 0;
}
function soilMake(d) {
  const x0 = d.x0, n = Math.round((d.x1 - d.x0) / SOIL_DX) + 1, h = new Float32Array(n), bed = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = x0 + i * SOIL_DX; h[i] = polyAt(d.surf, x); bed[i] = Math.min(h[i], polyAt(d.bed, x)); }
  soilMake.n = (soilMake.n || 0) + 1;
  return { id: soilMake.n, x0, x1: x0 + (n - 1) * SOIL_DX, n, h, h0: h.slice(), bed, k: d.k || SOIL_K, ver: 0, dirty: false, lo: 1e9, hi: -1e9, fx: [], dug: 0, piles: 0 };
}
// 這一欄的地面有多高（線性內插）
function soilY(x) {
  const G = S.soil, f = (x - G.x0) / SOIL_DX;
  if (f <= 0) return G.h[0];
  if (f >= G.n - 1) return G.h[G.n - 1];
  const i = f | 0, t = f - i; return G.h[i] + (G.h[i + 1] - G.h[i]) * t;
}
function soilBedY(x) { const G = S.soil, i = clamp(Math.round((x - G.x0) / SOIL_DX), 0, G.n - 1); return G.bed[i]; }
// 給物理世界的地面：把一欄一欄的高度併成一條折線（直的那一段只留兩頭）
function soilPts() {
  const G = S.soil, out = [[G.x0, G.h[0]]];
  for (let i = 1; i < G.n - 1; i++) {
    const a = out[out.length - 1], x = G.x0 + i * SOIL_DX, nx = x + SOIL_DX, y = G.h[i], ny = G.h[i + 1];
    const s0 = (y - a[1]) / (x - a[0]), s1 = (ny - y) / (nx - x);
    if (Math.abs(s1 - s0) > 0.02) out.push([x, y]);
  }
  out.push([G.x1, G.h[G.n - 1]]);
  return out;
}
function soilChains(g) {
  const G = S.soil; G.fx.length = 0;
  for (const [xa, xb] of terrainRuns()) {
    const pts = [{ x: xa, y: -120 }, { x: xa, y: groundYRaw(xa) }];
    for (const p of S.gpts) if (p[0] > xa + 0.05 && p[0] < xb - 0.05) pts.push({ x: p[0], y: p[1] });
    pts.push({ x: xb, y: groundYRaw(xb) }, { x: xb, y: -120 });
    G.fx.push(g.createFixture({ shape: new PL.Chain(pts, false), friction: 0.85, restitution: 0, filterCategoryBits: CAT_TERR }));
  }
}
// 物理世界的地面換成現在的樣子（每一步之前看一次）；改到的那一段上面的東西叫醒
function soilRebuild() {
  const G = S.soil, g = PH.ground; if (!g) return;
  for (const f of G.fx) g.destroyFixture(f);          // 只換掉地面那幾條（同一個地面上的別的東西不動）
  S.gpts = soilPts(); soilChains(g);
  const xa = G.lo - 3, xb = G.hi + 3;
  for (const b of S.blocks) { if (b.dead || !b.body) continue; const p = b.body.getPosition(), r = Math.max(b.w, b.h) * 0.6; if (p.x + r > xa && p.x - r < xb) b.body.setAwake(true); }
  for (const u of S.units) if (u.alive && u.body && u.x > xa - 1 && u.x < xb + 1) u.body.setAwake(true);
  G.dirty = false; G.lo = 1e9; G.hi = -1e9; G.ver++;
}
function soilMark(xa, xb) { const G = S.soil; G.dirty = true; if (xa < G.lo) G.lo = xa; if (xb > G.hi) G.hi = xb; }
// 挖掉圓心 (cx, cy)、半徑 R 的一圈土：每一欄扣掉這個圓切到的那一截（炸在土裡的話，挖空的那一截塌下去，地面跟著陷）
function soilCarve(cx, cy, R) {
  const G = S.soil; if (R < 0.3) return 0;
  const i0 = Math.max(0, Math.ceil((cx - R - G.x0) / SOIL_DX)), i1 = Math.min(G.n - 1, Math.floor((cx + R - G.x0) / SOIL_DX));
  let got = 0, xa = 1e9, xb = -1e9;
  for (let i = i0; i <= i1; i++) {
    const x = G.x0 + i * SOIL_DX, dx = x - cx, s = Math.sqrt(Math.max(0, R * R - dx * dx));
    const hi = Math.min(cy + s, G.h[i]), lo = Math.max(cy - s, G.bed[i]), ov = hi - lo;
    if (ov <= 0.02) continue;
    G.h[i] = Math.max(G.bed[i], G.h[i] - ov); got += ov * SOIL_DX;
    if (x < xa) xa = x; if (x > xb) xb = x;
  }
  if (got > 0) { soilMark(xa, xb); G.dug += got; }
  return got;
}
// 每一炸（45-phys 的 physExplode 最後）：照爆炸半徑挖土。炸在半空中的（打到城上面的磚）切不到地面，就不挖
function soilBlast(x, y, r, w, mass) {
  const G = S.soil, k = (w.soil ? w.soil.k : G.k) * (w.id === 'keg' || w.id === 'powder' || w.id === 'mag' ? 0.8 : 1);
  if (!(r > 0)) return;
  const R = Math.min(SOIL_RMAX, r * k * (mass > 1 ? Math.min(1.25, Math.sqrt(mass)) : 1));
  const got = soilCarve(x, y, R);
  if (got > 0.3) ev('soilblast', x, Math.min(y, soilY(x) + 1), R, got);
}

/* ---------- 崩土彈 ---------- */
function soilHit(i, w, hit, o, hx, hy, vx, vy) {
  const side = SH.side[i], mass = SH.mass[i], sp = Math.hypot(vx, vy) || 1;
  if (w.soil) {
    // 崩土彈：打在地上先鑽進土裡一截（照它飛來的方向），在土裡炸開：挖出一個大坑，上面的城基被掀起來、掉下去
    if (hit === 1 && !o && S.soil) {
      const D = w.soil.dig, bx = hx + vx / sp * D * 0.6, by = Math.max(soilBedY(hx) + 0.4, hy + vy / sp * D);
      ev('soildig', hx, hy, side);
      physExplode(bx, by, w, side, mass, SH.flag[i] & ~F_FIRE, null, vx, vy);
      return 1;
    }
    return 0;          // 打在磚上、兵身上：照平常炸（小小一炸）
  }
  return 0;
}

/* ---------- 夯土兵 ---------- */
// 自己這一邊開火時：把城腳下（城的範圍左右各多一格）被挖掉的土夯回去，最缺的那幾欄先填；填不進磚、兵的身體底下。
// 城下沒有坑：在城前（朝敵人那一邊）堆高一道土堤，最多比原本的地面高 berm
function soilTamp(u) {
  const G = S.soil; if (!G || !u.alive) return;
  const st = S.st[u.side], amt = (u.def.tamp || 6) * (u.side < 2 ? S.team[u.side].hpMul : 1), x0 = st.fx0 - CS, x1 = st.fx1 + CS;
  const i0 = Math.max(0, Math.ceil((x0 - G.x0) / SOIL_DX)), i1 = Math.min(G.n - 1, Math.floor((x1 - G.x0) / SOIL_DX));
  const cap = soilCaps(i0, i1);
  let left = amt / SOIL_DX, xa = 1e9, xb = -1e9, got = 0, berm = 0;
  for (let pass = 0; pass < 6 && left > 0.01; pass++) {
    let need = 0; for (let i = i0; i <= i1; i++) need += Math.max(0, Math.min(G.h0[i], cap[i - i0]) - G.h[i]);
    if (need < 0.02) break;
    const k = Math.min(1, left / need);
    for (let i = i0; i <= i1; i++) { const d = Math.max(0, Math.min(G.h0[i], cap[i - i0]) - G.h[i]) * k; if (d <= 0.005) continue; G.h[i] += d; left -= d; got += d; const x = G.x0 + i * SOIL_DX; if (x < xa) xa = x; if (x > xb) xb = x; }
  }
  // 城下都填平了：剩下的土在城前堆一道土堤（擋平射）
  if (left > 0.05) {
    const dir = u.side === 0 ? 1 : -1, bx = (u.side === 0 ? st.fx1 : st.fx0) + dir * 1.8, BERM = 2.4, BW = 2.4;
    const j0 = Math.max(0, Math.ceil((bx - BW - G.x0) / SOIL_DX)), j1 = Math.min(G.n - 1, Math.floor((bx + BW - G.x0) / SOIL_DX)), cp = soilCaps(j0, j1);
    for (let pass = 0; pass < 4 && left > 0.02; pass++) for (let i = j0; i <= j1 && left > 0; i++) { const x = G.x0 + i * SOIL_DX, q = Math.cos(clamp((x - bx) / BW, -1, 1) * Math.PI / 2), base = Math.max(G.h0[i], soilY(bx)), top = Math.min(base + BERM * q * q, cp[i - j0]); const d = Math.min(left * 0.25, Math.max(0, top - G.h[i]) * 0.5); if (d <= 0.005) continue; G.h[i] += d; left -= d; got += d; berm += d; if (x < xa) xa = x; if (x > xb) xb = x; }
  }
  if (got > 0.02) { soilMark(xa, xb); G.piles += got * SOIL_DX; ev('tamp', (xa + xb) / 2, soilY((xa + xb) / 2), u.side, got * SOIL_DX, berm > got * 0.6 ? 1 : 0); }          // e：1 是堆土堤（城下沒有坑）
  u.recoil = 1;
}
// i0..i1 這幾欄最多填到多高（磚、兵的腳底下面一點）
function soilCaps(i0, i1) {
  const G = S.soil, cap = new Float32Array(Math.max(0, i1 - i0 + 1)).fill(99);
  const at = (xa, xb, y) => { for (let i = Math.max(i0, Math.ceil((xa - SOIL_DX - G.x0) / SOIL_DX)); i <= Math.min(i1, Math.floor((xb + SOIL_DX - G.x0) / SOIL_DX)); i++) if (y < cap[i - i0]) cap[i - i0] = y; };          // 左右各多算一欄：兩欄中間的斜線才不會切進磚角
  const xa = G.x0 + i0 * SOIL_DX - 4, xb = G.x0 + i1 * SOIL_DX + 4;
  for (const b of S.blocks) { if (b.dead || !b.body) continue; for (let f = b.body.getFixtureList(); f; f = f.getNext()) { const A = f.getAABB(0); if (A.upperBound.x < xa || A.lowerBound.x > xb) continue; at(A.lowerBound.x, A.upperBound.x, A.lowerBound.y - 0.06); } }
  for (const u of S.units) if (u.alive && u.body && u.x > xa && u.x < xb) at(u.x - UNIT_W / 2, u.x + UNIT_W / 2, u.y - 0.06);
  return cap;
}

/* ---------- 自動玩家：挖城腳 ---------- */
// 打在 (x, y)：照挖得掉多少城腳下的土，估一下城會塌多少（0..1）
function soilAiVal(side, x, y, w, amp) {
  const G = S.soil, st = S.st[1 - side]; if (!st || !w) return 0;
  const gy = soilY(x); if (y - gy > 2.4) return 0;
  const k = w.soil ? w.soil.k : G.k, r = (w.r || 1) * k * Math.min(1.25, Math.sqrt(Math.max(1, amp || 1))) + (w.soil ? w.soil.dig * 0.5 : 0);
  const ov = Math.min(x + r, st.fx1) - Math.max(x - r, st.fx0); if (ov <= 0) return 0;
  const room = Math.max(0, gy - soilBedY(x)); if (room < 0.4) return 0;
  const edge = Math.min(Math.abs(x - st.fx0), Math.abs(x - st.fx1)) < r + CS ? 1.3 : 1;          // 挖在城的一邊：城整座往那邊歪
  let nd = 0; for (const u of S.team[side].units) if (ableUnit(u) && (u.w.soil || u.w.drill)) nd++;          // 全隊打同一個落點：會挖土的兵越多，坑越大
  return clamp(ov / st.w * Math.min(1, room / 2.6) * (0.35 + 0.22 * nd) * edge, 0, 0.6);
}
// 敵軍的目標：城腳兩頭、中間的地面（崩土兵、鑽地手帶頭的時候）
function soilAiTargets(side, fst, tg) {
  for (const f of [0.08, 0.3, 0.5, 0.7, 0.92]) { const x = fst.fx0 + (fst.fx1 - fst.fx0) * f; tg.push({ x, y: soilY(x) + 0.3, w: 1 }); }
  for (const d of [-2.5, 2.5]) { const x = (d < 0 ? fst.fx0 : fst.fx1) + d; tg.push({ x, y: soilY(x) + 0.2, w: 0.8 }); }
}
