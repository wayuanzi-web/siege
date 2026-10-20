/* ===== 52-ai: 敵軍怎麼瞄準。測試用的自動玩家也用同一套，只是手多穩、會不會用倍增符不同 ===== */
function aiInit(T, p, D) {
  T.ai = {
    err: (p.err === undefined ? 5 : p.err) * D.aiErr,       // 落點誤差（戰場單位）
    think: p.think || 1.1,                                   // 輪到自己之後想多久才開火
    gate: p.gate === undefined ? 0.6 : p.gate,               // 這一輪會去找倍增符的機率
    hate: p.hate || 0,                                       // 會去打對方倍增符的機率
    skill: p.skill || 0,                                     // 連珠砲集滿之後拿來用的機率
    sh: p.sh || 0,                                           // 對方開火時會開護罩的機率（只有自動玩家有；敵軍不會開罩）
    guard: p.guard === undefined ? 1 : p.guard,              // 會不會打氣球、光球、天燈
    lob: p.lob || 0,                                         // 偏好吊高砲的程度
    flat: p.flat || 0,                                       // 測試用：只打仰角小於這個（弧度）的平射（模仿看著虛線直直瞄的真人）
    warm: p.warm || 1,                                       // 第一回合還在試射：落點誤差是平常的幾倍（第二篇敵軍火力大，開場不能一輪就打倒你的兵）
    sap: p.sap === undefined ? 1 : p.sap,                    // 這一輪會考慮「打牆腳、打柱子」的機率（不然就只瞄兵和火藥桶）
    st: 0, t: 0, fireAt: 0, cand: [], top: [], ci: 0, best: null, bs: 0, px: T.aim[0], py: T.aim[1], lead: null, useGate: true, mult: 1, warn: 1
  };
}
const _av = [0, 0], _gp = [0, 0];
/* 城破才是勝負：瞄準的時候要算「這一發大概能讓對面城樓少掉多少」。
   每塊磚撐著多少東西（sup）：上面跟它左右重疊的磚，照份量和重疊的比例加起來——打掉它，上面的會跟著垮 */
function supInit(st) {
  const L = st.blocks.filter((b) => b.wt > 0 && !b.prop && !b.dead);
  for (const b of L) {
    let s = 0; const bx0 = b.x0 - b.w / 2, bx1 = b.x0 + b.w / 2;
    for (const a of L) { if (a === b || a.y0 <= b.y0 + 0.1) continue; const ov = Math.min(bx1, a.x0 + a.w / 2) - Math.max(bx0, a.x0 - a.w / 2); if (ov > 0.05) s += a.wt * Math.min(1, ov / a.w); }
    b.sup = s;
  }
}
// 打在 (x, y)：w 這種砲彈、威力 amp 倍，大概讓對面城樓少掉幾成完整度（0..1）
// 一種砲彈一輪大概多大威力（估分數、挑帶頭的兵用）：特殊的兵器照 ai 寫的（黏性炸藥、子母彈、鑽頭……不是一次炸開）
function wPower(w) { return w.ai ? w.ai.dmg : w.dmg * (w.n || 1) * (w.fan || 1); }
function aiStructVal(side, x, y, w, amp) {
  const st = S.st[1 - side]; if (!st || !(st.hp0 > 0) || !w) return 0;
  const r = Math.max(1.4, (w.ai ? w.ai.r : w.r) || 1.0) * 1.1, dmg = wPower(w) * (amp || 1);
  let v = 0;
  for (const b of st.blocks) {
    if (b.dead || !b.inPlace || b.lost || !(b.wt > 0)) continue;
    const p = b.body.getPosition(), d = Math.max(0, Math.hypot(p.x - x, p.y - y) - Math.max(b.w, b.h) * 0.45);
    if (d > r) continue;
    const take = Math.min(1, dmg * (1 - d / r) * DM[w.kind][b.mat] / Math.max(1, b.hp));
    v += b.wt * 0.5 * take + (take >= 0.95 ? b.wt * 0.5 + (b.sup || 0) * 0.45 : 0);
  }
  return Math.min(1, v / st.hp0);
}
/* 打在 (x, y) 的分數：照「離打贏還差多少」算進度——城樓少掉的完整度佔城防條的幾成，兵少掉的血佔對面全部兵力的幾成，
   兩樣取大的再加一點小的。AI_PK：進度一成值多少分（打中機關、繩子這些特定目標是 1 × 目標的權重） */
const AI_PK = 10;
function aiPtScore(side, x, y, w, amp, direct) {
  const F = S.team[1 - side]; let hpAll = 0; for (const u of F.units) if (u.alive) hpAll += Math.max(1, u.hp);
  const ud = (w ? (w.ai ? w.ai.ud : (w.ud || 8) * (w.n || 1) * (w.fan || 1)) : 10) * (amp || 1), r = Math.max(1.2, (w && (w.ai ? w.ai.r : w.r)) || 1.0);
  let dmg = 0;
  for (const u of F.units) {
    if (!u.alive) continue;
    const d = u === direct ? 0 : Math.hypot(u.x - x, u.y + 1.5 - y); if (d >= r + 1) continue;
    dmg += Math.min(u.hp, ud * (u === direct ? 1 : 0.7 * (1 - d / (r + 1)))) * (u.def.big ? 1 + BOSS_W * 2 : 1) * (u.flag ? 3 : 1);          // 扛帥旗的兵：打倒他就破城
  }
  const su = hpAll > 0 ? dmg / hpAll : 0;
  let sv = aiStructVal(side, x, y, w, amp) / (1 - fallTh());
  if (S.soil) sv += soilAiVal(side, x, y, w, amp) / (1 - fallTh());          // 第三十一關：挖城腳下的土
  if (S.boss && side === 0) sv *= 0.3;          // 魔王城：城不會破，打城只是順便（壓到魔王、打掉魔晶另外算）
  if (S.beast && side === 0) sv += beastPtVal(x, y, w, amp);          // 機關巨獸：沒有城，打在牠身上扣多少血
  return (Math.max(su, sv) + 0.35 * Math.min(su, sv)) * AI_PK;
}
const BOSS_W = 0.9;      // 魔王關：自動玩家特別想打魔王（打倒他才算贏，其他的兵只是順便）
// 從砲口 (mx,my) 出發，tau 秒後要到 (tx,ty)，需要的初速（把風算進去）
// gk、spd：這種砲彈的重力剩幾倍、打出去比瞄準的快幾倍（狙擊彈）。回傳的是「瞄準」的那個速度
function aimFor(mx, my, tx, ty, tau, wind, out, gk, spd, torp) {
  const s = spd || 1;
  if (S.deep && !torp) { deepAim(mx, my, tx, ty, tau, GRAV * (gk || 1), out); out[0] /= s; out[1] /= s; return out; }          // 第三十二關：水裡有阻力
  out[0] = (tx - mx - windDisp(wind, tau)) / tau / s; out[1] = (ty - my + 0.5 * GRAV * (gk || 1) * tau * tau) / tau / s; return out;
}
function aimOk(vx, vy, dir) {
  const fx = vx * dir; if (fx <= 0) return false;
  const v = Math.hypot(fx, vy), a = Math.atan2(vy, fx);
  return v >= VMIN && v <= VMAX && a >= ANG_MIN && a <= ANG_MAX;
}
function gatePosAt(g, t, out) {
  const mv = g.move, age = t - g.born; out[0] = g.x; out[1] = g.y;
  if (!mv) return out;
  if (mv.t === 'bob') { out[0] = g.bx; out[1] = g.by + mv.a * tri(age / mv.per + g.ph); }
  else if (mv.t === 'slide') { out[0] = g.bx + mv.a * tri(age / mv.per + g.ph); out[1] = g.by; }
  else if (mv.t === 'orbit') { const a = age / mv.per * TAU + g.ph * TAU; out[0] = g.bx + Math.cos(a) * mv.rx; out[1] = g.by + Math.sin(a) * mv.ry; }
  return out;
}
/* 試射一發（不影響戰局）：t0 是預計開火的時間（會動的符和結界要用那時候的位置）；wi 用哪一種砲彈（滾地、打水漂要看）。
   R.hit: 0 沒中、1 地面（含水面）、2 磚、3 兵、4 氣球／光球／天燈／浮空晶石、5 被擋（對方的符、冰鏡背面、結界、護城罩、黑洞）、6 繩索／鐵鍊（R.rope）；R.port 進了傳送門。
   R.mult：穿過幾倍的符（分成幾發）；R.amp：威力變成幾倍（滾地、打水漂、噴流、彈簧板）；R.fire、R.zap、R.frost：著火、帶電、結霜。
   path：給一個陣列就把每一步的位置記下來（瞄準線照著真的彈道畫：碰到冰鏡、噴流、黑洞會轉彎） */
const _tr = { hit: 0, x: 0, y: 0, t: 0, mult: 1, gm: 0, o: null, obj: null, lan: null, gate: null, port: false, warp: false, rope: null, amp: 1, fire: false, zap: false, frost: false, roll: false, ev: false, ex: 0, ey: 0, evx: 0, evy: 0, et: 0 };
const _tv = [0, 0];
function simTrace(side, mx, my, vx, vy, wind, t0, kmax, wi, path) {
  const R = _tr; R.hit = 0; R.mult = 1; R.gm = 0; R.o = null; R.obj = null; R.lan = null; R.gate = null; R.port = false; R.warp = false; R.rope = null; R.amp = 1; R.fire = false; R.zap = false; R.frost = false; R.roll = false; R.ev = false; R.split = false;
  const dt = 1 / 30, own = S.st[side], foeT = S.team[1 - side], fst = S.st[1 - side], forces = AMP.jets.length || AMP.holes.length || AMP.vorts.length, gust = S.gust;
  if (wi === undefined) wi = 0;
  const W = WL[wi], gk = (W.gk || 1) * (S.gk || 1);          // S.gk：第二十八關太空裡重力小
  if (W.spd) { vx *= W.spd; vy *= W.spd; }          // 狙擊彈：打出去比瞄準的快
  // 這裡一步走 1/30 秒，戰局是 1/60 秒；補上兩者每一步差的那一點，落點才會跟真的打出去一樣
  const cy = GRAV * gk * STEP * STEP, cx = -wind * STEP * STEP;
  const bst = W.boost && S.team[side] && S.team[side].ai ? W.boost : null; let boosted = false;          // 推進彈（第二十八關）：自動玩家飛了 at 秒自己加速
  let x = mx, y = my, mask = 0, t = 0, inOwn = !TRACE_OUT, mass = 1, flag = F_IN, kk = 0, a0 = 0, a1 = 0, rolling = false, pierced = 0;
  if (path) path.length = 0;
  // 這一發「第一件事」發生在哪裡（先碰到的符、冰鏡、彈簧板、稜鏡、雷雲、地火、噴流、水面、滾地，都沒有就是落點）：齊射的其他兵瞄這一點
  const evt = (ex, ey, evx, evy) => { if (!R.ev) { R.ev = true; R.ex = ex; R.ey = ey; R.evx = evx; R.evy = evy; R.et = t; } };
  const end = (h) => { evt(R.x, R.y, vx, vy); R.hit = h; R.t = t; R.amp = mass; R.fire = (flag & F_FIRE) !== 0; R.zap = (flag & F_ZAPC) !== 0; R.frost = (flag & F_FROST) !== 0; if (path) path.push(R.x, R.y); return R; };
  const load = () => { SA.x = x; SA.y = y; SA.vx = vx; SA.vy = vy; SA.mass = mass; SA.flag = flag; SA.k = kk; SA.a0 = a0; SA.a1 = a1; SA.side = side; SA.wi = wi; SA.o = null; };
  kmax = kmax || 150;
  for (let k = 0; k < kmax; k++) {
    t += dt;
    if (rolling) {
      // 滾地砲：沿著地面滾（一步拆成兩小步，跟戰局的步長一樣）
      if (foeT.shield.on && inBubble(fst, x, y)) { R.x = x; R.y = y; return end(5); }
      load(); let r = rollMove(dt / 2, true); if (!r) r = rollMove(dt / 2, true);
      x = SA.x; y = SA.y; vx = SA.vx; vy = SA.vy; mass = SA.mass; flag = SA.flag;
      if (r === 1) { R.o = SA.o; R.x = SA.hx; R.y = SA.hy; return end(SA.o ? (SA.o.isBlock ? 2 : SA.o.isUnit ? 3 : 1) : 1); }
      if (r === 2) rolling = false;
      if (path) path.push(x, y);
      continue;
    }
    const wk = gust ? (t - dt * 0.5 >= gust.t ? gust.w : wind) : wind;          // 陣風（第十四關）：這一步吃的風
    if (bst && !boosted && t >= bst.at) { boosted = true; vx *= bst.k; vy *= bst.k; mass *= bst.m; }
    let dnx = 0, dny = 0;
    if (S.deep) { let px = x, py = y; for (let q2 = 0; q2 < 2; q2++) { _tv[0] = vx; _tv[1] = vy; deepMove(W, gk, STEP, py, _tv); vx = _tv[0]; vy = _tv[1]; px += vx * STEP; py += vy * STEP; } dnx = px; dny = py; }          // 第三十二關：水裡照戰局一樣一小步一小步走（瞄準線才準）
    else { vy -= GRAV * gk * dt; vx += wk * dt; }
    if (W.mirage && vy <= 0 && t > 0.25 && !inOwn) { R.x = x; R.y = y; return end(7); }          // 鏡影彈（第三十關）：飛到最高點就停下來變成鏡子（瞄準線畫到這裡）
    if (!R.ev) { for (const o of AMP.jets) if (x > o.x0 && x < o.x1 && Math.abs(y - o.y) < o.hh && vx * o.U > 0) evt(x, y, vx, vy); for (const o of AMP.holes) if (o.on && (x - o.x) * (x - o.x) + (y - o.y) * (y - o.y) < o.R * o.R) evt(x, y, vx, vy); }
    if (forces) { load(); const f = ampForces(dt); if (f === 2) { R.x = x; R.y = y; return end(5); } vx = SA.vx; vy = SA.vy; mass = SA.mass; kk = SA.k; }
    let nx = S.deep ? dnx : x + vx * dt + (gust ? -wk * STEP * STEP : cx), ny = S.deep ? dny : y + vy * dt + cy;
    for (const g of S.gates) {
      if (g.dead || (mask & g.bit)) continue;
      gatePosAt(g, t0 + t, _gp);
      if ((x < _gp[0] - 9 && nx < _gp[0] - 9) || (x > _gp[0] + 9 && nx > _gp[0] + 9)) continue;
      if (segHit(x, y, nx, ny, _gp[0] - g.dx, _gp[1] - g.dy, _gp[0] + g.dx, _gp[1] + g.dy) < 0) continue;
      mask |= g.bit;
      if (g.owner === 3) R.mult *= 0.5;
      else if (g.owner === 2 || g.owner === side) { R.mult *= g.mult; R.gm |= g.bit; evt(nx, ny, vx, vy); }
      else { R.gate = g; R.x = nx; R.y = ny; return end(5); }
    }
    for (const o of S.objs) {
      if (o.t === 'mirror' || o.t === 'spring' || o.t === 'prism' || o.t === 'cloud' || o.t === 'bmirror') {
        load(); SA.nx = nx; SA.ny = ny;
        const ivx = vx, ivy = vy, r = ampObj(o);
        if (!r) continue;
        if (r === 2) { R.x = SA.hx; R.y = SA.hy; return end(5); }
        if (r === 3) { evt(nx, ny, ivx, ivy); R.split = true; R.mult *= 3; mass *= Math.pow(3, -SPLIT_P); flag |= F_SPLIT | F_ZAPC; continue; }
        if (r === 4) { evt(nx, ny, ivx, ivy); flag = SA.flag; continue; }
        evt(SA.hx, SA.hy, ivx, ivy);
        x = SA.x; y = SA.y; vx = SA.vx; vy = SA.vy; nx = SA.nx; ny = SA.ny; flag = SA.flag; mass = SA.mass; kk = SA.k;
      } else if (o.t === 'warp') {
        // 傳送門（第四篇）：穿進入口，從出口往下出來（跟戰局一樣）
        if (o.side !== side || !o.on || !(o.oy > 0) || (flag & F_PORT) || !warpEnter(o, x, y, nx, ny)) continue;
        evt(nx, ny, vx, vy); R.warp = true;
        x = nx = o.ox; y = ny = o.oy; vy = warpVy(o, vy); vx = warpVx(o, vx); flag = (flag | F_PORT) & ~F_IN; inOwn = false;
      } else if (o.t === 'portal') {
        if (o.owner !== side) continue;
        // 傳送門會上下飄：用砲彈飛到那裡時門的位置
        const py = o.mv ? o.by + o.mv.a * tri((t0 + t) / o.mv.per + (o.mv.ph || 0)) : o.y, dx = nx - o.x, dy = ny - py;
        if (dx * dx + dy * dy < o.r * o.r) { evt(nx, ny, vx, vy); R.port = true; R.x = o.ex; R.y = fst.y1; return end(2); }
      } else if (o.t === 'geyser') {
        if (o.on && !(flag & F_FIRE) && Math.abs(nx - o.x) < o.w && ny < o.base + o.hgt && ny > o.base - 2) { flag |= F_FIRE; evt(nx, ny, vx, vy); }
      } else if (o.t === 'lantern') {
        // 天燈不擋砲彈：打中了照樣往前飛
        if (o.hp > 0 && !R.lan) { const dx = nx - o.x, dy = ny - o.y; if (dx * dx + dy * dy < o.r * o.r) R.lan = o; }
      } else if (o.t === 'balloon' || o.t === 'orb' || o.t === 'tether' || o.t === 'lift') {
        if (o.side === side || o.hp <= 0) continue;
        const dx = nx - o.x, dy = ny - o.y; if (dx * dx + dy * dy < o.r * o.r) { R.obj = o; R.x = nx; R.y = ny; return end(4); }
      } else if (o.t === 'coupler') {
        if (o.side === side || o.cut) continue;
        if (segDist(o.x, o.y, x, y, nx, ny) < o.r) { R.obj = o; R.x = nx; R.y = ny; return end(4); }
      } else if (o.t === 'charge') {
        if (o.side === side || o.hp <= 0 || o.go) continue;
        if (segDist(o.x, o.y, x, y, nx, ny) < o.r) { R.obj = o; R.x = nx; R.y = ny; return end(4); }
      } else if (o.t === 'gear') {
        // 齒輪砲台（第二十七關）：對方的砲彈打中齒輪，齒輪轉一格（R.gearD 往哪邊轉）
        if (o.side === side || side > 1) continue;
        if (segDist(o.x, o.y, x, y, nx, ny) < GEAR_R) { R.obj = o; R.gearD = gearSpin(x, y, nx, ny, vx, vy, o); R.x = nx; R.y = ny; return end(4); }
      } else if (o.t === 'barrier' && side === 0) {
        const d0 = Math.hypot(x - o.x, y - o.y), d1 = Math.hypot(nx - o.x, ny - o.y);
        if (d0 > o.R && d1 <= o.R && barrierSeg(o, nx, ny)) { R.x = nx; R.y = ny; return end(5); }
      }
    }
    if (S.ropes.length && !W.stick && !W.drill) { const rc = ropeCross(x, y, nx, ny, side); if (rc) { R.rope = rc.r; R.x = x + (nx - x) * rc.t; R.y = y + (ny - y) * rc.t; return end(6); } }          // 黏性炸藥、鑽頭穿過繩子（跟戰局一樣）
    if (foeT.shield.on && inBubble(fst, nx, ny)) { R.x = nx; R.y = ny; return end(5); }
    const h = rayShot(x, y, nx, ny, side, inOwn);
    const wt = S.water ? waterCross(x, y, nx, ny) : -1;
    if (wt >= 0 && (!h || wt < RAY.f)) {
      if (AMP.skip) { load(); SA.nx = nx; SA.ny = ny; const ivx = vx, ivy = vy; if (waterSkip(wt)) { evt(SA.hx, SA.hy, ivx, ivy); x = SA.x; y = SA.y; vx = SA.vx; vy = SA.vy; mass = SA.mass; kk = SA.k; if (path) path.push(x, y); continue; } }
      R.x = x + (nx - x) * wt; R.y = S.water.y; return end(1);
    }
    if (S.sand) { const st2 = sandCross(x, y, nx, ny); if (st2 >= 0 && (!h || st2 < RAY.f)) { R.x = x + (nx - x) * st2; R.y = S.sand.y; return end(1); } }          // 流沙（第二十二關）：沙面擋住，打不到陷在沙裡的東西
    if (h) {
      // 狙擊彈穿過一層木牆：接著往後算
      if (h === 2 && W.pierce && pierced < W.pierce && RAY.o && (RAY.o.mat === M_WOOD || RAY.o.mat === M_BAMBOO || RAY.o.mat === M_ROOF || RAY.o.mat === M_GLASS || RAY.o.mat === M_CLAY)) { const sp = Math.hypot(vx, vy) || 1; pierced++; x = RAY.x + vx / sp * 0.25; y = RAY.y + vy / sp * 0.25; vx *= 0.85; vy *= 0.85; inOwn = false; if (path) path.push(x, y); continue; }
      if (h === 1 && !RAY.o && (W.ram || (AMP.roll && rollOk(RAY.x, side, wi, vx, vy)))) { evt(RAY.x, RAY.y, vx, vy); load(); rollStart(RAY.x); x = SA.x; y = SA.y; vx = SA.vx; vy = 0; if (W.ram) { vx = (side === 0 ? 1 : -1) * Math.max(Math.abs(vx), W.ram.v); SA.vx = vx; } flag = SA.flag; a0 = SA.a0; a1 = SA.a1; rolling = true; R.roll = true; if (path) path.push(x, y); continue; }          // 撞木（第二十九關）落地就滾
      R.o = RAY.o; R.x = RAY.x; R.y = RAY.y; return end(h);
    }
    if (inOwn && t > 0.3 && (nx < own.x0 - 1 || nx > own.x1 + 1 || ny > (own.ys1 || own.y1) + 4)) inOwn = false;
    if (nx < -40 || nx > VIEW_W + 40 || ny < -30) { R.x = nx; R.y = ny; return end(0); }
    x = nx; y = ny;
    if (path) path.push(x, y);
  }
  R.x = x; R.y = y; return end(0);
}
/* ---------- 齊射收斂：全隊打同一個點 ----------
   帶頭的兵照瞄準的角度和力道打；他那一發「第一件事」的位置（先碰到的機關，沒有就是落點）是全隊的目標點。
   其他兵各自從自己的砲口算一個打得到那一點、到的時候方向也差不多的初速（穿過同一道符、打在冰鏡同一個地方、落在山坡同一個點），
   算不出來（仰角、力道超出範圍）就照帶頭的角度打 */
function ableUnit(u) { return u.alive && !!u.w && u.frozen <= 0 && u.stun <= 0 && !u.sunk; }          // sunk：陷在流沙裡（第二十二關）
function volleyLead(T) {
  const L = T.ai && T.ai.lead; if (L && ableUnit(L)) return L;
  for (const u of T.units) if (ableUnit(u)) return u;
  return null;
}
// 兵 u 的砲口
const _mz = [0, 0];
function muzzle(u, dir) { const big = u.def.big ? MUZ_BIG : 1; if (u.w && u.w.phys) { _mz[0] = u.x + dir * 1.5; _mz[1] = u.y + 2.7; } else { _mz[0] = u.x + dir * 1.3 * big; _mz[1] = u.y + 2.3 * big; } return _mz; }
const _ve = { ok: false, x: 0, y: 0, vx: 0, vy: 0 };
function volleyEvent(side, lead, ax, ay) {
  const T = S.team[side], m = muzzle(lead, T.dir), R = simTrace(side, m[0], m[1], ax, ay, S.wind, S.time, undefined, lead.w ? lead.w.i : 0);
  _ve.ok = R.ev; _ve.x = R.ex; _ve.y = R.ey; _ve.vx = R.evx; _ve.vy = R.evy; return _ve;
}
const _va = [0, 0], _vf = [0, 0];
function volleyAim(side, u, ax, ay, E, out) {
  out[0] = ax; out[1] = ay;
  if (!E || !E.ok || S.astro) return out;          // 太空（第二十八關）：衛星把彈道吸彎，算不準收斂；全隊照帶頭的角度和力道打
  const dir = S.team[side].dir, m = muzzle(u, dir), mx = m[0], my = m[1], wind = S.wind, ta = Math.atan2(E.vy, E.vx), sp0 = Math.hypot(E.vx, E.vy);
  const W = u.w || {}, g = GRAV * (W.gk || 1) * (S.gk || 1), spd = W.spd || 1;          // 狙擊彈：重力小、打出去比瞄準的快（算出來的初速再換回瞄準的速度）
  let best = 1e9;
  const deep = S.deep && !W.torp;          // 第三十二關：水裡有阻力
  for (let tau = spd > 1 ? 0.12 : 0.25; tau <= 4.5; tau += 0.05) {
    let vx, vy, avx, avy;
    if (deep) { deepAim(mx, my, E.x, E.y, tau, g, _va, _vf); vx = _va[0]; vy = _va[1]; avx = _vf[0]; avy = _vf[1]; }
    else { vx = (E.x - mx - windDisp(wind, tau)) / tau; vy = (E.y - my + 0.5 * g * tau * tau) / tau; avx = vx + windVel(wind, tau); avy = vy - g * tau; }
    if (!aimOk(vx / spd, vy / spd, dir)) continue;
    let da = Math.abs(Math.atan2(avy, avx) - ta); if (da > Math.PI) da = TAU - da;
    const err = da + 0.25 * Math.abs(Math.hypot(avx, avy) - sp0) / Math.max(10, sp0);
    if (err < best) { best = err; out[0] = vx / spd; out[1] = vy / spd; }
  }
  return out;
}
// 輪到自己：列出這一輪想試的打法
function aiBegin(T) {
  const A = T.ai, side = T.side, dir = T.dir, foeT = S.team[1 - side], fst = S.st[1 - side], wind = S.wind;
  A.warn = 1; A.st = 1; A.t = A.think * (0.8 + rnd() * 0.4); A.fireAt = S.time + A.t + 0.25; A.cand.length = 0; A.ci = 0; A.best = null; A.bs = 0.004; A.top = []; A.useGate = rnd() < A.gate; if (S.lv.wall) A.useGate = true;          // 天塹（第二十關）：不走門就打不到對面
  // 連珠集滿了：一輪到自己就先上膛（對方看得到，來得及開護罩），多想一下再打
  if (A.skill > 0 && T.ult.c >= T.ult.need && !T.ult.armed && rnd() < A.skill) { simSkill(side, 'ult'); A.t += 0.7; A.fireAt += 0.7; A.useGate = true; }
  let lead = null, bv = -1;
  for (const u of T.units) { if (!u.alive || !u.w || u.frozen > 0 || u.stun > 0 || u.sunk) continue; const v = wPower(u.w) + rnd() * 6; if (v > bv) { bv = v; lead = u; } }
  if (!lead) for (const u of T.units) if (u.alive) { lead = u; break; }
  // 對面垂著引信頭：有時候這一輪改由火油兵帶頭，專瞄引信頭（其他兵照同一個落點跟著打）
  const F = fst.fuse; let fuseMode = false;
  if (F && !F.done && !F.fronts.length && fuseOn(F, 0) && rnd() < 0.45 + (A.sap || 0) * 0.3) {
    const fu = T.units.find((u) => u.alive && u.w && u.w.kind === K_FIRE && u.frozen <= 0 && u.stun <= 0);
    if (fu) { lead = fu; fuseMode = true; }
  }
  A.lead = lead; if (!lead) return;
  const big = lead.def.big ? MUZ_BIG : 1, mx = lead.x + dir * 1.3 * big, my = lead.y + 2.3 * big;
  const tg = [];
  const night = !!S.lv.night;          // 第二十三關：看不見的兵、磚不瞄（看得見才瞄）
  for (const u of foeT.units) if (u.alive && (!night || litAt(u.x, u.y + 1.6))) tg.push({ x: u.x, y: u.y + 1.6 * (u.def.big ? MUZ_BIG : 1), w: 1.15 + (u.def.boss ? BOSS_W : 0) + (u.hp < u.hpMax * 0.4 ? 0.25 : 0) + (u.flag ? 2.5 : 0) + (u.tpr === S.round ? 0.4 : 0) + (S.cannon && onMesa(u) ? (S.cannon.load === 1 - side ? 2.2 : 1.2) : 0) });          // 第三十五關：台頂上的敵兵（大砲已經替他們裝填了就更要緊）          // 已經預告了這一輪要打的敵兵（第二十七關）：先打倒他
  // 對方黏在自己城上的炸藥：不拿砲打（全隊的砲會砸在自己城前），靠工兵拆、對方開火時開護罩悶熄（aiReact）
  if (A.guard > 0 && rnd() < A.guard) for (const o of S.objs) {
    if (o.t === 'lantern') tg.push({ x: o.x, y: o.y, w: 1.0, obj: o });
    else if ((o.t === 'balloon' || o.t === 'orb') && o.side !== side && o.hp > 0 && o.st === 'hover') tg.push({ x: o.x, y: o.y, w: o.t === 'orb' ? 3 : 1.9, obj: o });
  }
  {
    // 城身：火藥桶，再隨便挑幾塊還在原位的磚。兵腳下、身邊那一層的牆和柱子最值得打（打掉了人會跟著掉下去）；城基太厚，不打
    const cand = [];
    for (const b of fst.blocks) { if (b.dead) continue; if (b.mat === M_KEG) { if (!b.fuseKeg) tg.push({ x: b.body.getPosition().x, y: b.body.getPosition().y, w: 1.35 }); } else if (b.inPlace && !b.prop && !b.base && !b.beam && (!night || litAt(b.body.getPosition().x, b.body.getPosition().y))) cand.push(b); }          // 接著引信的火藥桶打不爆，不瞄
    if (rnd() < A.sap) for (let k = 0; k < 5 && cand.length; k++) {
      const b = cand[ri(cand.length)]; let w = 0.5;
      const bx = S.saw ? b.body.getPosition().x : b.x0, by = S.saw ? b.body.getPosition().y : b.y0;          // 天秤（第十九關）：城跟著巨樑歪了，照現在的位置瞄
      for (const u of foeT.units) if (u.alive && Math.abs(u.x - bx) < CS * 2.2 && u.y - by > -CS * 0.5 && u.y - by < CS * 2.6) { w = 0.8; break; }
      tg.push({ x: bx, y: by, w });
    }
    // 城樓的承重處：撐著最多東西的那幾塊（柱腳、樓板、牆腳）。打掉了上面整段垮
    const sup = cand.filter((b) => b.wt > 0 && (b.sup || 0) > 0.5).sort((a, b) => (b.sup + b.wt) - (a.sup + a.wt));
    for (let k = 0; k < Math.min(5, sup.length); k++) { const b = sup[k], p = b.body.getPosition(); if (rnd() < 0.35 + A.sap * 0.5) tg.push({ x: p.x, y: p.y, w: 1.0 }); }
  }
  if (A.hate > 0 && rnd() < A.hate) for (const g of S.gates) if (!g.dead && g.owner === 1 - side) tg.push({ x: g.x, y: g.y, w: 0.45 + 0.12 * g.mult, hg: g });
  // 第二篇的要害：吊著重物的繩子、鐵鍊（打斷了會砸下去），關卡自己指定的弱點（石碑、天秤的配重、塔腳……）
  for (const r of S.ropes) if (!r.cut && r.aw > 0 && r.side !== side && rnd() < A.sap + 0.25) { const e = ropeEnds(r); tg.push({ x: (e[0] + e[2]) / 2, y: (e[1] + e[3]) / 2, w: r.aw, rope: r }); }
  if (S.lv.weak && rnd() < A.sap + 0.25) for (const t of S.lv.weak(side)) tg.push(t);
  // 對面的機關：浮島的氣球（同一頭已經破了一顆的，另一顆特別值得打）、擋滾石的木樁、中間的大鐘、引信頭、船艙
  for (const o of S.objs) if (o.t === 'tether' && o.side !== side && o.hp > 0) {
    const mate = o.plat.teth.find((q) => q !== o && Math.abs(q.ax - o.ax) < CS * 3);
    tg.push({ x: o.x, y: o.y, w: mate && mate.hp <= 0 ? 1.9 : 1.05, obj: o });
  }
  // 擋滾石的木樁：對面城前半邊、低樓層還有幾個兵（滾石撞得到的），越多越值得打
  for (const R of S.rollers) if (R.to === 1 - side && !R.go && R.stake && !R.stake.dead && (side === 0 || rnd() < A.sap + 0.25)) {          // 敵軍不是每一輪都想得到
    const p = R.stake.body.getPosition(), ts = S.st[R.to]; let n = 0;
    for (const u of foeT.units) if (u.alive && u.y - ts.y0 < 13 && (ts.mirror ? u.x < ts.cx : u.x > ts.cx)) n++;
    tg.push({ x: p.x, y: p.y + R.stake.h * 0.2, w: 1.15 + 0.3 * Math.min(n, 2), blk: R.stake });
  }
  if (S.bell && S.bell.b.body) { const B = S.bell, p = B.b.body.getPosition(), v = B.b.body.getLinearVelocity(); if (v.x * v.x + v.y * v.y < 2) tg.push({ x: p.x - dir * B.b.w * 0.3, y: p.y, w: 1.0, blk: B.b }); }
  { const F = fst.fuse; if (F && !F.done && !F.fronts.length && fuseOn(F, 0) && T.units.some((u) => u.alive && u.w && u.w.kind === K_FIRE && u.frozen <= 0 && u.stun <= 0)) tg.push({ x: F.x[0], y: F.y[0] + 0.6, w: 1.5, fuse: F }); }
  if (fst.plat && fst.plat.comps && rnd() < A.sap + 0.35) for (const c of fst.plat.comps) {
    if (c.hp <= 0) continue;
    const q = polyCentroid(c.pts), wp = fst.plat.body.getWorldPoint({ x: q[0], y: q[1] }), wy = S.water ? S.water.y : 0;
    tg.push({ x: wp.x, y: Math.max(wy + 1.2, wp.y + 1), w: c.bow ? 0.95 : 0.7, hull: c });
  }
  if (fuseMode) { tg.length = 0; tg.push({ x: F.x[0], y: F.y[0] + 0.6, w: 1.5, fuse: F }); }
  if (S.soil && !fuseMode && rnd() < 0.35 + (A.sap || 0) * 0.5) soilAiTargets(side, fst, tg);          // 第三十一關：挖城腳
  // 這一關中間的放大（冰鏡、噴流、水面、雷雲、稜鏡、彈簧板、滾石坡）：瞄它的入口，打出去之後照最後打到什麼來評分
  if (S.gears && !fuseMode) { gearAiPrep(side); for (const o of S.gears) if (o.side !== side && Math.max(gearGain(side, o, 1), gearGain(side, o, -1)) > 0.3) tg.push({ x: o.x, y: o.y, w: 1, gear: o }); }          // 對方的齒輪砲台：轉一格就對著它自己的城
  if (!fuseMode && A.useGate) for (const p of ampAims(side)) tg.push({ x: p.x, y: p.y, w: p.w || 1, amp: 1, lo: p.lo, hi: p.hi });
  const LW = lead.w || {}, lgk = (LW.gk || 1) * (S.gk || 1), lsp = LW.spd || 1;
  for (const t of tg) for (let tau = t.lo || (lsp > 1 ? 0.3 : 0.7); tau <= (t.hi || 3.41); tau += 0.1) {
    aimFor(mx, my, t.x, t.y, tau, wind, _av, lgk, lsp, LW.torp);
    if (A.flat && Math.atan2(_av[1], Math.abs(_av[0])) > A.flat) continue;
    if (aimOk(_av[0], _av[1], dir)) A.cand.push({ vx: _av[0], vy: _av[1], tau, t });
  }
  A.mx = mx; A.my = my;
}
/* 一發試射值多少分：
   特定目標（機關、繩子、氣球、引信、船艙……）打中了算 1 × 目標的權重；沒打中、或是一般的目標，照這一發實際打到哪裡、打掉多少（aiGen）。
   再乘上放大（倍增符、滾地、打水漂……） */
function aiGen(T, R) {
  const A = T.ai, side = T.side, o = R.o, lw = A.lead && A.lead.w;
  if (R.port) return 0.85;
  if (R.hit === 6) return R.rope && R.rope.side === 1 - side ? 0.3 : 0;
  if (R.hit !== 1 && R.hit !== 2 && R.hit !== 3) return 0;
  if (R.hit === 2 && o && o.side === side) return 0;
  let sc = aiPtScore(side, R.x, R.y, lw, R.amp, R.hit === 3 && o && o.side === 1 - side ? o : null);
  if (lw && lw.ram && R.roll && R.hit === 2 && o && o.base && o.side === 1 - side) sc = aiPtScore(side, R.x + S.team[side].dir * CS * 0.6, R.y + CS, lw, R.amp * lw.ram.k, null);          // 撞木撞到城基：往上撞城基上面那一塊
  if (R.hit === 2 && o && o.mat === M_KEG && o.side === 1 - side && !o.fuseKeg) sc += 1.0;
  return sc;
}
function aiScore(T, t, R) {
  const A = T.ai, side = T.side;
  let sc = 0;
  if (t.amp) sc = aiHitScore(R, side, T);
  else {
    let hit = -1;
    if (t.obj) hit = (R.hit === 4 && R.obj === t.obj) || R.lan === t.obj ? 1 : 0;
    else if (t.hg) hit = R.hit === 5 && R.gate === t.hg ? 1 : 0;
    else if (t.rope) hit = R.hit === 6 && R.rope === t.rope ? 1 : 0;
    else if (t.blk) hit = R.hit === 2 && R.o === t.blk ? 1 : 0;
    else if (t.arm) hit = R.o === t.arm ? 1 : 0;
    else if (t.hull) hit = R.o === t.hull ? 1 : 0;
    else if (t.fuse) hit = Math.max(0, 1 - Math.hypot(R.x - t.x, R.y - t.y) / 3);
    else if (t.gear) hit = R.hit === 4 && R.obj === t.gear ? gearGain(side, t.gear, R.gearD) : 0;          // 齒輪砲台：轉完之後值多少
    else if (t.near) hit = R.hit ? Math.max(0, 1 - Math.hypot(R.x - t.x, R.y - t.y) / t.near) : 0;          // 炸在它附近就算（裝甲列車的連結器）
    const gen = aiGen(T, R);
    sc = hit >= 0 ? Math.max(hit * t.w, gen) : gen;          // 一般的目標只是用來列出彈道：分數照實際打到的算，不乘權重
  }
  if (sc <= 0) return 0;
  // 穿過倍增符分成好幾發：多打的那幾發也算（稜鏡分出去的散得很開，打得到同一個地方的少）。威力變大（滾地、打水漂……）在上面的分數裡已經算進去了
  const m = (R.mult < 1 ? R.mult : Math.pow(Math.min(R.mult, 200), R.split ? 0.15 : 1 - SPLIT_P)) * (R.fire || R.zap || R.frost ? 1.12 : 1);
  return sc * m;
}
const AI_ROB = 3;          // 看起來不錯的打法，照自己手抖的程度再多試射幾發，取平均（小小的目標、擦邊才打得到的，平均下來就不划算）
// 每一步試幾種（分散在好幾幀，不會卡）
function aiEval(T, budget) {
  const A = T.ai, side = T.side, wind = S.wind, wi = A.lead && A.lead.w ? A.lead.w.i : 0, sp = (A.lead && A.lead.w && A.lead.w.spd) || 1;          // sp：狙擊彈打出去比瞄準的快，手抖也要照比例縮（落點偏得一樣多）
  while (budget-- > 0 && A.ci < A.cand.length) {
    const c = A.cand[A.ci++], t = c.t, R = simTrace(side, A.mx, A.my, c.vx, c.vy, wind, A.fireAt, undefined, wi);
    let sc = aiScore(T, t, R); const mult = R.mult;
    if (sc <= 0) continue;
    if (sc > A.bs * 0.55 && A.err > 0.5) {
      const k = S.round <= (A.warmR || 1) ? A.warm : 1; let acc = sc; budget -= AI_ROB;          // warmR：第二十九關新來的守軍
      for (let j = 0; j < AI_ROB; j++) { const a = clampAim(c.vx + gauss() * A.err * k / (c.tau * sp), c.vy + gauss() * A.err * 0.7 * k / (c.tau * sp), T.dir); acc += aiScore(T, t, simTrace(side, A.mx, A.my, a[0], a[1], wind, A.fireAt, undefined, wi)); }
      sc = acc / (AI_ROB + 1);
    }
    sc *= (1 - 0.03 * Math.abs(c.tau - 1.8)) * (1 + A.lob * (c.tau - 1.6) * 0.25) * (0.9 + rnd() * 0.2);
    if (sc > A.bs) { A.bs = sc; A.best = c; A.mult = mult; }
    // 前幾名都留著：第一名要是會打到自己的城，就換下一個
    if (sc > 0.004) { c.sc = sc; c.mult = mult; const top = A.top; let i = top.length; while (i > 0 && top[i - 1].sc < sc) i--; if (i < 6) { top.splice(i, 0, c); if (top.length > 6) top.length = 6; } }
  }
}
// 試射的結果值多少（打到放大入口的那幾發：看最後打到什麼）
function aiHitScore(R, side, T) {
  const o = R.o, lw = T && T.ai && T.ai.lead && T.ai.lead.w;
  if (R.hit === 3 && o && o.side === 1 - side) return aiPtScore(side, R.x, R.y, lw, R.amp, o);
  if (R.hit === 2 && o && o.side === 1 - side && !o.frag) return Math.max(o.mat === M_KEG ? 1.0 : o.weak ? 1.1 : 0.4, aiPtScore(side, R.x, R.y, lw, R.amp, null));
  if (R.hit === 1 && !R.o) { const v = aiPtScore(side, R.x, R.y, lw, R.amp, null); if (v > 0.2) return v; }
  if (R.hit === 4 && R.obj && R.obj.side === 1 - side) return 1.0;
  if (R.hit === 6 && R.rope && R.rope.side === 1 - side) return 0.5 + (R.rope.aw || 0) * 0.3;
  if (R.port) return 0.85;
  if (R.hit === 2 && o && o.stake && o.stake.to === 1 - side) return 1.1;
  return 0;
}
// 用這個角度，自己人每一個開得了火的兵各試射一發：有沒有哪一發會落回自己的城上（後排的兵吊太高、水平速度太小就會）。順便回傳最多穿過幾倍的符
function aiVolley(T, vx, vy) {
  const ff = !!rules().ff, A = T.ai, dir = T.dir, lead = volleyLead(T), E = lead ? volleyEvent(T.side, lead, vx, vy) : null, ev = E ? { ok: E.ok, x: E.x, y: E.y, vx: E.vx, vy: E.vy } : null, v = [0, 0]; let wm = 1, own = false;
  for (const u of T.units) {
    if (!ableUnit(u)) continue;
    if (u === lead) { v[0] = vx; v[1] = vy; } else volleyAim(T.side, u, vx, vy, ev, v);
    if (u.turn) turnVec(u, v, dir);          // 被轉向的兵（第二十七關）
    const m = muzzle(u, dir), R = simTrace(T.side, m[0], m[1], v[0], v[1], S.wind, A.fireAt, undefined, u.w.i);
    if (R.mult > wm) wm = R.mult;
    if (R.hit === 2 && R.o && R.o.side === T.side && !R.o.frag) own = true;
    // 有誤傷的關：這一發炸開的地方離自己人太近也不行
    if (ff && R.hit) { const r = ((u.w.ai ? u.w.ai.r : u.w.r) || 1) + 1.2; for (const q of T.units) if (q.alive && Math.hypot(q.x - R.x, q.y + 1.5 - R.y) < r) { own = true; break; } }
  }
  _vol.mult = wm; _vol.own = own; return _vol;
}
const _vol = { mult: 1, own: false };
function aiChoose(T) {
  const A = T.ai, dir = T.dir, fst = S.st[1 - T.side], wind = S.wind;
  let b = A.best;
  // 第一名會打到自己的城：往下找一個不會的（都會的話還是用第一名）
  if (b && A.top && A.top.length > 1 && aiVolley(T, b.vx, b.vy).own) { for (let i = 1; i < A.top.length; i++) { const c = A.top[i]; if (!aiVolley(T, c.vx, c.vy).own) { b = c; A.best = c; A.mult = c.mult; break; } } }
  if (!b) {
    // 什麼都瞄不到：往對面城樓中段吊一發
    if (S.deep) { const LW = (A.lead && A.lead.w) || {}; aimFor(A.mx, A.my, fst.cx, fst.y0 + fst.h * 0.5, 2.0, wind, _av, (LW.gk || 1) * (S.gk || 1), LW.spd || 1, LW.torp); }          // 水裡：照帶頭那個兵的砲彈算（魚雷不吃水阻）
    else aimFor(A.mx, A.my, fst.cx, fst.y0 + fst.h * 0.5, 2.0, wind, _av, S.gk);
    const a = clampAim(_av[0], _av[1], dir);
    b = { vx: a[0], vy: a[1], tau: 2.0, t: { x: fst.cx, y: fst.y0 + fst.h * 0.5 } }; A.mult = 1;
  }
  // 手抖：落點偏掉一些
  const k = (S.round <= (A.warmR || 1) ? A.warm : 1) * (S.lv.night && b.t && !litAt(b.t.x, b.t.y) ? 2.2 : 1) * (S.objs.length && smokedSide(T.side) ? 2.2 : 1), ex = gauss() * A.err * k, ey = gauss() * A.err * 0.7 * k, sp = (A.lead && A.lead.w && A.lead.w.spd) || 1;          // 黑夜：瞄看不見的地方，手抖加倍          // 第三十三關：被煙幕罩住，手抖加倍
  let a = clampAim(b.vx + ex / (b.tau * sp), b.vy + ey / (b.tau * sp), dir);
  // 真的要打出去的這個角度（手抖之後），每個開得了火的兵各試射一發：最多會穿過幾倍的符。畫面上拿來預警「敵軍瞄準了倍增符」
  let v = aiVolley(T, a[0], a[1]);
  if (v.own) { const a2 = clampAim(b.vx, b.vy, dir), v2 = aiVolley(T, a2[0], a2[1]); if (!v2.own) { a = a2; v = v2; } }        // 手一抖就會砸到自己的城：這一發不抖
  A.px = a[0]; A.py = a[1]; A.warn = v.mult;
}
function aiStep(T, dt) {
  const A = T.ai; A.t -= dt;
  if (A.st === 9) { if (A.t <= 0) { A.st = 0; simFire(T.side); } return; }          // 預告過了（第二十七關）：照預告開火
  if (A.st === 0) aiBegin(T);
  if (A.st === 1) { if (!A.lead) { A.st = 2; A.px = T.aim[0]; A.py = T.aim[1]; } else { aiEval(T, 26); if (A.ci >= A.cand.length) { aiChoose(T); A.st = 2; } } }
  if (A.st === 2) {
    // 砲口轉過去（看得出來在瞄哪），時間到就開火
    const k = Math.min(1, dt * 6); simAim(T.side, T.aim[0] + (A.px - T.aim[0]) * k, T.aim[1] + (A.py - T.aim[1]) * k);
    if (A.t <= 0 && Math.hypot(A.px - T.aim[0], A.py - T.aim[1]) < 1.5) {
      simAim(T.side, A.px, A.py);
      A.st = 0; simFire(T.side);
    }
  }
}
// 自動玩家：對方開火時，有護城罩就看本事決定開不開
function aiReact(T) {
  const A = T.ai; if (!A || A.sh <= 0 || T.shield.c < T.shield.need || T.shield.on) return;
  if (S.beast && T.side === 1) return;          // 機關巨獸沒有城可以罩
  // 魔王城：看得到魔王預告的招式，連射、隕石雨的那一輪才開護罩（其他回合省著）
  let p = A.sh * 0.8;
  if (S.objs.some((o) => o.t === 'charge' && o.hp > 0 && o.side !== T.side && chargeOn(o) === T.side)) p = Math.min(1, A.sh * 1.6);          // 城上黏著對方的炸藥：開罩悶熄它
  if (S.boss && T.side === 0) p = S.boss.next === 'barrage' || S.boss.next === 'meteor' || S.boss.next === 'flip' || (S.boss.next === 'judge' && structFrac(0) > structFrac(1)) || (S.dragon && DRAGON_MOVES[S.boss.next]) ? Math.min(1, A.sh * 1.6) : A.sh * 0.25;          // 天秤審判：自己的城比較好才擋          // 天秤審判、乾坤倒轉（第三十關）：開罩擋
  if (S.cannon && S.cannon.load === 1 - T.side && mesaHeld() === 1 - T.side) p = Math.min(1, A.sh * 1.6);          // 第三十五關：神威大砲對準自己了
  // 機關巨獸：預告光束一定開；噴火、咬人、走到城下要踩城的那一回合看本事開；其他回合省著
  if (S.beast && T.side === 0) { const B = S.beast; p = B.next === 'beam' ? 1 : B.next === 'flame' || B.next === 'grab' || B.atWall ? Math.min(1, A.sh * 1.5) : A.sh * 0.2; }
  if (rnd() < p) simSkill(T.side, 'shield');
}
