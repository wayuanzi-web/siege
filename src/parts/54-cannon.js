/* ===== 54-cannon: 第三十五關「神威大砲」（第六篇）=====
   戰場中間一座石台，台頂架著一門神威大砲（打不壞）。
   - 一邊的齊射打完（換人的那一刻），台頂上這一邊的兵比對方多：大砲轉向對面、開始裝填（畫面上預告）
   - 輪到這一邊下一次開火時，台頂上還是這一邊人多：神威大砲跟著齊射一起開一砲，打對面的城（護罩擋得下）
   - 對面要搶回來：把台頂上的兵打下去，或是飛自己的兵上去（兩邊一樣多就誰都不能開）
   - 飛兵：不拿砲；自己這一邊開火時從城頂一躍飛上石台；已經在台上：用短弩射台上離他最近的敵兵
   - 盾衛：盾牌彈飛到最高點停下來，直直落下去，立在底下的地面、石台、城頂上變成一面鐵盾牌（擋砲彈、擋人） */
const SW_HW = 6.6;          // 台頂上算「佔住」的半寬（公尺）
const SW_PIVOT = 3.2, SW_LEN = 7.0;          // 砲身轉軸離台頂多高、砲身多長（開火的砲口在這裡，71-cannon-draw 也照這個畫）
function cannonSetup() {
  const L = S.lv.cannon; S.cannon = null; if (!L) return;
  S.cannon = { x: L.x, y: L.y, hw: L.hw || SW_HW, ang: Math.PI / 2, load: -1, flash: 0, recoil: 0, shots: [0, 0] };
}
// 這個兵站在台頂上
function onMesa(u) { const C = S.cannon; return !!C && u.alive && !u.def.big && Math.abs(u.x - C.x) < C.hw && u.y > C.y - 0.7 && u.y < C.y + 5 && !u.air; }
function mesaCount(side) { let n = 0; for (const u of S.team[side].units) if (onMesa(u)) n++; return n; }
// 現在誰佔住石台（台頂上的兵比對方多）：0、1；一樣多（或都沒有人）：-1
function mesaHeld() { const a = mesaCount(0), b = mesaCount(1); return a > b ? 0 : b > a ? 1 : -1; }
// 換人的那一刻（endTurn）：照台頂上的兵決定大砲裝不裝填
function cannonTurnEnd() {
  const C = S.cannon; if (!C) return;
  const h = mesaHeld();
  if (C.load >= 0 && h !== C.load) { ev('swoff', C.x, C.y + 4, C.load); C.load = -1; }
  if (h >= 0 && C.load !== h && h === S.turn) { C.load = h; ev('swload', C.x, C.y + 4, h); }
}
// 這一邊開火（simFire）：大砲裝填好、台頂上還是只有這一邊的兵，就排一砲在齊射裡
function cannonVolley(side, q, t0) {
  const C = S.cannon; if (!C) return;
  if (C.load === side && mesaHeld() === side) q.push({ t: t0 + 0.9, sw: side });          // 50-sim 的齊射隊伍：sw 這一筆是大砲（沒有兵）
  else if (C.load === side) { ev('swoff', C.x, C.y + 4, side); C.load = -1; }
}
const _cv = [0, 0];
function cannonFire(side) {
  const C = S.cannon; if (!C || C.load !== side || mesaHeld() !== side) return;
  C.load = -1;
  const tg = S.st[1 - side], a = side === 0 ? 0.62 : Math.PI - 0.62, mx = C.x + Math.cos(a) * (SW_LEN + 0.4), my = C.y + SW_PIVOT + Math.sin(a) * (SW_LEN + 0.4);          // 砲口（71-cannon-draw 的轉軸、砲身長）
  const tx = tg.cx + (rnd() - 0.5) * tg.w * 0.35, ty = tg.y0 + tg.h * (0.35 + rnd() * 0.3);
  aimFor(mx, my, tx, ty, 1.9, S.wind, _cv, S.gk || 1);
  spawnShot(side, WPN.shenwei.i, mx, my, _cv[0], _cv[1], 1, 0, 0, 1);
  C.recoil = 1; C.flash = 1; C.shots[side]++; S.chainT = S.time;
  ev('swfire', mx, my, side);
}
// 大砲的砲口慢慢轉：裝填了就轉向要打的那一邊，沒人就慢慢回到朝天
function cannonStep(dt) {
  const C = S.cannon; if (!C) return;
  const want = C.load === 0 ? 0.62 : C.load === 1 ? Math.PI - 0.62 : Math.PI / 2;
  C.ang += clamp(want - C.ang, -dt * 1.4, dt * 1.4);
  if (C.flash > 0) C.flash = Math.max(0, C.flash - dt * 2.5); if (C.recoil > 0) C.recoil = Math.max(0, C.recoil - dt * 1.8);
}

/* ---------- 飛兵 ---------- */
// 自己這一邊開火時：不在台上就飛上去（從城頂一躍）；在台上就射台上最近的敵兵
function flyerAct(u) {
  const C = S.cannon; if (!u.alive) return;
  if (!C || onMesa(u)) {          // 沒有石台的戰場（演武場）：一樣用短弩射最近的敵兵
    let best = null, bd = 1e9;
    for (const e of S.team[1 - u.side].units) if (e.alive && (!C || onMesa(e))) { const d = Math.hypot(e.x - u.x, e.y - u.y); if (d < bd && (C || d < 60)) { bd = d; best = e; } }
    if (!best) return;
    const mx = u.x + (best.x > u.x ? 0.7 : -0.7), my = u.y + 1.5;
    aimFor(mx, my, best.x, best.y + 0.9, Math.max(0.25, bd / 22), 0, _cv, 1);
    spawnShot(u.side, WPN.dart.i, mx, my, _cv[0], _cv[1], 1, 0, 0, 1);
    u.recoil = 1; ev('flyshot', mx, my, u.side);
    return;
  }
  const st = u.st, top = Math.max(st.y0 + st.h, u.y) + 1.6, sx = u.x;
  // 落點：台頂上自己這一半，避開已經站著的人
  const dir = u.side === 0 ? -1 : 1, taken = S.units.filter((q) => q !== u && q.alive && (onMesa(q) || flying(q))).map((q) => flying(q) && q.flyTo !== undefined ? q.flyTo : q.x);          // 還在空中的隊友：算他要落的那一點
  let lx = C.x + dir * 3.4;
  for (let k = 0; k < 6; k++) { const x = C.x + dir * (3.4 + (k % 3) * 1.1 + (k >= 3 ? 0.55 : 0)); if (taken.every((tx) => Math.abs(tx - x) > 0.9)) { lx = x; break; } }          // 站在大砲兩旁（大砲佔著中間）
  u.body.setTransform({ x: sx, y: top + u.bh / 2 }, 0);
  aimFor(sx, top, lx, C.y + 0.4, 1.35, 0, _cv, 1);
  u.body.setLinearVelocity({ x: _cv[0], y: _cv[1] }); u.body.setAwake(true);
  u.flyT = S.time; u.flyTo = lx; u.recoil = 1; S.chainT = S.time;
  ev('flyup', sx, top, u.side);
}
// 飛兵正在飛（剛起跳的三秒內）：開場護符不要把他的速度壓下來、出城也不送回去
function flying(u) { return !!(u.def.fly && u.flyT && S.time - u.flyT < 3); }

/* ---------- 盾衛：盾牌彈 ---------- */
const _pv = { y: 0, hit: false };
function _pvCb(f, p, n, fr) { if (f.isSensor()) return -1; const o = f.getUserData() || (f.getBody() && f.getBody().getUserData()); if (o && o.isUnit) return -1; _pv.y = p.y; _pv.hit = true; _pv.terr = f.getBody() === PH.ground; return fr; }          // 回傳 fr：只留最近的那一個
const _pvq = { hit: false };
function _pvAt(x, y) { _pv.hit = false; PH.world.rayCast({ x, y }, { x, y: y - 90 }, _pvCb); return _pv.hit ? { y: _pv.y, terr: _pv.terr } : null; }
// 飛到最高點：從那裡往下找第一個站得住的面（地面、石台、磚頂），立一面鐵盾牌
function paviseDrop(side, x, y, W) {
  const P = W.pavise, h = P.h;
  // 盾牌的左、中、右各往下找一次，立在最高的那個面上（只看中間那一條，常常一半插進旁邊的牆、別的盾牌裡）
  let gy = -1e9, terr = true;
  for (const dx of [-P.w / 2 + 0.05, 0, P.w / 2 - 0.05]) { const q = _pvAt(x + dx, y); if (q) { if (q.y > gy) gy = q.y; if (!q.terr) terr = false; } }
  if (gy < -1e8) { ev('pavisemiss', x, y, side); return; }
  // 立下去的地方已經有東西（落點正好在牆裡、旁邊的盾牌裡）：不立
  _pvq.hit = false; const lo = { x: x - P.w / 2 + 0.04, y: gy + 0.1 }, hi = { x: x + P.w / 2 - 0.04, y: gy + h - 0.05 };
  PH.world.queryAABB({ lowerBound: lo, upperBound: hi }, (f) => { if (f.isSensor() || f.getBody() === PH.ground) return true; const o = f.getUserData() || f.getBody().getUserData(); if (o && o.isUnit) return true; _pvq.hit = true; return false; });
  if (_pvq.hit) { ev('pavisemiss', x, gy + 1, side); return; }
  const b = mkBlock(S.rubble, { mat: M_IRON, kind: 'box', x, y: gy + h / 2 + 0.06, w: P.w, h, a: 0, awake: true });
  _pv.y = gy;
  if (terr && !S.soil && !S.floes) b.body.setType('static');          // 立在地上、石台上：盾牌腳插進土裡（打不倒，只打得碎）；立在城頂上的跟著城一起動。地面挖得動、會裂開的關卡不插（不然土挖掉了盾牌懸在半空）
  b.wt = 0; b.pavise = S.time; b.pvSide = side; b.hp = b.hm = P.hp * (side === 1 ? S.team[1].hpMul : 1); b.hitBy = side;
  // 每一邊最多立三面（最舊的那一面碎掉）
  const L = S.rubble.blocks.filter((q) => q.pavise && q.pvSide === side && !q.dead); if (L.length > 3) { L.sort((a, c) => a.pavise - c.pavise); blockKill(L[0], 2, K_CRUSH); }
  ev('pavisein', x, _pv.y + h, side);
}
