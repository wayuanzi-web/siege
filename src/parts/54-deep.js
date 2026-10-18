/* ===== 54-deep: 第三十二關「海底龍宮」（第六篇）=====
   整個戰場在水裡：
   - 砲彈有水阻（每秒慢掉 drag 那麼多）、重力也小一點（gk）：飛不遠、弧線扁
   - 海流分上下兩層：上層往一邊流、下層往另一邊（每回合換），砲彈飛到哪一層就被那一層推
   - 浮力：被打鬆、離開原位的木頭往上浮走，石頭、鐵慢慢沉；所有東西在水裡動得慢（水的阻力）
   - 水裡點不著火
   - 魚雷兵：魚雷自己推著走，不吃水阻、不吃海流
   - 水雷兵：水雷落在哪裡就停在那裡，過一下開始往上浮，碰到上面的東西（樓板、屋頂、兵）就炸：丟進敵城的房間裡，從底下炸樓板
   - 浮囊兵：浮囊綁在打到的磚（或兵）上，把它往上拔出城（拔到浮囊破掉為止） */
const DEEP_RHO = 0.62;          // 水的密度（木頭 0.5 會浮、石頭 1.0 會沉）
const DEEP_DRAG_B = 0.8, DEEP_DRAG_A = 1.4;          // 磚、兵在水裡的阻力（每秒）、轉動的阻力
const MINE_V = 3.2, MINE_REST = 0.45, MINE_LIFE = 7;          // 水雷：往上浮多快、落地停多久才開始浮、最多浮多久
function deepSetup() {
  const D = S.lv.deep; if (!D) { S.deep = null; return; }
  S.deep = { drag: D.drag, gk: D.gk, y: D.cur.y, top: 0, bot: 0, max: D.cur.max, at: D.cur.at || 1 };
  S.gk = D.gk;          // 砲彈的重力（跟第二十八關的太空一樣乘在 S.gk 上）
}
// 每回合：上下兩層的海流換一次（上層、下層往相反的方向）
function deepRound() {
  const D = S.deep; if (!D) return;
  if (S.round < D.at) { D.top = D.bot = 0; return; }
  let a = Math.round((0.35 + rnd() * 0.65) * D.max); if (rnd() < 0.5) a = -a;
  const b = -Math.sign(a) * Math.max(1, Math.round(Math.abs(a) * (0.4 + rnd() * 0.4)));
  D.top = a; D.bot = b;
  ev('current', a, b);
}
// 這個高度的海流（每秒推多快）
function curAt(y) { const D = S.deep; if (!D) return 0; return y > D.y ? D.top : D.bot; }
// 一步：重力、海流、水阻（shotsStep 和 simTrace 一模一樣地走，瞄準線才會準）
function deepMove(W, gk, h, y, v) {
  v[1] -= GRAV * h * gk;
  if (W.torp) return;          // 魚雷：自己推著走，不吃水阻、不吃海流
  v[0] += curAt(y) * h;
  const k = 1 - S.deep.drag * h; v[0] *= k; v[1] *= k;
}
// 水裡（線性阻力）：從 (mx,my) 出發、tau 秒後到 (tx,ty) 要多快（fv：到的時候的速度）。海流照那一段大概的高度算一個平均（真正的落點還是照 simTrace）
function deepAim(mx, my, tx, ty, tau, g, out, fv) {
  const k = S.deep.drag, e = Math.exp(-k * tau), q = (1 - e) / k, ax = curAt(Math.max(my, ty) + 3), ay = -g;
  out[0] = ax / k + (tx - mx - ax * tau / k) / q;
  out[1] = ay / k + (ty - my - ay * tau / k) / q;
  if (fv) { fv[0] = ax / k + (out[0] - ax / k) * e; fv[1] = ay / k + (out[1] - ay / k) * e; }
  return out;
}

/* ---------- 浮力、水的阻力（每一步物理之前） ---------- */
const _df = { x: 0, y: 0 };
function deepForces() {
  if (S.deep) deepWater();
  // 浮囊：綁著的那一塊往上拔（演武場別的戰場也拔得動）
  for (const o of S.objs) {
    if (o.t !== 'float' || o.done) continue;
    if (o.b) { if (o.b.dead || !o.b.body) { o.done = 1; continue; } const p = o.b.body.getWorldPoint(o.lp); o.b.body.setAwake(true); _df.x = 0; _df.y = o.b.mass * GRAV * o.F; o.b.body.applyForce(_df, p, true); }
    else if (o.u) { if (!o.u.alive || !o.u.body) { o.done = 1; continue; } o.u.body.setAwake(true); _df.x = 0; _df.y = o.u.mass * GRAV * o.F * 0.9; o.u.body.applyForceToCenter(_df, true); }
  }
}
function deepFloats() { for (const o of S.objs) if (o.t === 'float' && !o.done) return true; return false; }
function deepWater() {
  if ((PH.stepId & 31) === 0) deepSweep();
  for (const b of S.blocks) {
    if (b.dead || !b.body) continue;
    const body = b.body; if (!body.isAwake()) continue;
    const v = body.getLinearVelocity(), m = b.mass;
    // 還在原位的磚有灰漿黏著，不浮；打鬆了（離開原位、碎塊）木頭往上浮、石頭鐵慢慢沉
    let fy = 0;
    if (b.bFly && !b.bHit) {          // 投石兵的大石頭、鐵砣還在飛：照砲彈在水裡的算法（重力打折、水阻、海流），瞄準線才對得上
      const M = body.getMass(), k = S.deep.drag; _df.x = M * (curAt(body.getPosition().y) - k * v.x); _df.y = M * (GRAV * (1 - (S.gk || 1)) - k * v.y);
      body.applyForceToCenter(_df, false); continue;
    }
    if (!b.inPlace || b.frag) fy = m * GRAV * DEEP_RHO / ((b.den || MAT[b.mat].den) || 1);
    _df.x = -v.x * m * DEEP_DRAG_B; _df.y = fy - v.y * m * DEEP_DRAG_B;
    body.applyForceToCenter(_df, false);
    const w = body.getAngularVelocity(); if (w) body.applyTorque(-w * body.getInertia() * DEEP_DRAG_A, false);
  }
  for (const u of S.units) {
    if (!u.alive || !u.body || !u.body.isAwake()) continue;
    const v = u.body.getLinearVelocity(), m = u.mass;
    _df.x = -v.x * m * DEEP_DRAG_B * 0.8; _df.y = m * GRAV * DEEP_RHO / UNIT_DEN - v.y * m * DEEP_DRAG_B * 0.8;
    u.body.applyForceToCenter(_df, false);
  }
}
// 浮到水面（畫面上面）的木頭：沒了
function deepSweep() {
  for (const b of S.blocks) if (!b.dead && b.body && !b.inPlace && b.body.getPosition().y > 66) blockKill(b, 2, K_CRUSH, true);
}

/* ---------- 魚雷、水雷、浮囊 ---------- */
function deepHit(i, w, hit, o, hx, hy, vx, vy) {
  const side = SH.side[i], mass = SH.mass[i], sp = Math.hypot(vx, vy) || 1;
  if (w.mine) {
    // 水雷：直接打中敵兵就炸；不然停在打到的地方（往回退一點，不卡在磚裡），過一下開始往上浮
    if (hit === 3 && o && o.alive && o.side !== side) { physExplode(hx, hy, WPN.mineboom, side, mass, 0, o, vx, vy); return 1; }
    const m = { t: 'mine', side, x: hx - vx / sp * 0.6, y: hy - vy / sp * 0.4 + 0.3, rest: MINE_REST, age: 0, go: true, mass, flash: 1, vx: 0 };          // 水雷的中心畫在 y + 0.55（碰到的那一面往外退一點）
    S.objs.push(m); ev('minein', m.x, m.y, side);
    return 1;
  }
  if (w.buoy) {
    physExplode(hx, hy, w, side, mass * 0.5, SH.flag[i], hit === 1 ? null : o, vx, vy);
    const B = w.buoy, F = B.F * Math.min(1.3, Math.sqrt(mass));
    if (hit === 2 && o && o.isBlock && !o.dead && o.body && o.side !== side && !o.base && Math.max(o.w, o.h) <= CS * 2.2) {          // 太大的樑、整片樓板拔不動
      const q = o.body.getLocalPoint({ x: hx, y: hy }); S.objs.push({ t: 'float', side, b: o, u: null, lp: { x: q.x, y: q.y }, F, t0: S.time, life: B.t, x: hx, y: hy, flash: 1 }); ev('floatin', hx, hy, side, 0);
    } else if (hit === 3 && o && o.alive && o.side !== side && !o.def.big && !r1v(o.side)) {
      S.objs.push({ t: 'float', side, b: null, u: o, lp: null, F, t0: S.time, life: B.t * 0.8, x: o.x, y: o.y, flash: 1 }); ev('floatin', o.x, o.y, side, 1);
    } else ev('floatmiss', hx, hy, side);
    return 1;
  }
  return 0;
}
// 水雷往上浮：碰到上面的東西（磚、兵、岩石）就炸；浮到很高、浮太久就在原地炸掉（傷不到東西）
const _mr = { y: 0, hit: false };
function _mineCb(f, p, n, fr) { const o = f.getUserData(); if (f.isSensor()) return -1; _mr.y = p.y; _mr.hit = true; _mr.o = o; return fr; }
function mineStep(o, dt) {
  o.age += dt; if (o.flash > 0) o.flash = Math.max(0, o.flash - dt * 3);
  if (o.age > MINE_LIFE) { ev('minepop', o.x, o.y, o.side); return true; }          // 時間到了、或被炸破了：破掉，不會炸
  if (o.rest > 0) { o.rest -= dt; return false; }
  const dy = MINE_V * dt * Math.min(1, (o.age - MINE_REST) * 2 + 0.3);
  o.x += curAt(o.y) * 0.25 * dt;          // 被海流推著一點點飄
  _mr.hit = false; _mr.o = null; PH.world.rayCast({ x: o.x, y: o.y + 0.55 }, { x: o.x, y: o.y + 0.55 + dy }, _mineCb);
  if (_mr.hit && !(_mr.o && _mr.o.isUnit && _mr.o.side === o.side)) { physExplode(o.x, _mr.y - 0.3, WPN.mineboom, o.side, o.mass, 0, _mr.o && (_mr.o.isBlock || _mr.o.isUnit) ? _mr.o : null, 0, 2); ev('mineboom', o.x, _mr.y, o.side); return true; }
  for (const u of S.units) if (u.alive && u.side !== o.side && Math.abs(u.x - o.x) < 1.2 && o.y > u.y - 0.4 && o.y < u.y + u.bh) { physExplode(o.x, o.y, WPN.mineboom, o.side, o.mass, 0, u, 0, 2); ev('mineboom', o.x, o.y, o.side); return true; }
  // 浮起來一段以後，貼著敵城的牆往上浮：碰到旁邊的牆就炸（落在屋頂上的往上浮進空的水裡，什麼都碰不到）
  o.up = (o.up || 0) + dy;
  if (o.up > 1.0) { const L = physQuery(o.x, o.y + 0.5, 0.9); for (const q of L) if (q.isBlock && !q.dead && q.side < 2 && q.side !== o.side && blockDist(q, o.x, o.y + 0.5) < 0.75) { physExplode(o.x, o.y + 0.5, WPN.mineboom, o.side, o.mass, 0, q, 0, 2); ev('mineboom', o.x, o.y, o.side); return true; } }
  o.y += dy;
  // 浮出敵城的頂、或頭上一路空空的（落在屋頂上、城外面）：不用再等它慢慢浮，直接破掉
  if (o.up > 1.0 && !o.clear && (o.age * 8 | 0) !== (o.ck | 0)) { o.ck = o.age * 8 | 0; _mr.hit = false; _mr.o = null; PH.world.rayCast({ x: o.x, y: o.y + 0.6 }, { x: o.x, y: 64 }, _mineCb); if (!_mr.hit) o.clear = 1; }
  if (o.clear || o.y > 62) { ev('minepop', o.x, o.y, o.side); return true; }
  return false;
}
// 浮囊：拔一陣子就破
function floatStep(o, dt) {
  if (o.flash > 0) o.flash = Math.max(0, o.flash - dt * 3);
  if (o.b && o.b.body && !o.b.dead) { const p = o.b.body.getWorldPoint(o.lp); o.x = p.x; o.y = p.y; }
  else if (o.u && o.u.alive) { o.x = o.u.x; o.y = o.u.y + o.u.bh; }
  if (o.done || S.time - o.t0 > o.life || o.y > 60) { ev('floatpop', o.x, o.y + 1, o.side); return true; }
  return false;
}
function deepBusy() { for (const o of S.objs) if ((o.t === 'mine' && o.go) || (o.t === 'float' && !o.done)) return true; return false; }
// 爆炸：炸到對方還停著、還在浮的水雷，水雷就破了（不會炸）
function deepBlast(x, y, r, side) {
  for (const o of S.objs) if (o.t === 'mine' && o.go && o.side !== side && Math.hypot(o.x - x, o.y - y) < r + 1) o.age = MINE_LIFE + 1;
}
