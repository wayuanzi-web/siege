/* ===== 54-floe: 第三十四關「冰湖推城」（第六篇）=====
   兩座城各蓋在一塊浮冰上（54-floe 的 kinematic 平台，城跟著它走：castleScan 照浮冰的座標量）。
   - 炸在城上、城邊的每一炸都把整塊浮冰往爆炸的反方向推（推力照爆炸的力道 J）；浮冰在冰面上慢慢滑、慢慢停
   - 推的力道不是一下子：照 FLOE_ACC 一點一點加速（太猛的話城上的磚會被甩下來）
   - 浮冰滑出冰面的邊（外側是冰湖的開水）超過一半，就整塊翻進冰湖：那座城整座掉下去（直接輸）
   - 衝擊兵：衝擊彈的推力是一般砲彈的好幾倍
   - 冰錨兵：不開火；自己這一邊開火時打下一根冰錨，把浮冰往冰面中間拉回來一段，這一回合也比較推不動 */
const FLOE_ACC = 3.5;           // 浮冰最多每秒加速（減速）多少（太猛的話城上的磚會被甩下來）
const FLOE_K = 0.0009;        // 爆炸的推力 J 換成浮冰要滑多遠（公尺）
const FLOE_VMAX = 2.6;          // 浮冰最快滑多快
const FLOE_CAP = 2.2;         // 一輪齊射最多把一塊浮冰推多遠
const FLOE_OVER = 3;          // 浮冰的外緣滑出冰面這麼多，就撐不住、整塊翻進冰湖
function floeSetup() {
  const L = S.lv.floe; S.floes = null; if (!L) return;
  S.floes = [];
  for (let s = 0; s < 2; s++) {
    const st = S.st[s], w = st.w + 2 * L.lip, x = st.cx, y = st.y0 - L.th / 2;
    const body = PH.world.createBody({ type: 'kinematic', position: { x, y } });
    const F = { vpush: 0, kind: 'floe', side: s, st, body, x0: x, y0: y, a0: 0, w, th: L.th, v: 0, pend: 0, edge: L.edge[s], sunk: false, brace: 0, dead: false, teth: [], flash: 0, warned: 0, px0: x - w / 2, px1: x + w / 2 };
    F.tag = { isRock: true, isFloe: true, side: 2, floe: F };
    body.createFixture({ shape: new PL.Box(w / 2, L.th / 2), friction: 0.95, restitution: 0, filterCategoryBits: CAT_TERR, userData: F.tag });
    st.plat = F; S.floes.push(F);
  }
}
// 浮冰的外緣離冰湖還有多遠（負的：已經滑出去了）
function floeRoom(F) { const x = F.body.getPosition().x; return F.side === 0 ? (x - F.w / 2) - F.edge : F.edge - (x + F.w / 2); }
// 離翻落線（冰湖邊上那條紅線）還有多遠：浮冰的外緣過了紅線就翻進去
function floeLeft(F) { return floeRoom(F) + FLOE_OVER; }
function floeOuter(F) { const x = F.body.getPosition().x; return F.side === 0 ? x - F.w / 2 : x + F.w / 2; }
// 每一炸：炸在城上、城邊的，把整塊浮冰往外推
function floeBlast(x, y, r, w, side, mass, vx) {
  for (const F of S.floes) {
    if (F.sunk) continue;
    const st = F.st, p = F.body.getPosition(), x0 = p.x - F.w / 2 - r, x1 = p.x + F.w / 2 + r;
    if (x < x0 || x > x1 || y > st.y0 + st.h + r || y < st.y0 - F.th - r) continue;
    const T = side < 2 ? S.team[side] : null, dir = Math.abs(p.x - x) > 1.5 ? Math.sign(p.x - x) : Math.sign(vx || (F.side === 0 ? -1 : 1));
    const k = (w.push || 1) * Math.pow(Math.min(2.5, mass), 0.8) * (T ? Math.sqrt(T.dmg) : 1) * (floeBraced(F) ? FLOE_BRACE : 1);
    const add = Math.min(w.J * FLOE_K * k, Math.max(0, FLOE_CAP - F.vpush)); F.vpush += add;          // 城很重：一輪齊射最多推動 FLOE_CAP
    F.pend += dir * add;          // pend：還要滑多遠（照這個距離一路加速、減速滑過去）
    F.flash = 1;
  }
}
// 每一步：照推力加速、照摩擦減速；把浮冰（和上面的城）叫醒；滑出冰面一半就翻進冰湖
function floesStep(dt) {
  for (const F of S.floes) {
    if (F.sunk) { floeSinking(F, dt); continue; }
    // 照還要滑多遠，算現在該滑多快（先加速、快到了就減速），速度一點一點改
    const want = Math.sign(F.pend) * Math.min(FLOE_VMAX, Math.sqrt(2 * FLOE_ACC * 0.8 * Math.abs(F.pend)));
    const dv = clamp(want - F.v, -FLOE_ACC * dt, FLOE_ACC * dt); F.v += dv;
    F.pend -= F.v * dt; if (Math.abs(F.pend) < 0.01 && Math.abs(F.v) < 0.15) { F.pend = 0; F.v = 0; }
    // 往冰面中間滑：最多滑回開場的地方再過去 4 公尺（兩塊浮冰中間還隔著一大片冰）
    const p = F.body.getPosition(), inward = F.side === 0 ? p.x - F.x0 : F.x0 - p.x;
    if (inward > 2 && (F.side === 0 ? F.v > 0 : F.v < 0)) { F.v = 0; F.pend = 0; }
    F.body.setLinearVelocity({ x: F.v, y: 0 });
    // 開始滑、滑完了：給畫面一個交代（被推退幾公尺、離紅線還多遠）
    const top = p.y + F.th / 2;
    if (F.v && !F.mvOn) { F.mvOn = 1; F.mv = 0; ev('floeslide', floeOuter(F), top, F.side); }
    if (F.mvOn) { F.mv += (F.side === 0 ? -F.v : F.v) * dt; if (!F.v && !F.pend) { F.mvOn = 0; if (Math.abs(F.mv) > 0.25) ev('floemove', floeOuter(F), top, F.side, F.mv, floeLeft(F)); } }
    if (F.v) { F.body.setAwake(true); for (const b of F.st.blocks) if (!b.dead && b.body && !b.body.isAwake()) b.body.setAwake(true); for (const u of S.units) if (u.alive && u.st === F.st && u.body && !u.body.isAwake()) u.body.setAwake(true); }
    if (F.flash > 0) F.flash = Math.max(0, F.flash - dt * 3);
    const left = floeLeft(F);
    if (left < 2.5 && !F.warned) { F.warned = 1; ev('floeedge', floeOuter(F), top, F.side); }
    else if (left > 3.5) F.warned = 0;          // 被冰錨拉回來了：下次再靠近紅線再提醒
    if (left < 0) floeSink(F);
  }
}
// 翻進冰湖：浮冰底下的冰面整片裂開（地面挖一個洞），浮冰往外一歪、整塊連城一起沉下去（浮冰還是照劇本動，不跟別的東西硬碰）
function floeSink(F) {
  F.sunk = true; F.v = 0; F.pend = 0; F.sinkT = 0;
  const b = F.body, p = b.getPosition(), xa = p.x - F.w / 2 - 0.6, xb = p.x + F.w / 2 + 0.6;
  F.hole = [xa, xb]; S.voids = (S.voids || []).concat([[xa, xb]]);
  const g = PH.ground;
  for (let f = g.getFixtureList(); f;) { const nx = f.getNext(); if (f.getType() === 'chain') g.destroyFixture(f); f = nx; }
  for (const [ra, rb] of terrainRuns()) {
    const pts = [{ x: ra, y: -120 }, { x: ra, y: groundYRaw(ra) }];
    for (const q of (S.gpts || [])) if (q[0] > ra + 0.05 && q[0] < rb - 0.05) pts.push({ x: q[0], y: q[1] });
    pts.push({ x: rb, y: groundYRaw(rb) }, { x: rb, y: -120 });
    g.createFixture({ shape: new PL.Chain(pts, false), friction: 0.85, restitution: 0, filterCategoryBits: CAT_TERR });
  }
  for (const blk of S.blocks) if (!blk.dead && blk.body) { const q = blk.body.getPosition(); if (q.x > xa - 2 && q.x < xb + 2) blk.body.setAwake(true); }
  for (const u of S.units) if (u.alive && u.body && u.x > xa - 2 && u.x < xb + 2) u.body.setAwake(true);
  ev('floesink', p.x, p.y + F.th / 2, F.side);
}
function floeSinking(F, dt) {
  if (F.sinkT === undefined || F.sinkT > 8) return;
  F.sinkT += dt; const out = F.side === 0 ? -1 : 1, b = F.body;
  if (F.sinkT > 8) { b.setLinearVelocity({ x: 0, y: 0 }); b.setAngularVelocity(0); return; }
  b.setLinearVelocity({ x: out * 0.5, y: -Math.min(4, 0.4 + F.sinkT * 1.6) });
  b.setAngularVelocity(Math.abs(b.getAngle()) < 0.2 ? -out * 0.16 : 0);          // 往外側（冰湖那邊）歪一點
  b.setAwake(true);
}
// 冰錨兵還站著（沒被凍住、電暈）：他的冰錨一直釘著，這塊浮冰比較推不動
const FLOE_BRACE = 0.7;
function floeBraced(F) { for (const u of S.team[F.side].units) if (u.alive && u.def.brace && u.frozen <= 0 && u.stun <= 0) return true; return false; }
// 冰錨兵：自己這一邊開火時，把浮冰往冰面中間拉回來一段
function floeBrace(u) {
  const F = S.floes && S.floes[u.side]; if (!F || F.sunk || !u.alive) return;
  const dir = F.side === 0 ? 1 : -1, p = F.body.getPosition(), inward = F.side === 0 ? p.x - F.x0 : F.x0 - p.x;
  if (inward < 2) F.pend += dir * Math.min(u.def.brace || 1.2, 2 - inward);
  u.recoil = 1; ev('icebrace', u.x, u.y, u.side, F.x0 + dir * (F.w / 2 + 1.6));          // 最後一個：冰錨打在冰上的位置（71-floe-draw 畫在同一個地方）
}
function floeTurn() { if (S.floes) for (const F of S.floes) F.vpush = 0; }          // 每一輪齊射重新算推了多遠
function floesBusy() { if (!S.floes) return false; for (const F of S.floes) if (!F.sunk && (Math.abs(F.v) > 0.05 || F.pend)) return true; return false; }
