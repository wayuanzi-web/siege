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
const QUAKE_T = 1.3, QUAKE_A = 0.42, QUAKE_F = 2.3;          // 地動山搖：搖多久、左右的加速度是重力的幾倍、一秒搖幾下
function dragonSetup() { S.dragon = S.lv.boss && S.lv.boss.lines === 'dragon' ? { mark: null, show: null } : null; S.quake = null; }
// 預告（bossRound 選好招的時候）：鑽地挑你城底下的一頭、吞城挑你城上的一條
function dragonMark(m) {
  const D = S.dragon; if (!D) return; D.mark = null;
  const st = S.st[0]; if (!st) return;
  if (m === 'burrow') {
    const ends = [st.x0 + 2.2, st.x1 - 2.2, st.cx + (rnd() - 0.5) * st.w * 0.3], x = ends[rnd() < 0.75 ? ri(2) : 2];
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
    for (const b of st.blocks) {
      if (b.dead || !b.body) continue;
      const p = b.body.getPosition(), hw = M.hw + Math.max(b.w, b.h) * 0.3;
      if (Math.abs(p.x - M.x) < hw) { blockHurt(b, b.hm * 0.95, K_CRUSH, 1, p.x, p.y); if (!b.dead && b.body) b.body.applyLinearImpulse({ x: 0, y: b.mass * 4 }, p, true); }
    }
    for (const u of S.team[0].units) if (u.alive && Math.abs(u.x - M.x) < M.hw + 0.6) { hurtUnit(u, 46 * S.team[1].dmg, 1, K_CRUSH); if (u.alive && u.body) u.body.applyLinearImpulse({ x: (u.x < M.x ? -1 : 1) * u.mass * 3, y: u.mass * 5 }, u.body.getPosition(), true); }
    D.show = { t: 'swallow', x: M.x, y: st.y0, a: 0, T: 2.0, h: st.h };
    ev('dswallow', M.x, st.y0 + st.h * 0.4, 1);
  } else if (M.t === 'quake') {
    S.quake = { t: 0, T: QUAKE_T };
    ev('dquake', st.cx, st.y0, 1);
  }
  S.chainT = S.time;
}
// 地動山搖：你的城（護罩罩住的不算）左右搖
const _qf = { x: 0, y: 0 };
function quakeForces(dt) {
  const Q = S.quake; Q.t += dt; if (Q.t > Q.T) { S.quake = null; return; }
  const env = Math.sin(Math.PI * Q.t / Q.T), a = GRAV * QUAKE_A * env * Math.sin(TAU * QUAKE_F * Q.t);
  for (const b of S.blocks) {
    if (b.dead || !b.body || b.base || b.side !== 0 || b.body.getType() === 'static') continue;
    if (!b.body.isAwake()) b.body.setAwake(true);
    _qf.x = a * b.mass; _qf.y = 0; b.body.applyForceToCenter(_qf, true);
  }
  for (const u of S.team[0].units) if (u.alive && u.body) { _qf.x = a * u.mass * 0.6; _qf.y = 0; u.body.applyForceToCenter(_qf, true); }
}
function dragonStep(dt) { const D = S.dragon; if (D && D.show) { D.show.a += dt; if (D.show.a > D.show.T) D.show = null; } }
function dragonBusy() { return !!S.quake; }
