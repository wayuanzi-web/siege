/* ===== 54-dragon: 第三十六關「地龍」（第六篇最終關，借用 50-sim 的魔王框架：預告招式、三個階段、破綻）=====
   地龍盤在黃土高原底下：敵城是他的龍穴，龍頭探在龍穴頂上的大殿裡。地面是第三十一關那種炸得出坑的黃土（54-soil）。
   - 第一階段：地火連射（barrage：這一輪他那一邊打兩輪）、鑽地突襲（burrow：先預告你城底下的一處裂紋，
     他開火時從那裡鑽出來咬一口：底下挖空一個大坑、往上一炸，城往那一頭歪）
   - 第二階段起：地動山搖（quake：他開火時大地搖一秒多，你的城左右晃，疊得高的、底下空了的最容易垮）
   - 第三階段起：吞城（swallow：預告你城上直直的一整條，他開火時從底下整條吞掉：那一條的磚、兵重創，底下的土也被拖走）
   - 你開著護罩：鑽地、地動、吞城都擋得下（他頂到護罩就縮回土裡）
   - 放完地動、吞城他會累一回合（破綻：打他加倍）
   - 你的崩土兵挖得到龍穴的城腳：龍穴塌了，地龍摔下來扣一大截血（魔王框架的「城塌了」） */
const BOSS_LINES_DRAGON = {
  intro: '……是誰，在我的背上打洞？', castle: '我的龍穴……！', p2: '大地，給我翻身！', p3: '整座城——我一口吞下！', tired: '……呼……土好重……', lamp: '', core: '',
  hit: ['癢。', '土裡的小蟲子。', '再挖深一點啊！'], kill: ['吞了。', '回土裡去吧。'], die: '……我……回到……土裡……',
  next: { barrage: '地火，噴！', burrow: '我從你腳底下鑽出來。', quake: '這一輪，大地翻身！', swallow: '看準那一條——我要吞了它！' }
};
const DRAGON_MOVES = { burrow: 1, quake: 1, swallow: 1 };
// 地動山搖：搖多久（T）、左右的加速度是重力的幾倍（A）、一秒搖幾下（F）；越高的磚晃得越兇（城腳 lo 倍、城頂 hi 倍：整座城一起晃的話，城腳的摩擦就撐住了）
// 光靠搖，城不是整座撐住（沒事）就是整座垮掉：所以每塊磚先照高度裂一截（D：城頂的磚裂掉幾成），再搖一搖讓裂的地方鬆開
const QUAKE = { T: 1.4, A: 0.3, F: 1.6, lo: 0.2, hi: 1.4, D: 0.38 };
function dragonSetup() { S.dragon = S.lv.boss && S.lv.boss.lines === 'dragon' ? { mark: null, show: null } : null; S.quake = null; }
// 預告（bossRound 選好招的時候）：鑽地挑你城底下的一頭、吞城挑你城上的一條
function dragonMark(m) {
  const D = S.dragon; if (!D) return; D.mark = null;
  const st = S.st[0]; if (!st) return;
  if (m === 'burrow') {
    const x = rnd() < 0.5 ? st.x0 + 2.2 : st.x1 - 2.2;          // 挑城的一頭（挖在中間的話城基跨過坑，幾乎沒事）
    D.mark = { t: 'burrow', x, y: soilY(x), r: 4.4, t0: S.time };
  } else if (m === 'swallow') {
    const x = st.x0 + CS * 1.5 + rnd() * Math.max(1, st.w - CS * 3);
    D.mark = { t: 'swallow', x, hw: 1.6, y0: st.y0, y1: st.y0 + st.h, t0: S.time };
  } else if (m === 'quake') D.mark = { t: 'quake', t0: S.time };
}
// 地龍開火（bossVolley 排進齊射）：照預告放招；護罩開著就擋下來
function dragonAct(bu) {
  const D = S.dragon, M = D && D.mark; if (!M) return;
  D.mark = null;
  const st = S.st[0], sh = S.team[0].shield.on;
  if (sh) { const x = M.x !== undefined ? M.x : st.cx; ev('dragonblock', x, st.y0 + 1, M.t); ev('shieldhit', st.cx, st.y0 + st.h * 0.5, 0); return; }
  if (M.t === 'burrow') {
    const by = Math.max(soilBedY(M.x) + 0.5, soilY(M.x) - 1.6);
    soilCarve(M.x, by, M.r);
    physExplode(M.x, by + 0.8, WPN.dbite, 1, 1, 0, null, 0, 8);
    D.show = { t: 'burrow', x: M.x, y: soilY(M.x), a: 0, T: 1.8 };
    ev('dburrow', M.x, soilY(M.x), 1);
  } else if (M.t === 'swallow') {
    soilCarve(M.x, soilY(M.x) - 0.8, 2.6);
    // 只打真的跨進紅條裡的磚（磚的範圍跟紅條有交集）；長樑只打在紅條那一段（blockHurt 的落點給紅條中線）
    const k = Math.min(1, 0.85 * S.team[1].dmg / 0.6);
    for (const b of st.blocks) {
      if (b.dead || !b.body) continue;
      let lx = 1e9, ux = -1e9; for (let f = b.body.getFixtureList(); f; f = f.getNext()) { const A = f.getAABB(0); if (A.lowerBound.x < lx) lx = A.lowerBound.x; if (A.upperBound.x > ux) ux = A.upperBound.x; }
      if (ux < M.x - M.hw || lx > M.x + M.hw) continue;
      const p = b.body.getPosition(), cut = Math.min(ux, M.x + M.hw) - Math.max(lx, M.x - M.hw), frac = clamp(cut / Math.max(0.1, ux - lx), 0.35, 1);
      blockHurt(b, b.hm * k * frac, K_CRUSH, 1, clamp(M.x, lx, ux), p.y); if (!b.dead && b.body) b.body.applyLinearImpulse({ x: 0, y: b.mass * 4 * frac }, p, true);
    }
    for (const u of S.team[0].units) if (u.alive && Math.abs(u.x - M.x) < M.hw + 0.6) { hurtUnit(u, 46 * S.team[1].dmg, 1, K_CRUSH); if (u.alive && u.body) u.body.applyLinearImpulse({ x: (u.x < M.x ? -1 : 1) * u.mass * 3, y: u.mass * 5 }, u.body.getPosition(), true); }
    D.show = { t: 'swallow', x: M.x, y: st.y0, a: 0, T: 2.0, h: st.h };
    ev('dswallow', M.x, st.y0 + st.h * 0.4, 1);
  } else if (M.t === 'quake') {
    S.quake = { t: 0, T: QUAKE.T };
    const H = Math.max(4, st.h), k = S.team[1].dmg / 0.6;
    for (const b of st.blocks) {
      if (b.dead || !b.body || b.base || !b.inPlace) continue;
      const p = b.body.getPosition(), hf = clamp((p.y - st.y0) / H, 0, 1);
      blockHurt(b, (b.seg ? b.segM || b.hm : b.hm) * QUAKE.D * (0.25 + 0.75 * hf) * k, K_CRUSH, 1, p.x, p.y);
    }
    for (const u of S.team[0].units) if (u.alive) hurtUnit(u, 8 * k, 1, K_CRUSH);
    ev('dquake', st.cx, st.y0, 1);
  }
  S.chainT = S.time;
}
// 地動山搖：你的城（護罩罩住的不算）左右搖
const _qf = { x: 0, y: 0 };
function quakeForces(dt) {
  const Q = S.quake; Q.t += dt; if (Q.t > Q.T) { S.quake = null; return; }
  if (S.team[0].shield.on) return;          // 半路開了護罩：擋下來
  const st = S.st[0], env = Math.sin(Math.PI * Q.t / Q.T), a = GRAV * QUAKE.A * env * Math.sin(TAU * QUAKE.F * Q.t), H = Math.max(4, st.h);
  for (const b of S.blocks) {
    if (b.dead || !b.body || b.base || b.side !== 0 || b.body.getType() === 'static') continue;
    if (!b.body.isAwake()) b.body.setAwake(true);
    const p = b.body.getPosition(), w = QUAKE.lo + (QUAKE.hi - QUAKE.lo) * clamp((p.y - st.y0) / H, 0, 1);
    _qf.x = a * b.mass * w; _qf.y = 0; b.body.applyForceToCenter(_qf, true);
  }
  for (const u of S.team[0].units) if (u.alive && u.body) { _qf.x = a * u.mass * 0.6; _qf.y = 0; u.body.applyForceToCenter(_qf, true); }
}
function dragonStep(dt) { const D = S.dragon; if (D && D.show) { D.show.a += dt; if (D.show.a > D.show.T) D.show = null; } }
function dragonBusy() { return !!S.quake; }
