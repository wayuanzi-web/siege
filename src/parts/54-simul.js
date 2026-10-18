/* ===== 54-simul: 第三十三關「雙城齊發」（第六篇）=====
   不再輪流：兩邊同時瞄、同時打。
   - 回合一開始，敵軍就在背景想這一輪要怎麼打（分幾幀算，你瞄準的時候算）；你一開火，敵軍同一刻也開火
   - 兩邊的砲彈在半空中撞在一起就一起炸掉（攔截）
   - 攔截兵：攔截彈飛過敵方砲彈旁邊（BURST_R 以內）就炸開，把附近的敵方砲彈一起炸掉；一路沒碰到就在落點小小一炸
   - 煙幕兵：煙幕彈落地冒出一大團煙；被罩住的那一邊，下一輪看不清楚（你：瞄準線只剩一小截；敵軍：手抖加倍）
   - 護罩：開火之前就要決定開不開（兩邊的砲彈同時飛過來） */
const CLASH_R = 0.95;          // 兩發砲彈離這麼近就撞在一起
const SMOKE_AIM = 0.42;        // 被煙罩住：瞄準線只畫前面幾秒
function simulOn() { return !!(S.lv && S.lv.simul); }
// 回合開始（startTurn(0)）：兩邊的護罩都收起來；敵軍開始在背景想這一輪
function simulBegin() {
  const B = S.team[1];
  if (B.shield.on) { B.shield.on = false; ev('shieldoff', 1); }
  if (B.ai) { aiBegin(B); B.ai.ready = false; }
}
// 你瞄準的時候：敵軍每一幀想一點（跟 aiStep 一樣，只是想好了不自己開火）
function simulStep() {
  const B = S.team[1], A = B.ai; if (!A || A.ready || A.st !== 1) return;
  if (!A.lead) { A.ready = true; A.px = B.aim[0]; A.py = B.aim[1]; return; }
  aiEval(B, 30); if (A.ci >= A.cand.length) { aiChoose(B); A.ready = true; }
  const k = 0.15; simAim(1, B.aim[0] + (A.px - B.aim[0]) * k, B.aim[1] + (A.py - B.aim[1]) * k);          // 砲口慢慢轉過去（看不出瞄哪，只看得出在動）
}
function simulFinish() {
  const B = S.team[1], A = B.ai; if (!A) return;
  if (A.st === 1) while (!A.ready) { if (!A.lead) { A.ready = true; A.px = B.aim[0]; A.py = B.aim[1]; break; } aiEval(B, 400); if (A.ci >= A.cand.length) { aiChoose(B); A.ready = true; } }
  if (A.ready) simAim(1, A.px, A.py);
  A.st = 0;
}
// simFire(0) 的最後：敵軍同一刻開火（兩邊的齊射排進同一條隊伍）
function simulFire() {
  simulFinish();
  const keep = S.vq.slice();
  S.simulIn = true; S.turn = 1; S.phase = 'aim'; simFire(1); S.turn = 0; S.simulIn = false;
  for (const e of keep) S.vq.push(e);
  S.vq.sort((a, b) => a.t - b.t); S.vqi = 0;
  ev('simulfire');
}

/* ---------- 半空中相撞、攔截彈 ---------- */
function clashStep() {
  for (let i = SH.n - 1; i >= 0; i--) {
    if (i >= SH.n) continue;
    const si = SH.side[i]; if (si > 1 || (SH.flag[i] & F_ROLL)) continue;
    const Wi = WL[SH.w[i]], R = Wi.burst ? Wi.burst.R : CLASH_R, x = SH.x[i], y = SH.y[i];
    let hit = -1, n = 0;
    for (let j = 0; j < SH.n; j++) {
      if (SH.side[j] !== 1 - si || (SH.flag[j] & F_ROLL)) continue;
      const dx = SH.x[j] - x, dy = SH.y[j] - y; if (dx * dx + dy * dy > R * R) continue;
      hit = j; n++; if (!Wi.burst) break;
    }
    if (hit < 0) continue;
    if (Wi.burst) {
      // 攔截彈：附近的敵方砲彈全部炸掉，自己也炸開（小小一炸）
      const gone = [];
      for (let j = 0; j < SH.n; j++) { if (SH.side[j] !== 1 - si || (SH.flag[j] & F_ROLL)) continue; const dx = SH.x[j] - x, dy = SH.y[j] - y; if (dx * dx + dy * dy <= R * R) gone.push(j); }
      for (const j of gone) ev('clashpop', SH.x[j], SH.y[j], 1 - si);
      ev('intercept', x, y, si, gone.length);
      physExplode(x, y, Wi, si, SH.mass[i] * 0.6, 0, null, SH.vx[i], SH.vy[i]);
      gone.push(i); gone.sort((a, b) => b - a); for (const j of gone) if (j < SH.n) killShot(j);
      i = Math.min(i, SH.n);
      continue;
    }
    // 兩發撞在一起：各在自己的位置炸開
    const j = hit, mx = (x + SH.x[j]) / 2, my = (y + SH.y[j]) / 2;
    ev('clash', mx, my);
    physExplode(x, y, Wi, si, SH.mass[i], SH.flag[i] & ~F_FIRE, null, SH.vx[i], SH.vy[i]);
    physExplode(SH.x[j], SH.y[j], WL[SH.w[j]], 1 - si, SH.mass[j], SH.flag[j] & ~F_FIRE, null, SH.vx[j], SH.vy[j]);
    if (i > j) { killShot(i); killShot(j); } else { killShot(j); killShot(i); }
    i = Math.min(i, SH.n);
  }
}

/* ---------- 煙幕 ---------- */
function simulHit(i, w, hit, o, hx, hy, vx, vy) {
  const side = SH.side[i], mass = SH.mass[i];
  if (w.smoke) {
    physExplode(hx, hy, w, side, mass, SH.flag[i], hit === 1 ? null : o, vx, vy);
    const M = w.smoke, R = M.R * Math.min(1.3, Math.sqrt(mass));
    // 同一個地方已經有自己的煙：補濃一點、撐久一點（不疊一大堆）
    for (const q of S.objs) if (q.t === 'smoke' && q.side === side && Math.hypot(q.x - hx, q.y - hy) < R) { q.r = Math.min(q.r + 1, R * 1.4); q.until = S.round + M.life; q.t0 = S.time; ev('smoke', hx, hy + 1.5, side, 1); return 1; }
    S.objs.push({ t: 'smoke', side, x: hx, y: hy + 1.5, r: R, until: S.round + M.life, t0: S.time, flash: 1 });
    ev('smoke', hx, hy + 1.5, side, 0);
    return 1;
  }
  return 0;
}
// side 那一邊的城被對方的煙罩住了沒有
function smokedSide(side) {
  const st = S.st[side]; if (!st) return false;
  for (const o of S.objs) if (o.t === 'smoke' && o.side !== side) {
    const cx = clamp(o.x, st.x0 - 1, st.x1 + 1), cy = clamp(o.y, st.y0, (st.ys1 || st.y1) + 4);
    if (Math.hypot(o.x - cx, o.y - cy) < o.r * 0.85) return true;
  }
  return false;
}
// 回合結束：散掉的煙拿掉；煙跟著風飄一點
function smokeRoundEnd() {
  for (let i = S.objs.length - 1; i >= 0; i--) { const o = S.objs[i]; if (o.t === 'smoke' && o.until <= S.round) { S.objs.splice(i, 1); ev('smokeoff', o.x, o.y, o.side); } }
}
function smokeStep(o, dt) { o.x += (S.wind || 0) * 0.05 * dt; if (o.flash > 0) o.flash = Math.max(0, o.flash - dt * 2); return false; }
