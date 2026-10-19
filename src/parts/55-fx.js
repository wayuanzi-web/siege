/* ===== 55-fx: 特效。聽模擬丟出來的事件，變成火花、煙、碎磚、震動、聲音 ===== */
const NP = 1100;
const FX = {
  n: 0, low: false, hi: true, q: 2, calm: false, fl0: -1e9, fl1: -1e9, shake: 0, shx: 0, shy: 0, flash: 0, flashCol: '#fff', slow: 1, slowT: 0, slowK: 0.3, slowCd: 0, chainRef: 0, chainT: 0, stop: 0, heat: 0,
  x: new Float32Array(NP), y: new Float32Array(NP), vx: new Float32Array(NP), vy: new Float32Array(NP),
  life: new Float32Array(NP), max: new Float32Array(NP), size: new Float32Array(NP), rot: new Float32Array(NP), vr: new Float32Array(NP),
  type: new Uint8Array(NP), col: new Uint8Array(NP),
  rings: [], bolts: [], pops: [], flung: [], tracers: [], gpop: {}, boomN: 0, glare: 0, lights: [], falls: [], cx: 0, cy: 0, cn: 0,
  nums: []          // 傷害數字（跟提示的字分開放：一輪幾十個數字也不會把重要的字擠掉）
};
// 粒子種類
const P_SPARK = 0, P_SMOKE = 1, P_DEBRIS = 2, P_FLASH = 3, P_EMBER = 4, P_SHARD = 5, P_DUST = 6, P_CONF = 7, P_FIRE = 8, P_BUBBLE = 9, P_LAVA = 10;          // 8 火球、9 酸泡、10 熔岩飛沫（第五批）
// 顏色表（粒子只記編號）
const PCOL = ['#fff6c8', '#ffc34a', '#ff7a2a', '#e8421c', '#8fd0ff', '#3d86ff', '#ff8a6a', '#ffffff', '#6a6470', '#3a3540', '#c9a56a', '#d9c9a8', '#a6e6ff', '#c58aff', '#7ada58', '#ff5aa0', '#ffe14a', '#2a2530'];
const C_WHITEHOT = 0, C_GOLD = 1, C_ORANGE = 2, C_RED = 3, C_SKY = 4, C_BLUE = 5, C_SALMON = 6, C_WHITE = 7, C_GRAY = 8, C_DARK = 9, C_TAN = 10, C_SAND = 11, C_ICE = 12, C_PURPLE = 13, C_GREEN = 14, C_PINK = 15, C_YELLOW = 16, C_SOOT = 17;
// 各種磚碎掉時的顏色（依外觀；第一次用到時從配色表補進 PCOL）
const DEBRIS_COL = {};
function debrisCol(skin, m) {
  const key = skin + m; let i = DEBRIS_COL[key]; if (i !== undefined) return i;
  const P = SKINS[skin] || SKINS.blue;
  const hex = m === M_WOOD ? P.wood[1] : m === M_STONE ? P.stone[1] : m === M_IRON ? P.iron[1] : m === M_ROOF ? P.roof[1] : m === M_ICE ? PAL_ICE[1] : m === M_ROCK ? PAL_ROCK[1] : m === M_KEG ? '#a8672e' : m === M_CLAY ? '#c8743c' : m === M_SNOW ? '#f2f8ff' : P.panel[0];
  i = PCOL.length; PCOL.push(hex); DEBRIS_COL[key] = i; return i;
}
// 同一種提示短時間內只出一次（一輪幾十發同時彈、同時加速，不要整片都是字、都是聲音）
function thr(k, ms) { const now = performance.now(), m = FX.thr || (FX.thr = {}); if (now - (m[k] || 0) < ms) return false; m[k] = now; return true; }
function fxReset() { FX.nums.length = 0; if (FX.bubbles) FX.bubbles.length = 0; FX.n = 0; FX.glare = 0; FX.rings.length = 0; FX.bolts.length = 0; FX.pops.length = 0; FX.flung.length = 0; FX.tracers.length = 0; FX.shake = 0; FX.flash = 0; FX.slow = 1; FX.slowT = 0; FX.slowCd = 0; FX.chainRef = 0; FX.chainT = 0; FX.stop = 0; FX.gpop = {}; FX.heat = 0; FX.lights.length = 0; FX.falls.length = 0; FX.cn = 0; decalReset(); RD.cam.z = RD.cam.tz = 1; RD.cam.hold = 0; }
// 慢動作：精彩的瞬間（連環爆、大坍塌）放慢一下才看得清楚。k 放慢到幾成速度、dur 持續幾秒（真實時間）；不會連續觸發
function slowmo(k, dur, force) { if (FX.slowCd > 0 && !force) return; FX.slowT = dur; FX.slowK = k; FX.slow = k; FX.slowCd = dur + 2.5; }
function part(type, x, y, vx, vy, life, size, col) {
  if (FX.n >= NP) { if (type === P_SMOKE || type === P_DUST || type === P_EMBER || type === P_FIRE || type === P_BUBBLE || type === P_LAVA) return; FX.n = NP - 1; }
  if (FX.low && (type === P_SMOKE || type === P_EMBER) && Math.random() < 0.5) return;
  const i = FX.n++;
  FX.x[i] = x; FX.y[i] = y; FX.vx[i] = vx; FX.vy[i] = vy; FX.life[i] = life; FX.max[i] = life; FX.size[i] = size; FX.type[i] = type; FX.col[i] = col;
  FX.rot[i] = Math.random() * TAU; FX.vr[i] = (Math.random() - 0.5) * 14;
}
const rndS = () => Math.random() - 0.5;
function burst(type, x, y, n, sp, life, size, col, up) {
  for (let k = 0; k < n; k++) { const a = Math.random() * TAU, v = sp * (0.35 + Math.random() * 0.65); part(type, x, y, Math.cos(a) * v, Math.sin(a) * v + (up || 0), life * (0.6 + Math.random() * 0.6), size * (0.7 + Math.random() * 0.6), col); }
}
function ring(x, y, r0, r1, life, col, lw) { if (FX.rings.length < 40) FX.rings.push({ x, y, r0, r1, t: 0, max: life, col, lw: lw || 0.5 }); }
// 跳出來的字。附近剛好有別的字還在：往上疊，不要蓋在一起
function pop(x, y, txt, col, size, life) {
  if (FX.pops.length > 14) FX.pops.shift();
  size = size || 3.4;
  for (const q of FX.pops) if (q.txt === txt && q.t < 0.45 && Math.abs(q.x - x) < 16 && Math.abs(q.y - y) < 14) return;          // 同一句話剛剛才在旁邊跳過：不再疊一句
  const tw = (t, sz) => { let w = 0; for (const ch of t) w += ch.charCodeAt(0) > 0xff ? 1 : 0.62; return w * sz; };          // 中文字一個字一格寬
  for (let k = 0; k < 4; k++) { let hit = false; for (const q of FX.pops) if (q.t < q.max * 0.75 && Math.abs(q.x - x) < (tw(q.txt, q.size) + tw(txt, size)) * 0.5 && Math.abs(q.y - y) < (q.size + size) * 0.52) { hit = true; y = q.y + (q.size + size) * 0.56; } if (!hit) break; }
  FX.pops.push({ x, y, txt, col: col || '#fff', size, t: 0, max: life || 1.0 });
}
/* 傷害數字：同一個目標短時間內又挨打（連弩一串、酸液一直蝕、一輪砲火炸在同一處），加在同一個數字上，不要跳一整排。
   key：同一個兵、同一處城牆；crit 暴擊的字大一號、金色 */
function numPop(x, y, v, col, size, key, crit) {
  for (const q of FX.nums) if (q.key === key && q.t < 0.55) { q.v += v; q.txt = q.v >= 0.5 ? String(Math.round(q.v)) : ''; if (q.t > 0.15) q.t = 0.15; q.crit = q.crit || crit; if (crit) q.size = size; q.x = (q.x + x) / 2; return; }          // 加起來還不到半點：不跳「0」
  if (v < 0.5) { FX.nums.push({ x, y, v, txt: '', col, size, key, t: 0.05, max: 0.95, crit }); return; }
  if (FX.nums.length > 26) FX.nums.shift();
  FX.nums.push({ x: x + rndS() * 0.8, y, v, txt: String(Math.round(v)), col, size, key, t: 0, max: 0.95, crit });
}
const ELEM_COL = { 火剋木: '#ffb05a', 火燒瓦: '#ffb05a', 火化冰: '#ffb05a', 雷剋鐵: '#ffe14a', 酸剋石: '#b8ff6a', 酸蝕鐵: '#b8ff6a', 風掀瓦: '#d8fff0', 風折竹: '#d8fff0', 風捲雪: '#d8fff0', 磁吸鐵: '#9fd8ff' };
function shake(a) { if (FX.calm) return; if (a > FX.shake) FX.shake = Math.min(a, 2.2); }
// 整個畫面閃一下。任一秒內最多兩次（閃太快對光敏感的人有危險）；系統設了「減少動態效果」就只留很淡的一層
function flash(v, col) {
  if (FX.calm) v = Math.min(v, 0.1);
  if (v <= FX.flash) return;
  const now = performance.now(); if (now - FX.fl0 < 1000) return;
  FX.fl0 = FX.fl1; FX.fl1 = now; FX.flash = v; FX.flashCol = col;
}

function fxStep(dt, rdt) {
  // 震動（用真實時間衰減，慢動作時也照常）
  if (FX.shake > 0.01) { const a = FX.shake * V.s * 0.55; FX.shx = (Math.random() - 0.5) * 2 * a; FX.shy = (Math.random() - 0.5) * 2 * a; FX.shake *= Math.pow(0.0025, rdt); } else { FX.shake = 0; FX.shx = FX.shy = 0; }
  if (FX.flash > 0) FX.flash = Math.max(0, FX.flash - rdt * 3.2);
  if (FX.slowT > 0) { FX.slowT -= rdt; FX.slow = FX.slowT <= 0 ? 1 : FX.slowT < 0.35 ? lerp(1, FX.slowK, FX.slowT / 0.35) : FX.slowK; }
  if (FX.slowCd > 0) FX.slowCd -= rdt;
  // 短時間內垮了很多塊：放慢
  FX.chainT -= dt; if (FX.chainT <= 0) { const dn = S.chain - FX.chainRef; if (dn >= 5 && S.state === 'play') { slowmo(0.45, 1.1); if (FX.cn) camFocus(FX.cx / FX.cn, FX.cy / FX.cn, 1 + Math.min(0.22, (dn - 3) * 0.03), 1.1); } FX.chainRef = S.chain; FX.chainT = 0.35; FX.cx = FX.cy = FX.cn = 0; } else if (S.chain < FX.chainRef) FX.chainRef = S.chain;
  FX.heat = Math.max(0, FX.heat - rdt * 0.5);
  const g = GRAV;
  for (let i = 0; i < FX.n; i++) {
    FX.life[i] -= dt;
    if (FX.life[i] <= 0) { const j = --FX.n; if (i !== j) { FX.x[i] = FX.x[j]; FX.y[i] = FX.y[j]; FX.vx[i] = FX.vx[j]; FX.vy[i] = FX.vy[j]; FX.life[i] = FX.life[j]; FX.max[i] = FX.max[j]; FX.size[i] = FX.size[j]; FX.type[i] = FX.type[j]; FX.col[i] = FX.col[j]; FX.rot[i] = FX.rot[j]; FX.vr[i] = FX.vr[j]; } i--; continue; }
    const t = FX.type[i];
    if (t === P_DEBRIS || t === P_SHARD || t === P_CONF) {
      FX.vy[i] -= g * (t === P_CONF ? 0.25 : 0.9) * dt; FX.rot[i] += FX.vr[i] * dt;
      if (t === P_CONF) { FX.vx[i] *= 1 - 2 * dt; }
      const gy = groundY(FX.x[i]);
      if (FX.y[i] <= gy && FX.vy[i] < 0 && gy > -100) { FX.y[i] = gy; FX.vy[i] *= -0.32; FX.vx[i] *= 0.55; FX.vr[i] *= 0.5; if (Math.abs(FX.vy[i]) < 4) { FX.vy[i] = 0; FX.vx[i] *= 0.7; } }
    } else if (t === P_SPARK) { FX.vy[i] -= g * 0.5 * dt; FX.vx[i] *= 1 - 1.6 * dt; FX.vy[i] *= 1 - 1.6 * dt; }
    else if (t === P_SMOKE) { FX.vx[i] *= 1 - 2.2 * dt; FX.vy[i] = FX.vy[i] * (1 - 2.2 * dt) + 5 * dt; FX.vx[i] += S.wind * 0.5 * dt; }
    else if (t === P_EMBER) { FX.vy[i] += 16 * dt; FX.vx[i] += (rndS() * 20 + S.wind * 0.6) * dt; }
    else if (t === P_DUST) { FX.vx[i] *= 1 - 3 * dt; FX.vy[i] *= 1 - 3 * dt; FX.vx[i] += S.wind * 0.4 * dt; }
    else if (t === P_FIRE) { FX.vx[i] *= 1 - 4.5 * dt; FX.vy[i] = FX.vy[i] * (1 - 4.5 * dt) + 7 * dt; }
    else if (t === P_BUBBLE) { FX.vy[i] += 2 * dt; FX.vx[i] = Math.sin(FX.rot[i] + FX.life[i] * 9) * 1.2; }
    else if (t === P_LAVA) { FX.vy[i] -= g * 0.9 * dt; if (FX.vy[i] < 0 && S.water && FX.y[i] < S.water.y) { FX.life[i] = 0.001; if ((RD.frame & 1) === 0) part(P_SMOKE, FX.x[i], S.water.y + 0.3, 0, 2, 0.6, 0.6, C_DARK); } }
    FX.x[i] += FX.vx[i] * dt; FX.y[i] += FX.vy[i] * dt;
  }
  for (let i = FX.rings.length - 1; i >= 0; i--) { const r = FX.rings[i]; r.t += dt; if (r.t >= r.max) FX.rings.splice(i, 1); }
  for (let i = FX.bolts.length - 1; i >= 0; i--) { const b = FX.bolts[i]; b.t += rdt; if (b.t >= b.max) FX.bolts.splice(i, 1); }
  for (let i = FX.pops.length - 1; i >= 0; i--) { const p = FX.pops[i]; p.t += rdt; if (p.t >= p.max) FX.pops.splice(i, 1); }
  for (let i = FX.nums.length - 1; i >= 0; i--) { const p = FX.nums[i]; p.t += rdt; if (p.t >= p.max) FX.nums.splice(i, 1); }
  for (let i = FX.tracers.length - 1; i >= 0; i--) { const p = FX.tracers[i]; p.t += dt; if (p.t >= 0.14) FX.tracers.splice(i, 1); }
  for (let i = FX.flung.length - 1; i >= 0; i--) { const f = FX.flung[i]; f.t += dt; f.vy -= g * 0.8 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; if (f.t > 2.2 || f.y < -20) FX.flung.splice(i, 1); }
  for (let i = FX.lights.length - 1; i >= 0; i--) { const o = FX.lights[i]; o.t += dt; if (o.t >= o.max) FX.lights.splice(i, 1); }
  fallsStep(dt);
  FX.boomN = 0; FX.glare *= Math.pow(0.03, rdt);
}

/* 模擬事件 → 特效 */
function fxOn(t, a, b, c, d, e, f) {
  switch (t) {
    case 'fire': {
      const w = WL[d], dir = c === 0 ? 1 : -1;
      part(P_FLASH, a + dir * 0.6, b, 0, 0, 0.09, w.id === 'bomb' ? 3.6 : w.id === 'bolt' ? 1.2 : 2.2, w.id === 'ice' ? C_ICE : w.id === 'zap' ? C_YELLOW : w.id === 'dark' ? C_PINK : C_WHITEHOT);
      if (w.id === 'bomb') { burst(P_SMOKE, a + dir, b, 4, 9, 0.6, 1.8, C_GRAY); shake(0.12); }
      lightAdd(a + dir * 0.6, b, w.id === 'bomb' ? 6 : 3.5, w.id === 'ice' ? C_ICE : w.id === 'zap' ? C_YELLOW : w.id === 'dark' ? C_PINK : C_GOLD, 0.5, 0.12);
      if (!FX.low && w.kind !== K_PIERCE) part(P_SMOKE, a + dir * 0.9, b, dir * 4, 1.5, 0.5, 0.8, C_GRAY);          // 砲口一小團煙
      sfx(w.id === 'bolt' ? 'bolt' : w.id === 'bomb' || w.id === 'cluster' ? 'cannon' : w.id === 'fire' || w.id === 'chain' || w.id === 'sticky' || w.id === 'acid' ? 'whoosh' : w.id === 'ice' ? 'frost' : w.id === 'zap' || w.id === 'magnet' ? 'charge' : w.id === 'dark' ? 'dark' : w.id === 'drill' ? 'drill' : w.id === 'snipe' ? 'snipe' : w.id === 'wind' ? 'gust' : w.id === 'hook' ? 'zip' : w.id === 'weight' ? 'heave' : w.id === 'warp' ? 'warp' : w.id === 'seed' ? 'seed' : w.id === 'axe' ? 'axe' : w.id === 'mole' ? 'drill' : w.id === 'stake' ? 'heave' : w.id === 'flare' ? 'bolt' : w.id === 'glider' ? 'whoosh' : w.id === 'grav' ? 'warp' : w.id === 'hourglass' ? 'whoosh' : w.id === 'shove' ? 'heave' : w.id === 'swivel' || w.id === 'anchor' ? 'warp' : w.id === 'decoy' || w.id === 'net' ? 'whoosh' : w.id === 'boost' ? 'rocket' : w.id === 'ramlog' ? 'heave' : w.id === 'hookladder' ? 'zip' : w.id === 'alter' || w.id === 'mirage' ? 'warp' : w.id === 'star' ? 'chime' : w.id === 'scale' ? 'dark' : 'rocket', c);
      break;
    }
    case 'boom': {
      const w = WL[d], lit = f >= 100, mass = lit ? f - 100 : f, r = Math.max(1.6, c) * (mass > 1 ? Math.min(1.5, Math.sqrt(mass)) : Math.max(0.55, Math.pow(mass, 0.22)));
      if (++FX.boomN > 26) break;             // 同一幀爆太多就不再加特效
      const k = w.kind; FX.heat = Math.min(1, FX.heat + 0.03 + r * 0.008);
      const col = lit || k === K_FIRE ? C_ORANGE : k === K_ICE ? C_ICE : k === K_ZAP ? C_YELLOW : k === K_DARK ? C_PURPLE : k === K_ACID ? C_GREEN : k === K_WIND ? C_WHITE : k === K_MAG ? C_SKY : C_GOLD;
      // 閃光：一顆一顆爆的時候夠亮；短時間內爆了一堆（倍增之後一輪幾十發、火藥桶連環爆）就一發比一發淡，
      // 不然整片白掉三分之一秒，城樓怎麼斷、怎麼垮正好都被蓋住
      { const gl = FX.glare, fi = FX.n; FX.glare += r; part(P_FLASH, a, b, 0, 0, 0.12 + r * 0.009, r * 1.2, k === K_ICE ? C_ICE : k === K_DARK ? C_PINK : C_WHITEHOT); if (FX.n > fi && gl > 3) FX.max[fi] = FX.life[fi] * (1 + (gl - 3) / 5); }
      if (k === K_PIERCE) { burst(P_SPARK, a, b, 2, 18, 0.2, 0.5, C_WHITEHOT); sfx('tick'); break; }
      boomLayers(a, b, r, k, lit);
      ring(a, b, r * 0.3, r * 1.25, 0.26, k === K_ICE ? '#bfeeff' : k === K_DARK ? '#ff7ad0' : '#fff0b0', 0.42);
      burst(P_SPARK, a, b, FX.low ? 3 : 4 + Math.min(8, r * 1.2) | 0, 16 + r * 5, 0.38, 0.6, col);
      burst(P_SMOKE, a, b, FX.low ? 1 : 2 + Math.min(4, r * 0.5) | 0, 5 + r, 0.7 + r * 0.05, 1.3 + r * 0.32, k === K_ICE ? C_WHITE : C_GRAY, 3);
      if (k === K_ICE) burst(P_SHARD, a, b, 4, 22, 0.6, 0.55, C_ICE, 8);
      if (S.deep) { for (let j = 0; j < (FX.low ? 5 : 10 + Math.min(10, r * 2)); j++) part(P_BUBBLE, a + rndS() * r * 0.8, b + rndS() * r * 0.6, rndS() * 4, 3 + Math.random() * 6, 1.0 + Math.random() * 0.8, 0.25 + Math.random() * 0.45, C_WHITE); ring(a, b, r * 0.5, r * 2.0, 0.45, '#cfefff', 0.3); }          // 第三十二關：水裡炸開，一大團氣泡往上冒、一圈震波
      if (k === K_ACID) { burst(P_SHARD, a, b, 7, 18, 0.7, 0.5, C_GREEN, 6); burst(P_SMOKE, a, b, 3, 5, 0.9, 1.8, C_GREEN, 2); }
      if (lit || k === K_FIRE) burst(P_EMBER, a, b, 4, 8, 0.7, 0.7, C_ORANGE, 4);
      if (r >= 4.6) { shake(0.25 + r * 0.05); sfx(r >= 7 ? 'boom3' : 'boom2'); vibrate(20); } else { shake(0.06); sfx(k === K_ICE ? 'ice' : k === K_FIRE ? 'fireboom' : 'boom'); }
      if (w.id === 'keg' && S.state === 'play') { slowmo(0.4, 1.3); camFocus(a, b, 1.14, 1.0); }
      break;
    }
    case 'cell': {
      // a,b 位置；c 磚材；d 哪一邊；e 傷害種類（99 = 整座垮掉）；f 那塊磚
      if (e !== 99) { FX.cx += a; FX.cy += b; FX.cn++; }
      const fin = e === 99, col = debrisCol(f.skin || 'blue', c), cs = Math.cos(f.a), sn = Math.sin(f.a), area = f.w * f.h / (CS * CS);
      const n = Math.round(clamp(area * 3.5, 3, 12) * (FX.low ? 0.5 : 1) * (f.fragged ? 0.45 : 1));       // 已經裂成幾大塊的，小碎屑少一點
      for (let k = 0; k < n; k++) {
        const lx = rndS() * f.w * 0.9, ly = rndS() * f.h * 0.9;
        part(c === M_ICE || c === M_CLAY || c === M_GLASS ? P_SHARD : P_DEBRIS, a + lx * cs - ly * sn, b + lx * sn + ly * cs, rndS() * (c === M_GLASS ? 44 : 34), 8 + Math.random() * 26, 1.0 + Math.random() * 0.9, 0.7 + Math.random() * 0.7, c === M_GLASS ? (k & 1 ? C_ICE : C_WHITE) : col);
      }
      // 城破（整座自己垮下來）：不是炸開的，碎屑不往上噴；多的是往兩邊滾開的塵土
      for (let k = 0; k < (fin ? 3 : Math.min(3, 1 + area | 0)); k++) part(P_DUST, a + rndS() * f.w * 0.6, b + rndS() * f.h * 0.6, rndS() * (fin ? 22 : 8), 2 + Math.random() * (fin ? 7 : 4), fin ? 1.1 : 0.6, fin ? 3.4 : 2.4, c === M_ICE ? C_WHITE : C_SAND);
      if (c === M_GLASS) { burst(P_SPARK, a, b, 5, 26, 0.4, 0.45, C_ICE); }
      if (c === M_SNOW) burst(P_DUST, a, b, 4, 9, 0.9, 2.6, C_WHITE, 2);
      if (f.roll) {          // 滾石撞停、碎成一地：大塊的石屑往四面滾開，一大團黃沙
        for (let k = 0; k < (FX.low ? 5 : 10); k++) part(P_DEBRIS, a + rndS() * f.w * 0.4, b + rndS() * f.h * 0.4, rndS() * 30, 6 + Math.random() * 20, 1.1 + Math.random() * 0.8, 1.0 + Math.random() * 0.9, col);
        for (let k = 0; k < 5; k++) part(P_DUST, a + rndS() * f.w * 0.5, b - f.h * 0.2 + Math.random() * f.h * 0.5, rndS() * 14, 1 + Math.random() * 5, 1.3, 3.6, C_SAND);
        shake(0.12);
      }
      sfx(c === M_GLASS ? 'glass' : c === M_ICE || c === M_CLAY ? 'shatter' : c === M_SNOW ? 'thud' : c === M_WOOD || c === M_ROOF || c === M_KEG || c === M_BAMBOO ? 'crack' : c === M_IRON ? 'clang' : 'crumble'); FX.heat = Math.min(1, FX.heat + 0.03);
      if (fin) shake(0.35);
      break;
    }
    case 'crack': if (Math.random() < 0.5) part(P_DEBRIS, a + rndS() * 2, b + rndS() * 2, rndS() * 16, 4 + Math.random() * 10, 0.7, 0.4, C_SAND); break;
    case 'gate': {
      // a,b 位置；c 倍數；d 符的主人；e 砲彈是哪一邊的
      ring(a, b, 0.6, 3.2 + c * 0.3, 0.22, d === 2 ? '#ffe9a0' : d === 1 ? '#ffb0a0' : '#bfe0ff', 0.36);
      burst(P_SPARK, a, b, 2, 14, 0.25, 0.45, d === 2 ? C_GOLD : d === 1 ? C_SALMON : C_SKY);
      if (e === 0) { const now = performance.now(); if (now - (FX.gpop[c] || 0) > 420) { FX.gpop[c] = now; pop(a, b + 4, '×' + c, d === 2 ? '#ffe14a' : '#cfe6ff', 3 + Math.min(2.4, c * 0.3), 0.7); } }
      sfx(d === 2 ? 'gold' : 'gate', e);
      break;
    }
    case 'gbad': burst(P_SMOKE, a, b, 2, 6, 0.4, 1.1, C_PURPLE); sfx('bad'); break;
    case 'ghit': burst(P_SPARK, a, b, 3, 16, 0.25, 0.5, c === 1 ? C_SALMON : C_SKY); sfx('ghit'); break;
    case 'gbreak': {
      // d: 1 被打掉、2 用完、3 時間到
      const col = c === 2 ? C_GOLD : c === 1 ? C_SALMON : c === 3 ? C_PURPLE : C_SKY;
      if (d === 1) { burst(P_SHARD, a, b, 14, 34, 0.9, 0.7, col, 10); burst(P_SPARK, a, b, 10, 30, 0.5, 0.7, col); ring(a, b, 1, 9, 0.4, '#ffffff', 0.5); pop(a, b + 6, c === 1 ? '赤符破！' : '藍符被毀', c === 1 ? '#ffe14a' : '#ff9a8a', 3.6, 1.1); sfx('gbreak'); shake(0.25); }
      else { burst(P_SPARK, a, b, 6, 12, 0.4, 0.5, col); sfx('gfade'); }
      break;
    }
    case 'gspawn': ring(a, b, 7, 1.5, 0.35, c === 2 ? '#ffe9a0' : c === 1 ? '#ff9a8a' : c === 3 ? '#c58aff' : '#9fd0ff', 0.5); burst(P_SPARK, a, b, 8, 16, 0.5, 0.5, c === 2 ? C_GOLD : c === 1 ? C_SALMON : c === 3 ? C_PURPLE : C_SKY); sfx(c === 2 ? 'goldin' : 'gspawn'); break;
    case 'thud': {
      // a,b 撞擊點；c 衝量；d 速度
      const k = Math.min(1, c / 2600);
      for (let i = 0; i < 2 + (k * 5 | 0); i++) part(P_DUST, a + rndS() * 3, b + Math.random() * 1.2, rndS() * (14 + k * 20), 2 + Math.random() * 6, 0.6 + Math.random() * 0.5, 1.8 + k * 2.4, C_SAND);
      shake(0.12 + k * 0.9); sfx(k > 0.42 ? 'crash' : 'thud'); if (k > 0.3) vibrate(25);
      break;
    }
    case 'udie': {
      // a,b 位置；c 哪一邊；d 兵種；e 死法
      const du = (e === 0 || e === 1 || e === 3) && !(S.st[c] && (S.st[c].fin || S.st[c].plat)) ? S.units.find((q) => q.side === c && q.slot === f) : null;
      if (du && !du.air && !du.fr && fallAdd(c, d, a, b - 1.8, e)) { /* 原地倒下（77-polish） */ } else FX.flung.push({ side: c, type: d, x: a, y: b - 1.8, vx: (c === 0 ? -1 : 1) * (8 + Math.random() * 14), vy: 26 + Math.random() * 14, rot: 0, vr: (c === 0 ? 1 : -1) * (5 + Math.random() * 6), t: 0 });
      burst(P_SPARK, a, b, 8, 22, 0.5, 0.6, c === 0 ? C_SKY : C_SALMON); ring(a, b, 0.5, 5, 0.3, '#ffffff', 0.4);
      // 剛才那一聲「哇！」不用留著跟這一句疊在一起；整座城垮掉時順便倒下的不再一個一個報
      for (let i = FX.pops.length - 1; i >= 0; i--) { const q = FX.pops[i]; if (q.yelp && Math.abs(q.x - a) < 9 && Math.abs(q.y - b) < 12) FX.pops.splice(i, 1); }
      if (S.state === 'play') pop(a, b + 3.5, c === 1 ? (e === 1 ? '砸扁！' : e === 4 ? '摔下去了！' : e === 5 ? '轟出城外！' : e === 6 ? '轟飛了！' : e === 3 ? '燒到了！' : e === 7 ? '沖走了！' : e === 8 ? '掉進岩漿！' : e === 9 ? '甩下車了！' : e === 10 ? '飄進太空！' : '擊倒！') : (e === 5 ? '被轟出城' : e === 4 ? '摔下去了' : e === 6 ? '被轟飛了' : e === 1 ? '被砸扁了' : e === 7 ? '被沖走了' : e === 8 ? '掉進岩漿了' : e === 9 ? '被甩下車了' : e === 10 ? '飄進太空了' : '陣亡'), c === 1 ? '#ffe14a' : '#ff8a7a', 3.2, 1.1);
      if (e === 8) { burst(P_EMBER, a, b - 1.8, 16, 14, 0.7, 1.0, C_ORANGE); burst(P_SMOKE, a, b - 1.8, 4, 6, 0.8, 1.6, C_DARK); }
      sfx(c === 1 ? 'kill' : 'lostunit'); if (c === 0) { shake(0.4); vibrate(60); }
      if (e === 1 && S.state === 'play') slowmo(0.5, 0.7);
      break;
    }
    case 'yelp': pop(a, b, c ? '哇啊！' : '哇！', '#ffffff', 2.5, 0.8); FX.pops[FX.pops.length - 1].yelp = 1; break;
    case 'uland': burst(P_DUST, a, b, 3, 8, 0.4, 1.4, C_SAND); break;
    case 'landout': burst(P_DUST, a, b, 6, 10, 0.5, 1.6, C_SAND); if (S.state === 'play') pop(a, b + 3.5, c === 1 ? '摔出城外！' : '摔出城外', c === 1 ? '#ffe14a' : '#ffb08a', 2.8, 1.0); break;
    case 'zap': {
      // a 欄位中心 x；b 劈到的高度；c 從多高劈下來
      const pts = []; let x = a, y = c; const n = 9;
      for (let k = 0; k <= n; k++) { pts.push(k === 0 || k === n ? a : a + rndS() * 5, lerp(c, b, k / n)); }
      FX.bolts.push({ pts, t: 0, max: 0.2, col: '#fff7c0' });
      part(P_FLASH, a, b, 0, 0, 0.16, 6, C_YELLOW); burst(P_SPARK, a, b, 10, 30, 0.4, 0.6, C_YELLOW); ring(a, b, 1, 6, 0.25, '#fff7c0', 0.4);
      flash(0.22, '#fff8d8'); shake(0.3); sfx('thunder'); lightAdd(a, b, 12, C_YELLOW, 0.9, 0.3);
      break;
    }
    case 'spark': burst(P_SPARK, a, b, 3, 16, 0.25, 0.4, C_YELLOW); break;
    case 'ignite': burst(P_EMBER, a, b, 2, 4, 0.6, 0.6, C_ORANGE, 3); break;
    case 'lit': burst(P_EMBER, a, b, 3, 6, 0.4, 0.7, C_ORANGE, 3); sfx('lit'); break;
    case 'shield': ring(a, b, 4, 30, 0.4, '#bfe6ff', 0.6); sfx('shield'); break;
    case 'shieldhit': if (FX.rings.length < 30) ring(a, b, 0.4, 3.4, 0.22, c === 0 ? '#cfeaff' : '#ffc0b0', 0.4); part(P_FLASH, a, b, 0, 0, 0.1, 1.8, c === 0 ? C_SKY : C_SALMON); sfx('shieldhit'); break;
    case 'ult': ring(a, b, 3, 40, 0.5, c === 0 ? '#ffe9a0' : '#ffb0a0', 0.8); burst(P_SPARK, a, b, 16, 40, 0.7, 0.8, C_GOLD); flash(0.25, '#fff0b0'); sfx('ult'); vibrate(40); break;
    case 'ultarm': ring(a, b, 26, 4, 0.4, '#ffe9a0', 0.7); sfx('arm'); break;
    case 'ultoff': sfx('click'); break;
    case 'shieldoff': break;
    case 'skip': pop(a, b, d === 2 ? '陷在沙裡' : d ? '被電暈' : '凍住了', d === 2 ? '#f0d49a' : d ? '#ffe14a' : '#bfeeff', 2.6, 1.0); break;
    case 'freeze': burst(P_SHARD, a, b, 6, 14, 0.6, 0.5, C_ICE, 6); sfx('frost'); break;
    case 'chain': {
      // a 這一輪垮了幾塊；b 誰打的
      if (b === 0) { pop(MID + 30, 30, '坍塌 ×' + a, '#ffe14a', 3.4 + Math.min(2.6, a * 0.1), 1.6); sfx('chain', Math.min(6, a / 6 | 0)); }
      break;
    }
    case 'turn': if (a === 0) sfx('turn'); break;
    case 'volley': break;
    case 'round': break;
    case 'lanternoff': burst(P_SMOKE, a, b, 3, 4, 0.5, 1.2, C_WHITE); break;
    case 'orbgo': sfx('orb'); break;
    case 'port': burst(P_SPARK, a, b, 3, 12, 0.3, 0.5, c === 0 ? C_SKY : C_SALMON); if (d === 0) sfx('port'); break;
    case 'ping': part(P_FLASH, a, b, 0, 0, 0.12, 2.6, C_ICE); burst(P_SPARK, a, b, 3, 14, 0.25, 0.4, C_ICE); if (thr('ping', 90)) sfx('ping'); if (e) { burst(P_SHARD, a, b, 5, 16, 0.5, 0.45, C_ICE, 4); if (thr('frostpop', 700)) pop(a, b + 3.5, '結霜！', '#cfeeff', 2.8, 0.9); } break;          // 冰鏡反彈（e：結霜）
    case 'flak': FX.tracers.push({ x0: a, y0: b, x1: c, y1: d, t: 0, side: e }); if (f) { part(P_FLASH, c, d, 0, 0, 0.1, 1.8, C_WHITEHOT); burst(P_SMOKE, c, d, 2, 4, 0.4, 1.0, C_DARK); } sfx('flak'); break;
    case 'pop': burst(P_CONF, a, b, 16, 30, 1.0, 0.7, d === 1 ? C_RED : C_SKY, 6); burst(P_SMOKE, a, b, 4, 8, 0.6, 1.8, C_GRAY); ring(a, b, 1, 7, 0.3, '#ffffff', 0.4); pop(a, b + 4, '擊落！', '#ffe14a', 3.2, 0.9); sfx('pop'); break;
    case 'launch': burst(P_SMOKE, a, b, 4, 6, 0.6, 1.4, C_WHITE); sfx('launch'); break;
    case 'drop': sfx('drop'); break;
    case 'lantern': sfx('lantern'); break;
    case 'bonus': {
      // c 哪一邊拿到；d 種類
      const txt = d === 'heal' ? '全軍回血！' : d === 'rage' ? '怒火！下一輪打兩次' : d === 'charge' ? '技能全滿！' : '援軍到！';
      burst(P_CONF, a, b, 18, 34, 1.1, 0.7, c === 0 ? C_GOLD : C_RED, 8); ring(a, b, 1, 10, 0.4, '#fff0b0', 0.5);
      pop(a, b + 4, (c === 0 ? '' : '敵軍') + txt, c === 0 ? '#ffe14a' : '#ff8a7a', 3.4, 1.4); sfx(c === 0 ? 'bonus' : 'bad');
      break;
    }
    case 'revive': ring(a, b + 2, 6, 1, 0.5, '#bfe6ff', 0.5); burst(P_SPARK, a, b + 2, 10, 16, 0.6, 0.5, C_SKY); break;
    case 'build': part(P_DUST, a, b, 0, 3, 0.5, 2.2, C_WHITE); break;
    case 'orb': sfx('orb'); break;
    case 'orbdie': burst(P_SPARK, a, b, 22, 44, 0.7, 0.9, C_PINK); burst(P_SMOKE, a, b, 8, 12, 0.9, 2.6, C_PURPLE); ring(a, b, 1, 14, 0.45, '#ff9ad8', 0.7); pop(a, b + 5, '擊破！', '#ffe14a', 3.6, 1.0); shake(0.5); sfx('boom2'); break;
    case 'orbback': burst(P_SPARK, a, b, 26, 46, 0.7, 0.9, C_SKY); ring(a, b, 1, 16, 0.45, '#bfe6ff', 0.8); ring(a, b, 12, 2, 0.3, '#ffffff', 0.5); pop(a, b + 6, '反彈！', '#8fe0ff', 4.2, 1.3); flash(0.2, '#cfeaff'); shake(0.5); slowmo(0.45, 0.5); sfx('ping'); sfx('orb'); vibrate(50); break;
    case 'bar': part(P_FLASH, a, b, 0, 0, 0.1, 2.2, C_PINK); burst(P_SPARK, a, b, 2, 14, 0.25, 0.4, C_PINK); sfx('shieldhit'); break;
    case 'barbreak': burst(P_SHARD, a, b, 16, 36, 0.9, 0.7, C_PINK, 8); ring(a, b, 1, 10, 0.4, '#ffffff', 0.5); pop(a, b + 5, '結界破！', '#ffe14a', 3.4, 1.0); sfx('gbreak'); shake(0.3); break;
    case 'barup': sfx('gspawn'); break;
    case 'erupt': for (let k = 0; k < 12; k++) part(P_EMBER, a + rndS() * 4, b + Math.random() * 6, rndS() * 14, 24 + Math.random() * 30, 0.9, 1.0, C_ORANGE); shake(0.2); sfx('erupt'); break;
    case 'rockwarn': sfx('warn'); break;
    case 'rockstop': burst(P_DEBRIS, a, b, 10, 30, 0.8, 0.8, C_GRAY, 8); burst(P_DUST, a, b, 4, 8, 0.6, 2.4, C_SAND); pop(a, b + 4, '擋住了！', c === 0 ? '#cfe6ff' : '#ffc4b8', 3, 0.9); sfx('crumble'); break;
    case 'rumble':
      shake(0.5); sfx(a ? 'volcano' : 'rumble');
      // 第十五關：中間的小火山噴發（火山彈從天上落下來）
      if (a) { const vx = MID, vy = 14.2; part(P_FLASH, vx, vy, 0, 0, 0.3, 7, C_ORANGE); burst(P_EMBER, vx, vy, 34, 34, 1.2, 0.8, C_ORANGE, 18); burst(P_SMOKE, vx, vy + 2, 10, 10, 2.2, 4.2, C_DARK, 9); flash(0.12, '#ff7a3a'); }
      break;
    case 'slam': ring(a, b, 1, 9, 0.5, '#f3e2c0', 0.6); for (let i = 0; i < 9; i++) part(P_DUST, a + rndS() * 4, b + Math.random() * 1.5, rndS() * 26, 3 + Math.random() * 8, 0.9 + Math.random() * 0.5, 2.6 + Math.random() * 1.6, C_SAND); burst(P_DEBRIS, a, b + 1, 8, 24, 0.9, 0.9, '#9a9488', 6); shake(0.7); sfx('rumble'); vibrate(60); break;          // 石碑整塊砸進城裡
    case 'dirt': burst(P_DUST, a, b + 0.5, 3, 10, 0.5, 1.6, C_SAND, 4); break;
    case 'tick': burst(P_SPARK, a, b, 2, 12, 0.2, 0.4, C_WHITEHOT); sfx('tick'); break;
    // 第二篇
    case 'snap': {
      // 繩子斷了（c：1 鐵鍊；d 哪一邊的；e 吊著什麼）
      burst(c ? P_SPARK : P_DEBRIS, a, b, c ? 10 : 6, 22, 0.5, 0.5, c ? C_WHITEHOT : C_TAN); ring(a, b, 0.4, 4, 0.22, '#ffffff', 0.35);
      if (S.state === 'play') pop(a, b + 3, e === 'pin' ? '樑斷了！' : c ? '鐵鍊斷了！' : '繩子斷了！', d === 1 ? '#ffe14a' : '#ff8a7a', 2.8, 1.0);
      if (e === 'pin') { burst(P_DEBRIS, a, b, 10, 20, 0.8, 0.6, C_TAN); sfx('crash'); shake(0.4); } else { sfx(c ? 'chainsnap' : 'snap'); shake(0.15); }
      break;
    }
    case 'bonk': {
      // 吊鐘、吊燈砸在兵頭上（c：bell / lamp）
      if (c === 'bell') { ring(a, b, 1, 12, 0.6, '#ffe08a', 0.7); ring(a, b, 1, 20, 0.9, '#ffe08a', 0.4); sfx('bong'); shake(0.6); }
      else { burst(P_SHARD, a, b, 18, 28, 0.7, 0.6, C_ICE, 6); sfx('glass'); shake(0.4); }
      if (S.state === 'play') pop(a, b + 6.5, c === 'bell' ? '噹——！' : '砸中了！', '#ffe14a', 3.4, 1.2);
      vibrate(60);
      break;
    }
    case 'tilt': {
      // 天秤開始翻
      burst(P_DUST, a, b, 6, 10, 0.7, 2.0, C_SAND); sfx('groan'); shake(0.3);
      if (S.state === 'play') pop(a, b + 6, '失去平衡！', '#ffe14a', 3.6, 1.3);
      break;
    }
    case 'rhit': burst(c ? P_SPARK : P_DEBRIS, a, b, 2, 10, 0.3, 0.4, c ? C_WHITEHOT : C_TAN); break;
    case 'creak': {
      // 撐不住了：掉灰、嘎吱一聲（d：超載的程度）
      for (let k = 0; k < 2 + (d > 1.6 ? 2 : 0); k++) part(P_DUST, a + rndS() * 1.4, b, rndS() * 2, -2 - Math.random() * 3, 0.9, 0.9 + Math.random() * 0.6, c === M_GLASS ? C_WHITE : C_SAND);
      if (Math.random() < 0.5) part(P_DEBRIS, a + rndS(), b, rndS() * 4, 2, 0.8, 0.3, C_SAND);
      sfx(c === M_GLASS ? 'tink' : 'creak');
      break;
    }
    case 'splash': {
      // 掉進水裡（c 大小；d 0 磚 1 兵 2 砲彈）
      if (S.water && S.water.lava) {          // 岩漿：濺起一團火星和黑煙，嘶一聲
        burst(P_EMBER, a, b, 6 + Math.min(10, c * 3 | 0), 10 + c * 4, 0.7, 0.55, C_ORANGE, 6); burst(P_SMOKE, a, b + 0.4, 2, 4, 0.9, 1.6, C_DARK, 3); ring(a, b, 0.5, 2.5 + c, 0.35, '#ffb05a', 0.4);
        if (d !== 2 && thr('lsplash', 250)) sfx('fizz');
        break;
      }
      const n = d === 2 ? 4 : 6 + Math.min(8, c * 3 | 0);
      for (let k = 0; k < n; k++) part(P_SHARD, a + rndS() * (1 + c), b, rndS() * (8 + c * 4), 14 + Math.random() * (10 + c * 6), 0.6 + Math.random() * 0.3, 0.45 + Math.random() * 0.4, k & 1 ? C_WHITE : C_SKY);
      ring(a, b, 0.6, 3 + c * 1.6, 0.4, '#e8fbff', 0.35);
      if (d !== 2) sfx('splash');
      break;
    }
    case 'reso': {
      // 共鳴晶柱被打到：一圈一圈的紫光往外傳
      for (let k = 0; k < 4; k++) ring(a, b, 1 + k * 2, 30, 0.6 + k * 0.18, '#d8b8ff', 0.6);
      burst(P_SPARK, a, b, 18, 36, 0.8, 0.7, C_PURPLE); flash(0.18, '#e8d8ff');
      if (S.state === 'play') pop(a, b + 5, '共鳴！', '#e0c8ff', 4, 1.4);
      sfx('chime'); shake(0.3);
      break;
    }
    case 'resohit': part(P_FLASH, a, b, 0, 0, 0.14, 2.4, C_PURPLE); burst(P_SHARD, a, b, 3, 12, 0.4, 0.4, C_ICE); if (Math.random() < 0.4) sfx('tink'); break;
    case 'glint': part(P_FLASH, a, b, 0, 0, 0.18, 1.4, C_ICE); burst(P_SPARK, a, b, 3, 6, 0.5, 0.35, C_WHITE); break;
    // 新的機關
    case 'tpop': {
      // 吊著浮島的氣球破了（c 哪一邊的）
      burst(P_CONF, a, b, 22, 34, 1.2, 0.8, c === 1 ? C_RED : C_SKY, 6); burst(P_SMOKE, a, b, 5, 9, 0.7, 2.2, C_WHITE); ring(a, b, 1, 9, 0.35, '#ffffff', 0.5);
      if (S.state === 'play') pop(a, b + 4.5, c === 1 ? '氣球破了！' : '我方的氣球破了', c === 1 ? '#ffe14a' : '#ff8a7a', 3.3, 1.2);
      sfx('pop'); sfx('groan'); shake(0.35); vibrate(40);
      break;
    }
    case 'leak': {
      // 船艙打穿了，開始進水（c 哪一邊的船）
      for (let k = 0; k < 14; k++) part(P_SHARD, a + rndS() * 3, b + rndS() * 2, rndS() * 16, 6 + Math.random() * 16, 0.8, 0.5, k & 1 ? C_WHITE : C_SKY);
      ring(a, b, 0.8, 6, 0.35, '#e8fbff', 0.4);
      if (S.state === 'play') pop(a, b + 4, c === 1 ? '敵船進水了！' : '我方的船進水了', c === 1 ? '#ffe14a' : '#ff8a7a', 3.2, 1.3);
      sfx('splash'); sfx('crack'); shake(0.3);
      break;
    }
    case 'splinter': burst(P_DEBRIS, a, b, 4, 14, 0.6, 0.45, C_TAN, 4); break;
    case 'fuse': {
      // 引信點著了（c 哪一邊的；d 第幾次點著）
      burst(P_SPARK, a, b, 12, 18, 0.5, 0.5, C_GOLD); burst(P_EMBER, a, b, 4, 6, 0.6, 0.7, C_ORANGE, 3); part(P_FLASH, a, b, 0, 0, 0.16, 2.2, C_ORANGE);
      if (S.state === 'play' && d === 1) pop(a, b + 3.5, c === 1 ? '引信點著了！' : '我方的引信著火了！', c === 1 ? '#ffe14a' : '#ff8a7a', 3.2, 1.4);
      sfx('lit'); sfx('fizz');
      break;
    }
    case 'roll': {
      // 滾石衝下坡（c 往哪一邊的城）
      burst(P_DUST, a, b - 1.5, 6, 10, 0.9, 2.4, C_SAND, 2); burst(P_DEBRIS, a, b - 1, 6, 14, 0.7, 0.5, C_TAN, 6);
      if (S.state === 'play') pop(a, b + 4, c === 1 ? '滾石衝下去了！' : '滾石往我方衝過來！', c === 1 ? '#ffe14a' : '#ff8a7a', 3.4, 1.3);
      sfx('rumble'); shake(0.4); vibrate(30);
      break;
    }
    case 'reroll': burst(P_DUST, a, b, 5, 8, 0.8, 2.2, C_SAND, 3); if (S.state === 'play') pop(a, b + 4, '新的滾石架好了', '#fff0c0', 2.6, 1.1); sfx('thud'); break;
    case 'bellpeak': sfx('bong'); break;
    case 'snowpuff': burst(P_DUST, a, b, 2, 4, 0.7, 1.6, C_WHITE, 2); break;
    case 'thunk': {
      const k = Math.min(1, c / 900);
      burst(P_DUST, a, b, 3 + (k * 4 | 0), 10 + k * 14, 0.6, 1.6 + k * 1.6, C_SAND); burst(P_DEBRIS, a, b, 4, 18, 0.7, 0.5, C_GRAY);
      shake(0.2 + k * 0.5); sfx('thunk');
      break;
    }
    // ---- 戰場中間的放大（49-amp） ----
    case 'rollgo': burst(P_DUST, a, b, 4, 9, 0.6, 1.8, C_SAND, 2); burst(P_DEBRIS, a, b, 3, 12, 0.5, 0.4, C_TAN, 6); if (thr('rollgo', 120)) sfx('thud'); break;
    case 'rollhit': {
      // c：這一發滾到最後變成幾倍
      if (c >= 1.25 && thr('rollhit' + (c * 10 | 0), 300)) pop(a, b + 3.5, '×' + c.toFixed(1), c >= 2 ? '#ffe14a' : '#fff0c0', 2.6 + Math.min(1.6, c * 0.5), 0.8);
      if (c >= 1.8) { ring(a, b, 0.8, 4 + c, 0.3, '#fff0b0', 0.45); shake(0.15 + c * 0.05); }
      break;
    }
    case 'hop': burst(P_DUST, a, b, 3, 8, 0.5, 1.4, C_SAND, 3); if (thr('hop', 150)) sfx('tick'); break;
    case 'rollsmash': burst(P_DEBRIS, a, b, 8, 20, 0.7, 0.6, C_TAN, 6); pop(a, b + 4, '撞斷了！', '#ffe14a', 3, 1.0); sfx('crack'); shake(0.2); break;
    case 'wskip': {
      // c 第幾跳；d 誰的；e 現在幾倍
      ring(a, b, 0.4, 2.6 + c * 0.6, 0.35, '#e8fbff', 0.4);
      for (let k = 0; k < 5; k++) part(P_SHARD, a + rndS() * 1.5, b, rndS() * 10, 8 + Math.random() * 10, 0.5, 0.4, k & 1 ? C_WHITE : C_SKY);
      if (thr('wskip' + c, 260)) { pop(a, b + 2.6 + c * 0.6, '×' + e.toFixed(1), c >= 3 ? '#ffe14a' : '#cfeeff', 2.4 + c * 0.3, 0.7); sfx('splash'); }
      break;
    }
    case 'boost': burst(P_SPARK, a, b, 4, 16, 0.3, 0.5, C_WHITE); if (thr('boost', 380)) { pop(a, b + 3, '加速 ×' + (+d || 1).toFixed(1), '#e8f6ff', 2.8, 0.8); sfx('whoosh'); } break;          // d：現在幾倍
    case 'jet': if (S.state === 'play') sfx('gust'); break;
    case 'spring': ring(a, b, 0.5, 3.4, 0.25, '#ffe9a0', 0.45); burst(P_SPARK, a, b, 5, 18, 0.3, 0.5, C_GOLD); if (thr('spring', 140)) sfx('ping'); if (d >= 2 && thr('spring2', 400)) pop(a, b + 3, '彈 ×' + d, '#ffe14a', 2.8, 0.8); break;
    case 'prism': {
      for (const col of [C_ORANGE, C_YELLOW, C_SKY]) burst(P_SPARK, a, b, 3, 20, 0.4, 0.5, col);
      ring(a, b, 1, 6, 0.3, '#ffffff', 0.4); if (thr('prism', 160)) sfx('chime');
      break;
    }
    case 'charge': burst(P_SPARK, a, b, 3, 14, 0.25, 0.4, C_YELLOW); if (thr('charge', 220)) sfx('charge'); break;
    case 'swallow': burst(P_SPARK, a, b, 6, 10, 0.35, 0.5, C_PURPLE); if (thr('swallow', 300)) { pop(a, b + 3, '被吞了', '#d8b8ff', 2.4, 0.7); sfx('dark'); } break;
    case 'rodzap': {
      // 雷劈在避雷針上（c 從多高劈下來；d 哪一邊的針）
      const pts = []; const n = 7; for (let k = 0; k <= n; k++) pts.push(k === 0 || k === n ? a : a + rndS() * 4, lerp(c, b, k / n));
      FX.bolts.push({ pts, t: 0, max: 0.18, col: '#fff7c0' }); part(P_FLASH, a, b, 0, 0, 0.14, 4, C_YELLOW); burst(P_SPARK, a, b, 8, 22, 0.35, 0.5, C_YELLOW);
      flash(0.12, '#fff8d8'); sfx('thunder');
      if (S.state === 'play' && thr('rodzap', 1200)) pop(a, b + 4, d === 1 ? '避雷針把雷引走了' : '我方避雷針引走了雷', d === 1 ? '#ffc4b8' : '#cfe6ff', 2.8, 1.1);
      break;
    }
    case 'liftbreak': {
      burst(P_SHARD, a, b, 22, 36, 1.0, 0.7, C_ICE, 6); burst(P_SPARK, a, b, 14, 30, 0.6, 0.6, C_PURPLE); ring(a, b, 1, 12, 0.45, '#e8d8ff', 0.6);
      if (S.state === 'play') pop(a, b + 4.5, c === 1 ? '浮空晶石碎了！' : '我方的浮空晶石碎了', c === 1 ? '#ffe14a' : '#ff8a7a', 3.4, 1.3);
      sfx('glass'); sfx('groan'); shake(0.45); vibrate(50);
      break;
    }
    case 'magboom': if (S.state === 'play') pop(a, b + 6, c === 1 ? '火藥庫爆炸！' : '我方火藥庫爆炸了', c === 1 ? '#ffe14a' : '#ff8a7a', 4, 1.5); slowmo(0.4, 1.4); break;
    // 魔王、大鐘、吊籠
    case 'bosssay': { const bu = typeof bossUnit === 'function' ? bossUnit() : null; (FX.bubbles || (FX.bubbles = [])).length = 0; FX.bubbles.push({ txt: c, x: a, y: b, who: bu && bu.alive ? bu : null, t: 0, max: clamp(1.4 + c.length * 0.16, 2.2, 4.2) }); break; }
    case 'bossnext': sfx(c === 'meteor' ? 'warn' : c === 'orb' ? 'orb' : c === 'judge' ? 'chime' : c === 'flip' ? 'phase' : 'dark'); ring(a, b, 1, 7, 0.4, c === 'meteor' ? '#ffb07a' : '#ff9ad8', 0.5); break;
    case 'bosstired': ring(a, b, 9, 1.5, 0.5, '#ffe14a', 0.7); pop(a, b + 7, '破綻！傷害加倍', '#ffe14a', 3.4, 1.6); sfx('star'); break;
    case 'bossheal': if (c >= 4) pop(a, b + 5, '+' + Math.round(c), '#b8ff9a', 2.6, 0.9); burst(P_SPARK, a, b, 8, 14, 0.6, 0.5, C_GREEN); break;
    case 'summon': ring(a, b, 1, 9, 0.5, '#b8ff9a', 0.6); burst(P_SMOKE, a, b, 6, 8, 0.8, 2.2, C_PURPLE); sfx('dark'); break;
    case 'bellring': {
      // 鐘鳴：一圈一圈的金色聲波往對面那座塔推過去（d：心柱還在）
      for (let k = 0; k < 5; k++) ring(a + (c === 0 ? 1 : -1) * k * 3, b - k * 2, 2 + k * 2, 40, 0.7 + k * 0.12, '#ffe08a', 0.7);
      flash(0.15, '#fff2c8'); shake(0.8); sfx('bong'); sfx('chime'); vibrate(80);
      if (S.state === 'play') pop(a, b + 7, c === 0 ? (d ? '鐘鳴！（心柱擋掉大半）' : '鐘鳴！') : (d ? '敵軍敲響了大鐘' : '敵軍的鐘鳴！'), c === 0 ? '#ffe14a' : '#ff8a7a', 3.8, 1.5);
      break;
    }
    case 'brake': burst(P_DEBRIS, a, b, 8, 16, 0.6, 0.5, C_TAN, 4); if (S.state === 'play') pop(a, b - 3, c === 1 ? '閘斷了！吊籠在往下沉' : '我方的閘斷了！', c === 1 ? '#ffe14a' : '#ff8a7a', 3.2, 1.5); sfx('chainsnap'); sfx('groan'); shake(0.3); break;
    // ---- 第五篇第一批：疊城對決（54-stack） ----
    case 'buildgo': if (d) sfx('click'); break;
    case 'buildrot': if (c === 0) sfx('tick'); break;
    case 'builddrop': sfx('heave', c); break;
    case 'buildset': if (d > 0) { for (let k = 0; k < 4; k++) part(P_DUST, a + rndS() * 6, b - 0.2, rndS() * 10, 1 + Math.random() * 2, 0.6, 1.6, C_SAND); sfx('thud'); } break;
    case 'climb': if (c === 0 && S.state === 'play') pop(a, b + 4.5, '爬上去了', '#cfe6ff', 2.4, 0.8); break;
    case 'recruit': ring(a, b + 1.6, 4, 0.6, 0.4, c === 0 ? '#bfe0ff' : '#ffc4b8', 0.5); burst(P_SPARK, a, b + 1.6, 10, 16, 0.5, 0.5, c === 0 ? C_SKY : C_SALMON); if (S.state === 'play') pop(a, b + 5.2, c === 0 ? '援兵上城！' : '敵軍援兵上城', c === 0 ? '#bfe0ff' : '#ffb0a0', 2.8, 1.1); sfx(c === 0 ? 'bonus' : 'bad'); break;
    case 'beacon': ring(a, b, 2, 14, 0.6, '#ffd08a', 0.7); burst(P_EMBER, a, b, 14, 12, 1.0, 0.8, C_ORANGE, 8); flash(0.18, '#ffe0a0'); if (S.state === 'play') pop(a, b + 4, c === 0 ? '狼煙點燃！連珠集滿' : '敵軍點燃狼煙！連珠集滿', c === 0 ? '#ffe14a' : '#ff8a7a', 3.2, 1.6); sfx('horn'); break;
    case 'pressin': burst(P_DUST, a, b, 6, 10, 0.8, 2.2, C_SAND, 3); ring(a, b, 0.5, 5, 0.3, '#e8e0d0', 0.4); if (S.state === 'play' && thr('press', 600)) pop(a, b + 5, c === 0 ? '壓頂！' : '敵軍壓頂', c === 0 ? '#ffe14a' : '#ff9a8a', 2.8, 1.0); sfx('thunk'); shake(0.2); break;
    case 'rivet': burst(P_SPARK, a, b, 3, 8, 0.3, 0.35, C_GOLD); if (thr('rivet', 120)) sfx('tick'); break;
    // ---- 第五篇第一批：煉金沸城（54-flux） ----
    case 'lqpour': for (let k = 0; k < 8; k++) part(P_SHARD, a + rndS() * 2, b + 0.5, rndS() * 12, 6 + Math.random() * 10, 0.5, 0.45, c === 1 ? (k & 1 ? C_WHITE : C_SKY) : C_DARK); if (thr('pour', 150)) sfx('splash'); break;
    case 'tankburst': for (let k = 0; k < 12; k++) part(P_SHARD, a + rndS() * 2, b, rndS() * 18, 4 + Math.random() * 12, 0.7, 0.55, c === 1 ? (k & 1 ? C_WHITE : C_SKY) : c === 2 ? C_DARK : C_ORANGE); if (c === 3) { burst(P_EMBER, a, b, 12, 12, 0.9, 0.7, C_ORANGE, 6); flash(0.1, '#ff9a4a'); } if (S.state === 'play') pop(a, b + 3.5, c === 1 ? '水槽破了' : c === 2 ? '油桶破了' : '熔爐破了！', d === 1 ? '#ffe14a' : '#ff9a8a', 2.6, 1.0); sfx(c === 3 ? 'lava' : 'splash'); break;
    case 'steam': part(P_SMOKE, a, b, rndS() * 3, 7, 1.0, 1.4, C_WHITE); if (thr('steam', 260)) sfx('steam'); break;
    case 'lqstone': burst(P_SMOKE, a, b + 0.4, 3, 5, 0.9, 1.3, C_WHITE, 4); burst(P_SPARK, a, b, 4, 8, 0.3, 0.4, C_ORANGE); if (thr('lqstone', 400)) sfx('fizz'); break;
    case 'lqmelt': if (Math.random() < 0.2) part(P_SHARD, a, b, rndS() * 4, 3, 0.4, 0.35, C_ICE); break;
    case 'oilfire': burst(P_EMBER, a, b, 6, 8, 0.7, 0.7, C_ORANGE, 5); if (thr('oilfire', 500)) sfx('fireboom'); break;
    case 'lqshock': flash(0.16, '#e0f0ff'); for (let k = 0; k < 4; k++) { const pts = [a, b]; for (let q = 1; q <= 4; q++) pts.push(a + rndS() * 10 * q / 4 * 2, b + rndS() * 3); FX.bolts.push({ pts, t: 0, max: 0.25, col: '#cfe8ff', w: 0.5 }); } if (S.state === 'play' && e > 0) pop(a, b + 4, (d > 30 ? '整片' : '') + '帶電！電暈 ' + e + ' 人', c === 0 ? '#ffe14a' : '#ff9a8a', 3.0, 1.3); sfx('thunder'); shake(0.3); break;
    // ---- 第五篇第二批：預告戰場（54-tele） ----
    case 'teleplan': if (c > 0 && S.state === 'play' && a === 1) { const st = S.st[1]; pop(st.cx, st.y0 + st.h + 4, d > 0 ? '敵軍鎖定（' + d + ' 人中了誘餌）' : '敵軍鎖定落點', '#ff9a8a', 2.8, 1.4); sfx('lock'); } break;
    case 'gearfire': part(P_FLASH, a, b, 0, 0, 0.1, 3.2, C_WHITEHOT); burst(P_SMOKE, a, b, 4, 8, 0.6, 1.6, C_GRAY); lightAdd(a, b, 6, C_GOLD, 0.6, 0.14); shake(0.15); sfx('cannon'); break;
    case 'gearturn': burst(P_SPARK, a, b, 10, 14, 0.4, 0.5, C_GOLD); ring(a, b, 1, 3.4, 0.25, '#ffe08a', 0.5); if (S.state === 'play' && thr('gearturn', 300)) pop(a, b + 3.4, d === 0 ? (c === 0 ? '砲台轉回原位' : '敵軍把砲台轉回去了') : e === 0 ? (c === 1 ? '敵軍砲台轉了！' : '砲台轉了') : (c === 0 ? '我方砲台被轉了' : '砲台轉了'), e === 0 ? '#ffe14a' : '#ff9a8a', 2.6, 1.0); sfx('ratchet'); break;
    case 'shoved': burst(P_DUST, a, b, 5, 10, 0.5, 1.4, C_SAND); if (S.state === 'play' && thr('shove', 400)) pop(a, b + 3, c === 1 ? '推開！' : '被推開了', c === 1 ? '#ffe14a' : '#ff9a8a', 2.6, 0.9); sfx('thunk'); break;
    case 'swivel': ring(a, b, 0.6, 2.4, 0.35, c === 1 ? '#7af0ff' : '#ffb070', 0.45); if (S.state === 'play' && thr('swivel' + c, 300)) pop(a, b + 1.6, d > 1 ? '砲口轉了兩次！' : '砲口轉向', c === 1 ? '#7af0ff' : '#ff9a8a', 2.4, 0.9); sfx('warp'); break;
    case 'dummy': burst(P_DUST, a, b, 4, 6, 0.5, 1.2, C_SAND); if (S.state === 'play' && c === 0) pop(a, b + 4.5, '草人插好了', '#ffe08a', 2.4, 0.9); sfx('thunk'); break;
    case 'dummypop': for (let k = 0; k < 10; k++) part(P_DEBRIS, a + rndS(), b + Math.random() * 2, rndS() * 10, 4 + Math.random() * 8, 0.8, 0.35, C_TAN); break;
    case 'dummyoff': burst(P_DUST, a, b + 1, 3, 4, 0.5, 1, C_SAND); break;
    // ---- 第五篇第二批：群星引力（54-astro） ----
    case 'boostgo': { const vx = Math.cos(d), vy = Math.sin(d); for (let k = 0; k < 10; k++) part(P_FIRE, a - vx * 0.8, b - vy * 0.8, -vx * (14 + Math.random() * 10) + rndS() * 4, -vy * (14 + Math.random() * 10) + rndS() * 4, 0.35, 0.8, C_ORANGE); ring(a, b, 0.4, 3, 0.2, '#ffe0a0', 0.4); lightAdd(a, b, 4, C_ORANGE, 0.5, 0.15); sfx('boost'); if (c === 0 && S.state === 'play' && thr('boost', 600)) pop(a, b + 2.5, '加速！', '#ffe14a', 2.4, 0.7); break; }
    case 'anchorin': ring(a, b, 7, 0.6, 0.6, c === 0 ? '#c8a8ff' : '#ff9ad8', 0.6); burst(P_SPARK, a, b, 12, 12, 0.6, 0.5, C_PURPLE); sfx('gravpull'); if (S.state === 'play' && thr('anchor', 500)) pop(a, b + 3, c === 0 ? '引力錨！' : '敵軍的引力錨', c === 0 ? '#e0c8ff' : '#ff9a8a', 2.6, 1.0); shake(0.2); break;
    case 'anchorout': ring(a, b, 0.6, 5, 0.4, '#c8a8ff', 0.5); burst(P_SPARK, a, b, 8, 10, 0.4, 0.4, C_PURPLE); break;
    case 'netcatch': for (let k = 0; k < 8; k++) part(P_DEBRIS, a + rndS() * 2, b + rndS() * 2, rndS() * 8, 3 + Math.random() * 5, 0.6, 0.3, C_TAN); sfx('netthrow'); if (S.state === 'play' && (d || e) && thr('net', 500)) pop(a, b + 3, (c === 0 ? '網住 ' : '敵軍網走 ') + (d ? d + ' 塊磚' : '') + (d && e ? '、' : '') + (e ? e + ' 個兵' : ''), c === 0 ? '#ffe14a' : '#ff9a8a', 2.6, 1.1); break;
    // ---- 第六篇第一批：崩土高原（54-soil） ----
    case 'soilblast': {          // 挖出一個坑：土塊往外噴、一團黃塵慢慢散開（坑越大越多）
      const n = Math.min(26, 6 + d * 0.6) * (FX.low ? 0.5 : 1);
      for (let k = 0; k < n; k++) { const a2 = -Math.PI * (0.1 + Math.random() * 0.8); part(P_DEBRIS, a + rndS() * c * 0.5, b, Math.cos(a2) * (8 + Math.random() * 14), -Math.sin(a2) * (8 + Math.random() * 16), 0.9 + Math.random() * 0.6, 0.35 + Math.random() * 0.4, Math.random() < 0.5 ? C_TAN : C_SAND); }
      for (let k = 0; k < Math.min(8, 2 + d * 0.2); k++) part(P_DUST, a + rndS() * c, b + Math.random() * 1.5, rndS() * 5, 1.5 + Math.random() * 3, 1.6 + Math.random(), 2 + c * 0.4, C_SAND);
      if (d > 6) { sfx('crumble'); shake(Math.min(0.8, d * 0.03)); }
      break;
    }
    case 'soildig': burst(P_DUST, a, b + 0.4, 4, 8, 0.6, 1.4, C_SAND, 3); sfx('dig'); break;
    case 'tamp': { for (let k = 0; k < 10; k++) part(P_DUST, a + rndS() * 4, b + 0.3, rndS() * 7, 1 + Math.random() * 2, 0.9, 1.6, C_SAND); ring(a, b + 0.2, 0.6, 4.5, 0.35, '#e8c88a', 0.5); sfx('thud'); if (S.state === 'play' && d > 1 && thr('tamp' + c, 900)) pop(a, b + 3, e ? (c === 0 ? '夯土！城前堆起土堤' : '敵軍在城前堆土堤') : (c === 0 ? '夯土！地基填回來了' : '敵軍把城腳填回去了'), c === 0 ? '#ffe9b0' : '#ff9a8a', 2.4, 1.0); break; }
    // ---- 第六篇第一批：海底龍宮（54-deep） ----
    case 'current': if (S.state === 'play' && S.round > 1 && (a || b)) pop(MID, 26, '海流：上層' + (a < 0 ? '←' : '→') + Math.abs(a) + '　下層' + (b < 0 ? '←' : '→') + Math.abs(b), '#bff0ff', 2.6, 1.6); break;
    case 'minein': burst(P_BUBBLE, a, b, 5, 5, 0.6, 0.3, C_WHITE, 3); sfx('tink'); break;
    case 'minepop': burst(P_BUBBLE, a, b, 8, 6, 0.8, 0.4, C_WHITE, 4); sfx('pop'); break;
    case 'mineboom': if (S.state === 'play' && thr('mineb' + c, 700)) pop(a, b + 3, c === 0 ? '水雷從底下炸開！' : '敵軍的水雷炸了', c === 0 ? '#ffe14a' : '#ff9a8a', 2.5, 1.0); break;
    case 'floatin': ring(a, b, 0.4, 3, 0.3, '#e8fbff', 0.4); burst(P_BUBBLE, a, b, 8, 6, 0.7, 0.35, C_WHITE, 4); sfx('pop'); if (S.state === 'play' && thr('fl' + c, 700)) pop(a, b + 3, d ? (c === 0 ? '把敵兵拔出城！' : '敵軍把你的兵拔走') : (c === 0 ? '浮囊！往上拔' : '敵軍的浮囊'), c === 0 ? '#ffe14a' : '#ff9a8a', 2.4, 1.0); break;
    case 'floatpop': burst(P_BUBBLE, a, b, 12, 9, 0.9, 0.45, C_WHITE, 6); sfx('pop'); break;
    case 'floatmiss': burst(P_BUBBLE, a, b, 4, 5, 0.5, 0.3, C_WHITE, 3); break;
    // ---- 第六篇第二批：雙城齊發（54-simul） ----
    case 'clash': ring(a, b, 0.4, 4.2, 0.3, '#fff4c8', 0.6); burst(P_SPARK, a, b, 14, 22, 0.45, 0.6, C_WHITEHOT); lightAdd(a, b, 5, C_GOLD, 0.6, 0.2); sfx('crack'); if (S.state === 'play' && thr('clash', 900)) pop(a, b + 2.5, '半空對撞！', '#fff4c8', 2.4, 0.9); break;
    case 'clashpop': burst(P_SPARK, a, b, 6, 14, 0.3, 0.45, C_WHITEHOT); ring(a, b, 0.3, 2.2, 0.2, '#ffe8a0', 0.4); break;
    case 'intercept': ring(a, b, 0.6, 5, 0.35, c === 0 ? '#bfe0ff' : '#ffb0a0', 0.6); if (d > 0) { sfx('flak'); if (S.state === 'play' && thr('icp' + c, 700)) pop(a, b + 3, c === 0 ? '攔下 ' + d + ' 發！' : '敵軍攔下 ' + d + ' 發', c === 0 ? '#ffe14a' : '#ff9a8a', 2.5, 1.0); } break;
    case 'smoke': for (let k = 0; k < (FX.low ? 6 : 14); k++) part(P_SMOKE, a + rndS() * 5, b + rndS() * 3, rndS() * 4, 1 + Math.random() * 2, 1.6 + Math.random(), 2.6 + Math.random() * 2, C_WHITE); sfx('whoosh'); break;
    case 'smokeoff': for (let k = 0; k < 6; k++) part(P_SMOKE, a + rndS() * 6, b + rndS() * 3, rndS() * 3, 2, 1.2, 2.4, C_WHITE); break;
    case 'simulfire': shake(0.3); break;
    // ---- 第六篇第三批：地龍（54-dragon） ----
    case 'dburrow': shake(1.3); sfx('roar'); sfx('crumble'); for (let k = 0; k < (FX.low ? 14 : 30); k++) part(P_DEBRIS, a + rndS() * 4, b + Math.random(), rndS() * 16, 8 + Math.random() * 18, 1 + Math.random() * 0.6, 0.4 + Math.random() * 0.5, k & 1 ? C_TAN : C_SAND); burst(P_DUST, a, b + 1, 14, 10, 1.2, 3, C_SAND, 3); if (S.state === 'play') pop(a, b + 7, '地龍從底下鑽出來了！', '#ff8a6a', 2.8, 1.4); break;
    case 'dswallow': shake(1.6); slowmo(0.4, 1.0, true); sfx('roar'); sfx('collapse'); burst(P_DUST, a, b, 20, 12, 1.4, 3.4, C_SAND, 4); if (S.state === 'play') pop(a, b + 10, '地龍整條吞下去了！', '#ff7a6a', 3.0, 1.6); break;
    case 'dquake': shake(2.0); sfx('rumble'); sfx('crumble'); if (S.state === 'play') pop(a, b + 14, '地動山搖！', '#ffb070', 3.2, 1.4); break;
    case 'dragonblock': sfx('shieldhit'); burst(P_DUST, a, b, 10, 8, 0.9, 2, C_SAND, 2); if (S.state === 'play') pop(a, b + 6, '護罩擋下來了：地龍縮回土裡', '#bfe0ff', 2.6, 1.3); break;
    // ---- 第六篇第三批：神威大砲（54-cannon） ----
    case 'swload': sfx('ratchet'); ring(a, b, 0.6, 5, 0.4, c === 0 ? '#bfe0ff' : '#ffb0a0', 0.6); if (S.state === 'play') pop(a, b + 6, c === 0 ? '神威大砲轉向敵城：下一輪跟著你開火' : '神威大砲轉向你了！', c === 0 ? '#bfe0ff' : '#ff8a7a', 2.6, 1.6); break;
    case 'swoff': sfx('click'); if (S.state === 'play' && thr('swoff', 800)) pop(a, b + 5, c === 0 ? '石台被搶回去了：大砲不替你開火' : '石台搶回來了：大砲不替敵軍開火', c === 0 ? '#ffb0a0' : '#bfe0ff', 2.3, 1.2); break;
    case 'swfire': shake(1.1); flash(0.12, '#fff0c8'); sfx('cannon'); sfx('boom'); burst(P_SMOKE, a, b, 16, 10, 1.4, 2.6, C_GRAY, 3); burst(P_SPARK, a, b, 18, 26, 0.5, 0.6, C_GOLD); lightAdd(a, b, 10, C_GOLD, 0.8, 0.3); if (S.state === 'play') pop(a, b + 4, '神威大砲！', c === 0 ? '#ffe14a' : '#ff8a7a', 3.2, 1.2); break;
    case 'flyup': burst(P_DUST, a, b - 0.5, 8, 8, 0.6, 1.4, C_WHITE, 2); ring(a, b, 0.4, 3, 0.3, c === 0 ? '#bfe0ff' : '#ffb0a0', 0.5); if (thr('flyup', 250)) sfx('whoosh'); break;
    case 'flyshot': if (thr('flyshot', 120)) sfx('bolt'); break;
    case 'pavisein': burst(P_SPARK, a, b, 8, 14, 0.4, 0.45, C_WHITEHOT); burst(P_DUST, a, b - 2.6, 6, 6, 0.6, 1.4, C_SAND, 2); sfx('clang'); if (S.state === 'play' && thr('pv' + c, 800)) pop(a, b + 2, c === 0 ? '鐵盾牌立起來了' : '敵軍立了一面鐵盾牌', c === 0 ? '#bfe0ff' : '#ffb0a0', 2.1, 0.9); break;
    case 'pavisemiss': burst(P_SPARK, a, b, 5, 10, 0.3, 0.4, C_WHITE); break;
    // ---- 第六篇第二批：冰湖推城（54-floe） ----
    case 'floeslide': burst(P_SHARD, a, b - 1.2, 6, 8, 0.5, 0.35, C_ICE, 3); burst(P_DUST, a, b - 1.2, 4, 4, 0.7, 1.2, C_WHITE, 1); if (thr('fslide', 400)) sfx('creak'); break;
    case 'floemove': if (S.state === 'play' && thr('fmove' + c, 600)) pop(a, b + 2.4, d > 0 ? (c === 0 ? '我方被推退 ' : '敵城被推退 ') + d.toFixed(1) + ' 公尺' : (c === 0 ? '冰錨拉回 ' : '敵軍拉回 ') + (-d).toFixed(1) + ' 公尺', d > 0 ? (c === 0 ? '#ff9a8a' : '#ffe14a') : '#bfe8ff', 2.3, 1.1); break;
    case 'floeedge': sfx('warn'); if (S.state === 'play') pop(a + (c === 0 ? 4 : -4), b + 4, c === 0 ? '快被推下冰湖了！' : '敵城快掉進冰湖了！', c === 0 ? '#ff7a6a' : '#ffe14a', 2.8, 1.6); break;
    case 'floesink': slowmo(0.35, 1.4, true); shake(1.4); flash(0.2, '#e8f6ff'); sfx('crack'); sfx('splash'); sfx('collapse');
      for (let k = 0; k < (FX.low ? 14 : 30); k++) part(P_SHARD, a + rndS() * 16, b + Math.random() * 2, rndS() * 14, 6 + Math.random() * 16, 0.9 + Math.random() * 0.6, 0.4 + Math.random() * 0.5, k & 1 ? C_ICE : C_WHITE);
      for (let k = 0; k < (FX.low ? 6 : 14); k++) part(P_SMOKE, a + rndS() * 14, b + 1, rndS() * 4, 2 + Math.random() * 3, 1.4, 2.4 + Math.random() * 2, C_WHITE);
      if (S.state === 'play') pop(a, b + 8, c === 0 ? '我方的城翻進冰湖了！' : '敵城整座翻進冰湖！', c === 0 ? '#ff7a6a' : '#ffe14a', 3.4, 2.0); break;
    case 'icebrace': { const gy = floeGY() + 0.3; burst(P_SHARD, d, gy, 8, 10, 0.5, 0.4, C_ICE, 4); ring(d, gy, 0.4, 2.6, 0.3, '#e8f6ff', 0.5); if (thr('ibr', 300)) sfx('clank'); if (S.state === 'play' && c === 0 && thr('ibrp', 900)) pop(a, b + 3, '冰錨！浮冰拉回來', '#bfe8ff', 2.2, 0.9); break; }
    // ---- 第五篇第三批：三重城（54-siege） ----
    case 'siegeclear': slowmo(0.3, 1.4, true); shake(1.6); flash(0.25, '#fff6d8'); sfx('collapse'); camFocus(b, c, 1.12, 2.2); break;
    case 'siegepick': ring(b, c, 2, 12, 0.5, '#ffe08a', 0.7); burst(P_SPARK, b, c, 18, 20, 0.6, 0.6, C_GOLD); if (a === 'repair') pop(b, c + 6, '攻城車修好了', '#bfe0ff', 3, 1.4); else if (a === 'reinforce') pop(b, c + 6, '援軍到了', '#bfe0ff', 3, 1.4); else if (a === 'powder') pop(b, c + 6, '火藥加量 ×1.2', '#ffe14a', 3, 1.4); else if (a === 'drums') pop(b, c + 6, '戰鼓！連珠、護罩充滿', '#ffe14a', 3, 1.4); else if (a === 'armor') pop(b, c + 6, '包上鐵皮了', '#cfe0ff', 3, 1.4); sfx('star', 2); break;
    case 'advance': sfx('rumble'); shake(0.5); break;
    case 'siegegone': for (let k = 0; k < 26; k++) part(P_SMOKE, a + rndS() * 14, 1 + Math.random() * b, rndS() * 6, 2 + Math.random() * 4, 1.2 + Math.random() * 0.8, 3 + Math.random() * 2, C_GRAY); break;
    case 'siegestage': if (typeof decalReset === 'function') decalReset(); for (let k = 0; k < 18; k++) part(P_DUST, b + rndS() * 16, 0.6 + Math.random() * 3, rndS() * 10, 2 + Math.random() * 4, 1.1, 2.6, C_SAND); sfx('thud'); break;
    case 'ramhit': burst(P_DEBRIS, a, b, 12, 18, 0.7, 0.6, C_TAN, 6); burst(P_DUST, a, b, 6, 10, 0.8, 2.0, C_SAND, 2); ring(a, b, 0.6, 5, 0.3, '#ffe0b0', 0.5); shake(0.5); sfx('thunk'); if (S.state === 'play' && thr('ram', 500)) pop(a, b + 4, c === 0 ? '撞城！' : '敵軍撞城', c === 0 ? '#ffe14a' : '#ff9a8a', 3, 1.0); break;
    case 'ladderin': burst(P_DEBRIS, a, b, 5, 6, 0.4, 0.4, C_TAN); sfx('thunk'); if (S.state === 'play' && c === 0) pop(a, b + 3.5, '雲梯鉤上了', '#ffe14a', 2.4, 0.9); break;
    case 'ladderdown': burst(P_DEBRIS, a, b, 8, 10, 0.6, 0.4, C_TAN, 3); if (S.state === 'play' && thr('ldown', 400)) pop(a, b + 3, c === 0 ? '雲梯斷了' : '敵軍的雲梯斷了', c === 0 ? '#ff9a8a' : '#ffe14a', 2.4, 0.9); break;
    case 'ladderraid': burst(P_SPARK, a, b, 12, 16, 0.4, 0.5, C_WHITE); ring(a, b, 0.5, 3.5, 0.25, '#ffffff', 0.5); sfx('axe'); if (S.state === 'play') pop(a, b + 3.5, d ? (c === 0 ? '登城！' : '敵軍登城了') : (c === 0 ? '登城砍牆' : '敵軍砍牆'), c === 0 ? '#ffe14a' : '#ff9a8a', 3, 1.1); break;
    case 'alter': ring(a, b, 0.6, 4, 0.4, '#b8ff9a', 0.5); burst(P_SPARK, a, b, 14, 12, 0.6, 0.5, C_GREEN); if (S.state === 'play' && d > 1 && thr('alter', 500)) pop(a, b + 3.5, (c === 1 ? '我方' : '敵城') + ' ' + d + ' 塊磚變成木頭', c === 1 ? '#ff9a8a' : '#ffe14a', 2.6, 1.1); sfx('warp'); break;
    // ---- 第五篇第三批：乾坤魔君（54-lord） ----
    case 'judge': {
      // 天秤審判：魔君頭上一圈金光；c 往哪邊壓（1 我方的城防比較高、被削平，-1 被補平），0 被護罩擋下。字寫在我方城上
      ring(a, b, 1, 16, 0.7, '#fff0c0', 0.8); flash(0.3, '#fff6dc'); sfx('chime'); sfx('bong'); shake(0.8);
      const st = S.st[0]; if (S.state === 'play' && st) pop(st.cx, st.y0 + st.h + 5, c === 0 ? '天秤審判被護罩擋下！' : c > 0 ? '天秤審判：你的城防被削平' : '天秤審判：你的城防被補平', c === 0 ? '#bfe0ff' : c > 0 ? '#ff9a8a' : '#ffe14a', 3.4, 1.8);
      break;
    }
    case 'judgehit': burst(P_SPARK, a, b, 6, 10, 0.5, 0.5, C_GOLD); ring(a, b, 0.4, 2.6, 0.3, '#fff0c0', 0.4); break;
    case 'judgeheal': burst(P_SPARK, a, b, 6, 8, 0.6, 0.5, C_GREEN); break;
    case 'flip': flash(0.5, '#c8a8ff'); shake(1.4); sfx('phase'); sfx('rumble'); vibrate(160); if (S.state === 'play') pop(S.st[0].cx, S.st[0].y0 + S.st[0].h + 6, c ? '乾坤倒轉！護罩撐住了' : '乾坤倒轉！', c ? '#bfe0ff' : '#c8a8ff', 4, 1.6); break;
    case 'mirageup': ring(a, b, 0.5, 5, 0.4, c === 0 ? '#c8e8ff' : '#ffc8d8', 0.5); burst(P_SPARK, a, b, 12, 12, 0.5, 0.5, c === 0 ? C_SKY : C_PINK); sfx('frost'); break;
    case 'starmark': ring(a, b, 0.4, 3.5, 0.4, '#ffe08a', 0.5); burst(P_SPARK, a, b, 8, 10, 0.5, 0.5, C_GOLD); sfx('chime'); if (S.state === 'play' && c === 0 && thr('star', 600)) pop(a, b + 3.5, '星位標好了：回合結束流星砸下來', '#ffe08a', 2.4, 1.2); break;
    case 'starfall': for (let k = 0; k < 14; k++) part(P_FIRE, a + rndS() * 0.6, b + 6 + k * 2.2, rndS() * 2, -30, 0.25, 1.2 - k * 0.05, C_GOLD); flash(0.15, '#fff0b0'); shake(0.7); sfx('boom'); break;
    case 'end': {
      slowmo(0.3, 1.8, true); shake(2.0); flash(0.3, '#fff6d8'); sfx('collapse'); vibrate(200); { const st = S.st[c], cc = st ? stCenter(st) : { x: a, y: b }; camFocus(cc.x, cc.y, 1.16, 2.6); }
      ring(a, b, 2, 16, 0.6, '#fff0b0', 0.7);         // 只留一圈小的，別把整座城垮下來的樣子蓋住
      break;
    }
    case 'flagfight': ring(a, b + 2, 2, 9, 0.6, '#ffd84a', 0.8); burst(P_SPARK, a, b + 3, 14, 18, 0.6, 0.6, C_GOLD); pop(a, b + 7, '扛起帥旗', '#ffe14a'); sfx('phase'); break;
    case 'bossback': ring(a, b, 14, 1.5, 0.5, '#ff7ad0', 0.8); burst(P_SPARK, a, b, 18, 30, 0.7, 0.8, C_PINK); burst(P_SMOKE, a, b, 6, 8, 0.8, 2.4, C_PURPLE); pop(a, b + 7, '魔王飛回來了', '#ff9ad8', 3.4, 1.4); flash(0.3, '#ff5aa0'); sfx('dark'); break;
    case 'phase': flash(0.7, '#ff5aa0'); shake(1.6); sfx('phase'); vibrate(120); break;
    case 'crumble': shake(0.5); sfx('collapse'); burst(P_DUST, a, b, 14, 10, 1.2, 2.6, C_SAND); pop(a, b + 8, c === 1 ? '敵城搖搖欲墜' : '我方城樓搖搖欲墜', c === 1 ? '#ffe14a' : '#ff9a8a', 3, 1.3); break;
    case 'bosscastle': flash(0.6, '#ffd36a'); shake(2.2); sfx('collapse'); vibrate(180); ring(a, b, 3, 18, 0.7, '#ffe08a', 0.8); pop(a, b + 9, '魔王城塌了！魔王摔下寶座', '#ffe14a', 4, 1.6); break;
    case 'sudden': flash(0.5, '#ff6a3a'); sfx('horn'); break;
    // ---- 第三篇：傷害數字、暴擊、屬性剋制、新兵器 ----
    case 'udmg': if (S.state === 'play' || c >= 1) numPop(a, b, c, e ? '#ffd23a' : d === 0 ? '#ff9a88' : '#ffffff', e ? 3.6 : 2.5, f, e); break;
    case 'bdmg': if (c >= 2) numPop(a, b, c, '#f3dca8', 2.1, 'b' + Math.round(a / 5) + ':' + Math.round(b / 5), false); break;
    case 'crit': ring(a, b, 0.5, 4.5, 0.3, '#ffe14a', 0.6); burst(P_SPARK, a, b, 10, 26, 0.4, 0.6, C_YELLOW); if (thr('crit', 260)) { pop(a, b + 3.4, '暴擊！', '#ffe14a', 3.4, 0.9); sfx('crit'); } break;
    case 'elem': if (thr('elem' + c, 700)) pop(a, b, c, ELEM_COL[c] || '#ffffff', 2.8, 0.9); break;
    case 'douse': burst(P_SMOKE, a, b, 6, 6, 1.0, 2.0, C_WHITE, 4); if (thr('douse', 600)) pop(a, b + 2, d === 1 ? '海水滅火' : '冰滅火', '#bfeeff', 2.8, 0.9); sfx('fizz'); break;          // d 1：泡進海水裡（第十三關的潮水）
    case 'split': part(P_FLASH, a, b, 0, 0, 0.12, 2.6, C_GOLD); ring(a, b, 0.5, 4, 0.25, '#fff0b0', 0.4); burst(P_SMOKE, a, b, 3, 6, 0.6, 1.4, C_GRAY); if (thr('split', 120)) sfx('pop'); break;
    case 'stuck': burst(P_SPARK, a, b, 5, 10, 0.3, 0.4, C_RED); if (thr('stuck', 200)) { sfx('stick'); if (S.state === 'play') pop(a, b + 2.6, c === 0 ? '炸藥黏上去了' : '敵軍的炸藥黏上來了！', c === 0 ? '#ffd0a0' : '#ff9a88', 2.6, 1.1); } break;
    case 'chargego': ring(a, b, 3, 0.5, 0.3, '#ff8a6a', 0.5); if (thr('chargego', 300)) sfx('warn'); break;
    case 'defuse': burst(P_SPARK, a, b, 8, 14, 0.4, 0.5, C_ORANGE); burst(P_SMOKE, a, b, 2, 4, 0.6, 1.2, C_GRAY); if (thr('defuse', 300)) { pop(a, b + 2.6, d === 1 ? '炸藥跟著掉下去了' : d === 2 ? '護罩悶熄了炸藥' : d === 3 ? '炸藥泡水啞了' : d === 4 ? '炸藥掉進岩漿燒掉了' : '炸藥被拆掉了', '#ffe9a0', 2.6, 1.0); sfx(d === 2 || d === 3 ? 'fizz' : 'click'); } break;          // d：1 黏的磚碎了、2 護罩悶熄、3 泡水
    case 'drill': burst(P_DEBRIS, a, b, 4, 12, 0.5, 0.4, C_TAN, 4); burst(P_SPARK, a, b, 4, 16, 0.25, 0.4, C_WHITEHOT); if (thr('drillhit', 90)) sfx('drill'); break;
    case 'chainhit': burst(P_SPARK, a, b, 6, 18, 0.3, 0.45, C_WHITEHOT); if (thr('chainhit', 120)) sfx('clang'); break;
    case 'tangle': if (S.state === 'play') pop(a, b + 2.6, '被鐵鍊纏住！', '#d8dee8', 2.6, 1.0); sfx('chainsnap'); break;
    case 'magpulse': for (let k = 0; k < 3; k++) ring(a, b, c * (1 - k * 0.22), 1, 0.45 + k * 0.1, '#9fd8ff', 0.5); burst(P_SPARK, a, b, 8, 20, 0.35, 0.45, C_SKY); sfx('mag'); break;
    case 'twister': burst(P_DUST, a, b, 8, 12, 0.8, 2.2, C_WHITE, 6); sfx('gust'); break;
    // 第三篇的環境
    case 'surge': {          // 暴潮：海水猛漲（兩座水寨的前面都濺起大浪）
      shake(1.2); sfx('surge'); vibrate(160); pop(MID, 30, '暴潮！', '#dff6ff', 4, 1.6);
      for (const st of S.st) { const fx = st.side === 0 ? st.x1 + 1 : st.x0 - 1; burst(P_SPARK, fx, b + 1, 18, 26, 0.7, 0.9, C_SKY); burst(P_SMOKE, fx, b + 2, 6, 10, 1.2, 2.6, C_WHITE, 5); }
      break;
    }
    case 'tide': if (thr('tide', 1500)) { pop(MID, 26, d === 2 ? '大潮：回合結束時暴潮' : b > (S.water ? S.water.y : 0) ? '漲潮' : '退潮', '#cfeefa', 2.8, 1.1); sfx('tide'); } break;
    case 'deluge': burst(P_SPARK, a, b, 20, 18, 0.6, 0.7, C_SKY); burst(P_SMOKE, a, b, 5, 6, 0.8, 1.8, C_WHITE, 4); pop(a, b + 3, '水塔破了！', '#cfeefa', 3, 1.2); sfx('splash'); shake(0.5); break;
    // 第十四關：風車、陣風、龍捲風
    case 'gust': if (thr('gust', 1200)) { pop(MID, 30, '陣風！飛 ' + a + ' 秒後風向反過來', '#e8f0ff', 2.6, 1.6); sfx('gust'); } break;
    case 'vortex': pop(a, b + 12, '龍捲風！', '#e8f0ff', 3.4, 1.4); sfx('gust'); shake(0.3); break;
    case 'vortexoff': burst(P_DUST, a, b + 2, 10, 10, 1.0, 2.2, C_SAND, 5); break;
    case 'rotorturn': if (thr('rotor', 1000)) sfx('creak'); break;
    case 'decouple': burst(P_SPARK, a, b, 24, 16, 0.6, 0.35, C_GOLD); burst(P_DEBRIS, a, b, 8, 10, 0.7, 0.3, C_GRAY, 3); pop(a, b + 6, '連結器斷了！', '#ffe0a8', 3.4, 1.4); sfx('clank'); setTimeout(() => sfx('screech'), 250); shake(0.6); vibrate(80); break;          // 第十六關
    case 'boilerblast': part(P_FLASH, a, b, 0, 0, 0.25, 9, C_WHITE); burst(P_SMOKE, a, b + 1, 30, 22, 2.2, 3.4, C_WHITE, 12); burst(P_SMOKE, a, b, 14, 12, 1.6, 2.4, C_GRAY, 8); burst(P_DEBRIS, a, b, 20, 24, 1, 0.5, C_DARK, 6); pop(a, b + 6, '鍋爐炸了！', '#ffffff', 3.8, 1.6); sfx('steam'); shake(1.1); vibrate(140); break;
    case 'gasblast': part(P_FLASH, a, b, 0, 0, 0.3, 10, C_GREEN); burst(P_EMBER, a, b, 34, 22, 1.1, 0.6, C_ORANGE, 8); burst(P_SMOKE, a, b, 16, 12, 1.8, 2.6, C_DARK, 8); pop(a, b + 6, '沼氣炸了！', '#c8ff8a', 3.6, 1.5); sfx('boom3'); shake(1.0); vibrate(120); break;          // 第十七關
    // 第十八關：機關巨獸
    case 'beaststep': burst(P_DUST, a, 0.3, c ? 9 : 5, 10, 0.9, 2.2, C_SAND, 3); if (c) shake(0.35); sfx('servo'); break;
    case 'beaststomp': part(P_FLASH, a, b, 0, 0, 0.18, 7, C_WHITE); burst(P_DUST, a, b, 26, 26, 1.2, 3.2, C_SAND, 6); burst(P_DEBRIS, a, b, 24, 22, 1.1, 0.6, C_GRAY, 8); ring(a, b, 1, 14, 0.6, '#ffe0b0', 0.8); pop(a, b + 7, c ? '護罩擋下一半！' : '踩城！', c ? '#bfe6ff' : '#ffb0a0', 3.6, 1.4); sfx('crash'); sfx('servo'); shake(1.8); vibrate(200); break;
    case 'quake': { ring(a, 0.4, 1, 10, 0.5, '#f3d8b0', 0.8); burst(P_DUST, a, 0.3, 18, 18, 1.1, 2.8, C_SAND, 4); shake(1.1); vibrate(140); sfx('rumble'); const x0 = a; for (let k = 1; k <= 4; k++) setTimeout(() => { const x = x0 - k * (c / 4 + 3); ring(x, 0.4, 1, 6, 0.4, '#f3d8b0', 0.6); burst(P_DUST, x, 0.3, 8, 12, 0.8, 2.2, C_SAND, 3); }, k * 120); pop(a, 8, '震地！', '#ffd0a0', 3.2, 1.2); break; }
    case 'flame': { const k = FX.low ? 2 : 5; for (let i = 0; i < k; i++) { const ang = c + (Math.random() - 0.5) * 0.3, sp = 22 + Math.random() * 14; part(i & 1 ? P_EMBER : P_FLASH, a, b, Math.cos(ang) * sp, Math.sin(ang) * sp, 0.55 + Math.random() * 0.4, i & 1 ? 0.5 : 2.2 + Math.random() * 1.6, i % 3 === 0 ? C_YELLOW : C_ORANGE); } sfx('flame'); break; }
    case 'beastact': if (c === 'grab') sfx('roar'); else if (c === 'beam') sfx('beam'); else if (c === 'flame') sfx('roar'); break;
    case 'beastnext': ring(a, b, 1, 8, 0.45, c === 'beam' || c === 'charge' ? '#ffd36a' : '#ff9a6a', 0.6); sfx(c === 'beam' ? 'warn' : 'roar'); break;
    case 'beastgrab': burst(P_SPARK, a, b, 10, 10, 0.4, 0.25, C_GOLD); pop(a, b + 4, '被叼走了！', '#ffb0a0', 3.0, 1.2); sfx('clank'); break;
    case 'beastthrow': pop(a, b + 4, '甩出去了！', '#ffd0a0', 3.0, 1.1); sfx('whoosh'); break;
    case 'beastbonk': ring(a, b, 1, 6, 0.4, '#bfe6ff', 0.7); pop(a, b + 3, '護罩擋住了！', '#bfe6ff', 2.8, 1.1); sfx('shieldhit'); break;
    case 'beastmiss': pop(a, b + 3, '咬空了', '#e0d0c0', 2.4, 0.9); break;
    case 'beastpart': {
      const big = c === 'knee' || c === 'head' || c === 'turret' || c === 'chest';
      part(P_FLASH, a, b, 0, 0, 0.2, big ? 8 : 5, C_ORANGE); burst(P_SPARK, a, b, big ? 30 : 16, 20, 0.7, 0.35, C_GOLD); burst(P_DEBRIS, a, b, big ? 16 : 8, 18, 1, 0.6, C_DARK, 5); burst(P_SMOKE, a, b, 8, 8, 1.4, 2.4, C_DARK, 4);
      const T = { cap: '護膝甲碎了！', knee: '膝關節斷了！巨獸踉蹌', head: '頭被打爛了！', turret: '砲台塌了！', chest: '胸甲掉了：核心露出來了' }[c];
      if (T) pop(a, b + 5, T, '#ffe0a8', big ? 3.8 : 3.0, 1.6);
      sfx(big ? 'crash' : 'chainsnap'); if (big) { shake(1.0); vibrate(120); } break;
    }
    case 'coreout': flash(0.3, '#ff9a4a'); ring(a, b, 2, 12, 0.6, '#ffd36a', 0.8); break;
    case 'beastrelease': burst(P_SMOKE, a, b, 22, 14, 1.6, 2.8, C_WHITE, 6); pop(a, b - 2, '放出小機械兵！', '#ffd0a0', 3.2, 1.4); sfx('steam'); break;
    case 'beaststagger': pop(a, b + 8, '踉蹌！', '#ffe14a', 3.6, 1.3); sfx('groan'); shake(0.9); break;
    case 'beasttangle': pop(a, b + 6, '腳被纏住了：少走一半', '#ffe0a8', 3.0, 1.3); sfx('chainsnap'); break;
    case 'beastboom': part(P_FLASH, a, b, 0, 0, 0.2, 6, C_ORANGE); burst(P_EMBER, a, b, 14, 16, 0.8, 0.5, C_ORANGE, 4); burst(P_SMOKE, a, b, 6, 6, 1.4, 2.4, C_DARK, 3); sfx('fireboom'); shake(0.5); break;
    case 'beastdie': flash(0.7, '#ffd08a'); shake(2.2); vibrate(300); burst(P_SMOKE, a, b, 40, 18, 2.2, 3.6, C_DARK, 10); burst(P_EMBER, a, b, 40, 24, 1.2, 0.6, C_ORANGE, 8); ring(a, b, 3, 24, 0.9, '#ffe08a', 0.9); sfx('collapse'); sfx('roar'); break;
    case 'pass': if (c === 1) { pop(MID, 30, '進隧道了！', '#ffd890', 3.2, 1.3); sfx('whistle'); } else if (c === 2) { pop(MID, 30, '出隧道了', '#ffe8c0', 2.8, 1.1); sfx('whistle'); } break;
    case 'armbreak': burst(P_DEBRIS, a, b, 12, 18, 0.8, 0.45, C_TAN, 4); burst(P_DUST, a, b, 5, 6, 0.8, 1.6, C_SAND); pop(a, b + 3, '帆架斷了！', '#ffe0a8', 2.8, 1.1); sfx('crash'); shake(0.4); break;
    case 'rotorfall': burst(P_DEBRIS, a, b, 22, 24, 1.0, 0.6, C_TAN, 6); burst(P_DUST, a, b, 10, 10, 1.2, 2.6, C_SAND, 6); pop(a, b + 5, '整具葉輪掉下來了！', '#ffe0a8', 3.6, 1.6); sfx('crash'); shake(1.0); vibrate(120); break;
    case 'rotorcrash': for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2 + 0.6; burst(P_DEBRIS, a + Math.cos(q) * d * 0.5, b + Math.sin(q) * d * 0.5, 10, 16, 0.9, 0.5, C_TAN, 4); } burst(P_DUST, a, b, 14, 12, 1.4, 2.8, C_SAND, 7); sfx('crash'); shake(0.7); break;          // 掉下來的葉輪砸在地上散掉
    // 第十五關：岩漿湖、鐵水鍋、火山彈
    case 'lavarise': if (thr('lava', 1500)) { pop(MID, 26, c ? '岩漿漲到最高了' : '岩漿上漲', '#ffc27a', 2.8, 1.1); sfx('lava'); shake(0.35); } break;
    case 'melt': burst(P_SMOKE, a, b + 0.3, 2 + Math.min(4, c | 0), 5, 1.0, 1.8, C_DARK, 4); burst(P_EMBER, a, b + 0.2, 5, 9, 0.7, 0.5, C_ORANGE, 3); if (thr('melt', 500)) sfx('fizz'); break;
    case 'pour': burst(P_EMBER, a, b, 22, 16, 0.8, 0.7, C_ORANGE); part(P_FLASH, a, b, 0, 0, 0.2, 5, C_GOLD); pop(a, b + 3, '鐵水澆下來了！', '#ffcf7a', 3.2, 1.3); sfx('pour'); shake(0.6); vibrate(80); break;
    case 'lavabomb': part(P_FLASH, a, b, 0, 0, 0.16, 4.2, C_ORANGE); burst(P_EMBER, a, b, 18, 22, 0.8, 0.7, C_ORANGE, 4); burst(P_SMOKE, a, b, 4, 8, 1.2, 2.4, C_DARK, 5); ring(a, b, 0.6, 5, 0.35, '#ffb05a', 0.6); break;
    case 'fix': burst(P_SPARK, a, b, 6, 10, 0.5, 0.45, C_GREEN, 4); if (thr('fix' + d, 500)) { pop(a, b + 2.4, '修好了', '#b8ff9a', 2.4, 0.9); sfx('fix'); } break;
    case 'wall': burst(P_DUST, a, b - 2, 6, 8, 0.6, 2, C_SAND, 3); pop(a, b + 3.2, '架起木牆', '#ffe0a8', 2.6, 1.0); sfx('fix'); break;
    case 'wind': sfx('gust'); break;
    // 第四篇：鉤索、鐵砣、傳送門、銅鏡、天秤
    case 'hookin': burst(P_SPARK, a, b, 6, 14, 0.3, 0.45, C_WHITEHOT); if (thr('hookin', 200)) { sfx('clang'); if (S.state === 'play') pop(a, b + 2.6, c === 0 ? '鉤住了！' : '被鉤住了', c === 0 ? '#ffe9a8' : '#ffb0a0', 2.6, 1.0); } break;
    case 'hookreel': ring(a, b, 0.5, 3.2, 0.3, '#ffe9a8', 0.4); sfx('reel'); break;
    case 'hookyank': burst(P_DUST, a, b, 8, 12, 0.6, 1.6, C_SAND, 3); burst(P_DEBRIS, a, b, 4, 12, 0.5, 0.4, C_TAN, 4); if (thr('yank', 250)) { pop(a, b + 3, d ? '扯出城了！' : '扯！', '#ffe0a8', 3.0, 1.0); sfx('chainsnap'); shake(0.3); } break;
    case 'hookcut': if (!d) { burst(P_DEBRIS, a, b, 4, 10, 0.4, 0.35, C_TAN, 3); if (thr('hookcut', 300)) { sfx('snap'); if (S.state === 'play') pop(a, b + 2.4, '繩子斷了', '#e0d0c0', 2.4, 0.9); } } break;
    case 'warpopen': ring(a, b, 0.5, 5, 0.45, c === 0 ? '#c8b0ff' : '#ffa0c8', 0.6); ring(d, e, 0.5, 4, 0.45, c === 0 ? '#c8b0ff' : '#ffa0c8', 0.6); burst(P_SPARK, a, b, 12, 16, 0.5, 0.5, c === 0 ? C_PURPLE : C_PINK); sfx('warp'); if (S.state === 'play') pop(a, b + 3, c === 0 ? '門開了' : '敵軍的門開在頭上', c === 0 ? '#e0d0ff' : '#ffb0c8', 2.8, 1.2); break;
    case 'warpin': case 'warpout': burst(P_SPARK, a, b, 3, 12, 0.3, 0.45, c === 0 ? C_PURPLE : c === 1 ? C_PINK : C_GOLD); if (t === 'warpout' && thr('warp', 160)) sfx('warp'); break;
    case 'warpclose': ring(a, b, 4, 0.5, 0.4, '#e0d0ff', 0.5); if (S.state === 'play') pop(a, b + 2, '門關了', '#e0d0ff', 2.4, 1.0); break;
    case 'warpfail': if (c === 0 && thr('warpfail', 2000) && S.state === 'play') pop(a, b + 2.6, '門珠要落在對面才開得了門', '#e0d0ff', 2.2, 1.3); break;
    case 'mirrorup': ring(a, b, 0.5, 3.6, 0.3, '#ffe08a', 0.4); if (thr('mirrorup', 300)) sfx('mirror'); break;
    case 'mirrorhit': part(P_FLASH, a, b, 0, 0, 0.12, 2.4, C_GOLD); burst(P_SPARK, a, b, 5, 16, 0.3, 0.45, C_GOLD); if (thr('mirrorhit', 160)) sfx('mirror'); if (thr('mirrorpop', 900) && S.state === 'play') pop(a, b + 2.4, '彈回去了！', '#ffe9a8', 2.6, 0.9); break;
    case 'mirrorbreak': burst(P_SHARD, a, b, 14, 22, 0.8, 0.55, C_GOLD, 6); sfx('shatter'); if (S.state === 'play') pop(a, b + 2.4, '銅鏡碎了', '#ffe0a8', 2.6, 1.1); break;
    case 'weightpress': burst(P_DUST, a, b, 3 + Math.min(4, c), 6, 0.6, 1.4, C_SAND, 2); if (thr('press', 600)) { sfx('creak'); if (S.state === 'play' && c >= 2) pop(a, b + 2.6, '壓得嘎吱響', '#e8d8c0', 2.4, 1.0); } break;
    case 'sawtilt': sfx('groan'); shake(0.4); if (S.state === 'play') pop(MID, 30, c === 0 ? '天秤回正' : (c > 0 ? '天秤往我方沉' : '天秤往敵方沉') + '（' + Math.abs(d) + '°）', c > 0 ? '#ffb0a0' : c < 0 ? '#bfe0ff' : '#ffffff', 3.0, 1.6); break;
    case 'sawroll': if (thr('sawroll', 1500)) { sfx('rumble'); if (S.state === 'play') pop(a, b + 3, '石球滾過去了！', '#e8e0d0', 2.6, 1.0); } break;
    case 'archshift': if (S.state === 'play' && thr('arch', 800)) sfx('warp'); break;
    // 第四篇第二批：藤、迴旋斧、地道、鼓樁、流沙
    case 'seedin': burst(P_DEBRIS, a, b, 4, 8, 0.4, 0.3, C_GREEN, 3); sfx('stick'); if (thr('seedin', 400) && S.state === 'play') pop(a, b + 2.4, c === 0 ? '種下去了' : '被種了藤', c === 0 ? '#c8f0a0' : '#ffb0a0', 2.4, 0.9); break;
    case 'seedfail': burst(P_DUST, a, b, 3, 6, 0.4, 0.8, C_TAN, 2); break;
    case 'sproutgrow': burst(P_DEBRIS, a, b, 4 + c * 0, 10, 0.5, 0.35, C_GREEN, 4); sfx('grow'); if (S.state === 'play' && thr('sgrow', 500)) pop(a, b + 2.6, '藤長了一截（' + d + '／3）', '#c8f0a0', 2.4, 1.0); break;
    case 'strangle': burst(P_DEBRIS, a, b, 12, 16, 0.7, 0.45, C_GREEN, 6); burst(P_DUST, a, b, 6, 10, 0.7, 1.4, C_TAN, 3); sfx('crumble'); shake(0.25); if (S.state === 'play') pop(a, b + 3, '勒碎了！', '#a8f080', 3.0, 1.2); break;
    case 'sproutdie': burst(P_DEBRIS, a, b, 5, 6, 0.6, 0.3, C_TAN, 2); if (S.state === 'play' && thr('sdie', 600)) pop(a, b + 2.2, '藤枯了', '#d8c8a0', 2.2, 0.9); break;
    case 'sproutcut': burst(P_DEBRIS, a, b, 6, 12, 0.5, 0.35, C_GREEN, 4); if (S.state === 'play' && thr('scut', 600)) pop(a, b + 2.2, '藤斷了', '#d8f0c0', 2.2, 0.9); break;
    case 'vinecut': burst(P_DEBRIS, a, b, 3, 10, 0.45, 0.3, C_GREEN, 3); if (thr('vinecut', 120)) sfx('snap'); if (S.state === 'play' && thr('vinecutp', 900)) pop(a, b + 2.2, '古藤斷了', '#d8f0c0', 2.4, 0.9); break;
    case 'vineburn': burst(P_EMBER, a, b, 5, 8, 0.6, 0.5, C_ORANGE, 3); if (S.state === 'play' && thr('vineburnp', 900)) pop(a, b + 2.2, '藤燒斷了', '#ffc890', 2.4, 0.9); break;
    case 'vinegrow': burst(P_SPARK, a, b, 3, 6, 0.5, 0.4, C_GREEN); if (thr('vinegrow', 200)) sfx('grow'); if (S.state === 'play' && thr('vinegrowp', 1200)) pop(a, b + 2.4, '古藤又長回來了', '#c8f0a0', 2.6, 1.2); break;
    case 'axechop': burst(P_DEBRIS, a, b, 5, 14, 0.45, 0.4, d ? C_TAN : C_GRAY, 4); sfx('chop'); break;
    case 'axeback': break;
    case 'axecatch': if (thr('axecatch', 300)) sfx('clang'); break;
    case 'axestick': burst(P_DUST, a, b, 3, 6, 0.4, 0.8, C_TAN, 2); if (thr('axestick', 200)) sfx('chop'); break;
    case 'molein': burst(P_DUST, a, b, 8, 10, 0.6, 1.3, C_SAND, 3); sfx('dig'); break;
    case 'molearrive': if (S.state === 'play' && c === 0 && thr('molearr', 900)) pop(a, b + 4, '挖到城腳了', '#f0d49a', 2.4, 1.0); break;
    case 'moleboom': burst(P_DUST, a, b, 18, 18, 1.0, 2.2, C_SAND, 4); burst(P_DEBRIS, a, b, 10, 20, 0.8, 0.5, C_TAN, 6); shake(0.5); if (S.state === 'play') pop(a, b + 4, '城腳底下炸開了！', '#ffd090', 2.8, 1.2); break;
    case 'molecave': burst(P_DUST, a, b + 1.4, 8, 8, 0.8, 1.4, C_SAND, 3); if (S.state === 'play' && thr('mcave', 600)) pop(a, b + 3, '地道塌了', '#e8d8b8', 2.4, 1.0); break;
    case 'molefar': case 'molefail': burst(P_DUST, a, b, 4, 6, 0.5, 1.0, C_SAND, 2); if (S.state === 'play' && c === 0 && thr('mfar', 900)) pop(a, b + 2.4, t === 'molefar' ? '太遠了，挖不到' : '地底下過不去', '#e8d8b8', 2.4, 1.0); break;
    case 'stakein': burst(P_DEBRIS, a, b, 4, 10, 0.4, 0.35, C_TAN, 3); sfx('thud'); break;
    case 'stakegone': burst(P_DEBRIS, a, b, 5, 12, 0.5, 0.35, C_TAN, 3); break;
    case 'drum': ring(a, b, 0.4, 2.4, 0.3, '#ffe0a8', 0.6); sfx('drum'); break;
    case 'drumquake': ring(a, b, 0.6, c, 0.55, '#f0d49a', 0.7); ring(a, b, 0.6, c * 0.6, 0.4, '#fff0c8', 0.5); burst(P_DUST, a, b, 10, 12, 0.8, 1.6, C_SAND, 3); shake(0.3); if (thr('quake', 120)) sfx('drum'); break;
    case 'sandsink': sfx('sand'); if (S.state === 'play') pop(a, 12, (c === 0 ? '我方' : '敵城') + '往流沙裡陷了 ' + d.toFixed(1) + ' 公尺', c === 0 ? '#ffd8a8' : '#bfe0ff', 2.6, 1.4); break;
    case 'sandhit': burst(P_DUST, a, b, 6, 10, 0.6, 1.4, C_SAND, 3); break;
    // 第四篇第三批：燈籠、照明箭、反重力、回聲、天空要塞
    case 'torchout': burst(P_EMBER, a, b, 6, 8, 0.6, 0.4, C_ORANGE, 3); if (thr('torchout', 300)) sfx('fizz'); if (S.state === 'play' && thr('torchoutp', 800)) pop(a, b + 2, c === 1 ? '敵寨的燈滅了' : '我方的燈滅了', c === 1 ? '#ffe9a8' : '#ffb0a0', 2.4, 1.0); break;
    case 'flarein': part(P_FLASH, a, b, 0, 0, 0.2, 4, C_WHITEHOT); burst(P_SPARK, a, b, 10, 14, 0.5, 0.4, C_GOLD); if (thr('flarein', 200)) sfx('lit'); if (S.state === 'play' && d && thr('flareinp', 900)) pop(a, b + 2.6, '照到人了', '#fff0a8', 2.4, 1.0); break;
    case 'flareout': burst(P_SMOKE, a, b, 3, 2, 0.8, 1.2, C_GRAY, 2); break;
    case 'gravon': ring(a, b, 0.5, 5, 0.5, '#c8b0ff', 0.6); sfx('warp'); if (S.state === 'play' && thr('gravon', 900)) pop(a, b + 3, '反重力！', '#d8c8ff', 2.6, 1.0); break;
    case 'gravslam': ring(a, b, 5, 0.5, 0.35, '#ffb0d0', 0.7); sfx('heave'); shake(0.5); if (S.state === 'play' && d > 0) pop(a, b + 4, '砸下去！', '#ffd0e0', 2.8, 1.0); break;
    case 'gravoff': ring(a, b, 4, 0.5, 0.4, '#c8b0ff', 0.4); break;
    case 'echoarm': if (S.state === 'play') { sfx('chime'); pop(a, b, '時砂回聲：上一輪的砲擊再來一次', c === 0 ? '#ffe9a8' : '#ffb0a0', 2.4, 1.4); } break;
    case 'echo': burst(P_SPARK, a, b, 4, 8, 0.5, 0.3, C_GOLD); break;
    case 'aeriealt': if (S.state === 'play') { sfx('rumble'); pop(a, b + 3, d > 0 ? '天空要塞升高了' : '天空要塞降下來了', '#d8e0ff', 2.4, 1.2); } break;
    case 'cannoncharge': if (S.state === 'play') { sfx('charge'); pop(a, b + 6, '主砲充能中！這一輪會轟過來', '#a8d8ff', 2.8, 1.6); } break;
    case 'cannonfire': part(P_FLASH, a, b, 0, 0, 0.18, 5, C_SKY); burst(P_SMOKE, a, b, 8, 8, 0.8, 2, C_GRAY, 3); sfx('cannon'); shake(0.6); break;
    case 'unitsunk': if (S.state === 'play') pop(a, b + 3, c === 0 ? '我方的兵陷進沙裡了' : '敵兵陷進沙裡了', c === 0 ? '#ffb0a0' : '#ffe9a8', 2.6, 1.2); break;
  }
  if (typeof uiEvent === 'function') uiEvent(t, a, b, c, d, e, f);
}
