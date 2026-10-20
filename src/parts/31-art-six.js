/* ===== 31-art-six: 第六篇的新兵、新砲彈怎麼畫（設計座標跟 30-art 一樣：兵 64×64、頭朝右；砲彈 32×16） ===== */
Object.assign(UNIT_ART, {
  digger(c, side, P) {
    // 崩土兵：頭上綁著汗巾、背上一捆短鎬，手上抱著一顆尖頭的崩土彈（鑽頭一圈一圈的螺紋）
    uShadow(c);
    c.save(); c.translate(14, 30); c.rotate(-0.5);
    c.strokeStyle = '#6a4626'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -12); c.stroke();
    c.beginPath(); c.moveTo(-7, -12); c.quadraticCurveTo(0, -16, 7, -12); c.lineWidth = 2.6; c.strokeStyle = '#8a929e'; c.stroke();
    c.restore();
    kLegs(c, P); kBody(c, P); uArm(c, P, 21, 38); kHead(c, side, P);
    rrect(c, 20, 10, 24, 4.4, 2); fs(c, '#e8d8b0', '#5a4626', 1.1); c.fillStyle = side ? '#c0302a' : '#2a6ad8'; c.fillRect(20, 12.2, 24, 1.2);
    c.save(); c.translate(46, 36); c.rotate(0.25);
    ell(c, -2, 0, 7, 6); fs(c, lg(c, 0, -6, 0, 6, [0, '#c49a64', 1, '#6a4422']), '#2a1608', 1.2);
    poly(c, [4, -5, 13, 0, 4, 5]); fs(c, lg(c, 4, -5, 4, 5, [0, '#dfe4ec', 1, '#5a5f6a']), '#1a1c22', 1.1);
    c.strokeStyle = '#3a3f48'; c.lineWidth = 0.9; c.beginPath(); for (const x of [6, 8.5, 11]) { c.moveTo(x, -4 + (x - 4) * 0.5); c.lineTo(x + 1.4, 4 - (x - 4) * 0.5); } c.stroke();
    c.restore();
    uArm(c, P, 42, 38);
  },
  rammer(c, side, P) {
    // 夯土兵：草帽、赤膊披著短褂，雙手把一根大木夯高高舉起來（夯頭一大塊圓木在頭頂旁邊，正要夯下去），背上一筐土
    uShadow(c);
    rrect(c, 9, 26, 13, 15, 3); fs(c, '#a8804a', '#4a3216', 1.2);
    c.strokeStyle = '#6a4a22'; c.lineWidth = 0.9; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(9, 29 + k * 3.4); c.lineTo(22, 29 + k * 3.4); c.stroke(); }
    ell(c, 15.5, 25.5, 7.5, 3); fs(c, '#b48a52', '#5a3a1a', 1);
    kLegs(c, P); kBody(c, P); uArm(c, P, 22, 38); kHead(c, side, P);
    ell(c, 32, 13, 16, 3.6); fs(c, '#e8c870', '#7a5a1a', 1.2); rrect(c, 24, 5.5, 16, 8, 3); fs(c, '#e8c870', '#7a5a1a', 1.2); c.fillStyle = side ? '#c0302a' : '#2a6ad8'; c.fillRect(24, 10.5, 16, 2);
    c.strokeStyle = '#7a5226'; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(50, 48); c.lineTo(54, 11); c.stroke();
    c.save(); c.translate(55, 7); c.rotate(0.1);
    rrect(c, -7.5, -5, 15, 10, 2.4); fs(c, lg(c, -7.5, 0, 7.5, 0, [0, '#c49a64', 0.5, '#8e6434', 1, '#6a4422']), '#2a1608', 1.3);
    c.strokeStyle = '#3a2410'; c.lineWidth = 1; c.beginPath(); c.moveTo(-7.5, -1.6); c.lineTo(7.5, -1.6); c.moveTo(-7.5, 1.8); c.lineTo(7.5, 1.8); c.stroke();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(60, 15); c.lineTo(61, 20); c.moveTo(63, 13); c.lineTo(64, 17); c.stroke();          // 往下夯的動線
    uArm(c, P, 52, 24); uArm(c, P, 51, 35);
  },
  torper(c, side, P) {
    // 魚雷兵：潛水頭盔（圓窗），肩上扛著一枚魚雷（尾巴一個螺旋槳）
    uShadow(c); kLegs(c, P); kBody(c, P); uArm(c, P, 21, 38); kHead(c, side, P);
    c.beginPath(); c.arc(32, 16, 13.5, 0, TAU); fs(c, 'rgba(190,236,255,.28)', '#3a5a6a', 1.8);
    c.strokeStyle = '#c8a050'; c.lineWidth = 2.2; c.beginPath(); c.arc(32, 16, 13.5, Math.PI * 0.75, Math.PI * 1.25); c.stroke();
    c.save(); c.translate(38, 24); c.rotate(-0.12);
    rrect(c, -14, -4, 26, 8, 4); fs(c, lg(c, 0, -4, 0, 4, [0, '#e8ecf2', 0.5, '#9aa2b0', 1, '#5a6270']), '#1a1c22', 1.2);
    ell(c, 12, 0, 4, 4); fs(c, side ? '#e8402e' : '#3a7ae8', '#1a1c22', 1.1);
    c.fillStyle = '#5a5f6a'; poly(c, [-14, -4, -18, -7, -18, 7, -14, 4]); c.fill(); c.strokeStyle = '#c8a050'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-19, -5); c.lineTo(-19, 5); c.stroke();
    c.restore();
    uArm(c, P, 44, 30);
  },
  miner(c, side, P) {
    // 水雷兵：水手的毛線帽（捲邊、頂上一顆毛球），額頭上推著一副潛水鏡；雙手把一顆大水雷舉到胸前（一圈觸角、頂上一顆紅燈）
    uShadow(c); kLegs(c, P); kBody(c, P); uArm(c, P, 21, 38); kHead(c, side, P);
    c.fillStyle = '#3a4250'; c.beginPath(); c.arc(32, 14, 11.5, Math.PI, 0); c.fill();
    rrect(c, 19.5, 11.5, 25, 4.2, 2); fs(c, side ? '#a83a30' : '#2e5aa8', '#1a1e26', 1);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 0.8; c.beginPath(); for (const x of [24, 28, 32, 36, 40]) { c.moveTo(x, 4.5 + Math.abs(x - 32) * 0.2); c.lineTo(x, 11.5); } c.stroke();
    c.beginPath(); c.arc(32, 2.4, 2.4, 0, TAU); fs(c, side ? '#e8604e' : '#5a8ae8', '#1a1e26', 0.8);
    rrect(c, 33, 15.6, 11, 4, 1.8); fs(c, 'rgba(170,220,240,.75)', '#1a1e26', 1.1);
    c.save(); c.translate(48, 30);
    c.strokeStyle = '#1a1e26'; c.lineWidth = 1.7; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.moveTo(Math.cos(a) * 7.5, Math.sin(a) * 7.5); c.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); } c.stroke();
    c.fillStyle = '#1a1e26'; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.beginPath(); c.arc(Math.cos(a) * 11, Math.sin(a) * 11, 1.2, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(0, 0, 8.2, 0, TAU); fs(c, rg(c, -2.5, -2.5, 0.5, 10, [0, '#8a909c', 0.5, '#3a3f4a', 1, '#14171c']), '#0e1014', 1.2);
    c.fillStyle = side ? '#e8402e' : '#3d86ff'; c.fillRect(-8.2, -1.2, 16.4, 2.4); c.fillStyle = '#ff5a3a'; c.beginPath(); c.arc(0, -8.4, 1.8, 0, TAU); c.fill();
    c.restore();
    uArm(c, P, 41, 39); uArm(c, P, 54, 40);
  },
  floater(c, side, P) {
    // 浮囊兵：背著一大捆摺好的帆布浮囊，手上拿著一個鼓起來的小浮囊（繩子一頭綁著鉤子）
    uShadow(c);
    rrect(c, 9, 24, 13, 18, 4); fs(c, '#d8b070', '#5a3a1a', 1.2); c.strokeStyle = '#7a5a2a'; c.lineWidth = 1; for (const y of [29, 34, 39]) { c.beginPath(); c.moveTo(9, y); c.lineTo(22, y); c.stroke(); }
    kLegs(c, P); kBody(c, P); uArm(c, P, 22, 38); kHead(c, side, P);
    c.fillStyle = '#2a3a48'; c.beginPath(); c.arc(32, 14, 12, Math.PI, 0); c.fill(); c.fillRect(20, 13, 24, 2.6);
    ell(c, 50, 18, 7, 8.5); fs(c, rg(c, 47, 14, 0.5, 9, [0, '#fff4d8', 0.5, side ? '#e89a70' : '#e8c070', 1, side ? '#9a4a28' : '#9a6a28']), '#4a2a10', 1.2);
    c.strokeStyle = '#4a2a10'; c.lineWidth = 1; c.beginPath(); c.moveTo(43, 18); c.quadraticCurveTo(50, 21, 57, 18); c.stroke();
    c.strokeStyle = '#6a5030'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(50, 26.5); c.lineTo(47, 36); c.stroke();
    uArm(c, P, 46, 36);
  },
  interceptor(c, side, P) {
    // 攔截兵：短披風、護目鏡，肩上扛著一具四管的小砲（砲口一圈火光的刻紋）
    uShadow(c); kLegs(c, P); kBody(c, P); uArm(c, P, 21, 38); kHead(c, side, P);
    rrect(c, 22, 13, 20, 4, 2); fs(c, '#2a2e38', '#101218', 1); c.fillStyle = '#9ae0ff'; c.fillRect(25, 14, 5, 2); c.fillRect(34, 14, 5, 2);
    c.save(); c.translate(40, 28); c.rotate(-0.55);
    for (let k = 0; k < 4; k++) { rrect(c, -4, -5.5 + k * 2.8, 20, 2.4, 1); fs(c, lg(c, 0, -5.5 + k * 2.8, 0, -3.1 + k * 2.8, [0, '#dfe4ec', 1, '#5a5f6a']), '#1a1c22', 0.8); }
    rrect(c, -8, -6, 8, 12, 2); fs(c, side ? '#a03a2a' : '#2a5aa8', '#14101e', 1.1);
    c.restore();
    uArm(c, P, 44, 32);
  },
  smoker(c, side, P) {
    // 煙幕兵：蒙面、腰上一排煙罐，手上拋著一顆冒煙的煙幕彈
    uShadow(c); kLegs(c, P); kBody(c, P); uArm(c, P, 21, 38); kHead(c, side, P);
    rrect(c, 22, 20, 20, 6, 2.5); fs(c, '#4a4a52', '#1a1a20', 1);
    for (let k = 0; k < 3; k++) { rrect(c, 22 + k * 6, 40, 5, 7, 1.5); fs(c, '#8a8e98', '#2a2c32', 0.9); }
    ell(c, 50, 22, 5.4, 5.4); fs(c, rg(c, 48, 20, 0.5, 6, [0, '#e8eaf0', 1, '#6a6e78']), '#2a2c32', 1.1);
    c.fillStyle = 'rgba(220,222,230,.75)'; for (const [x, y, r] of [[53, 14, 3.4], [57, 10, 2.8], [50, 9, 2.4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    uArm(c, P, 46, 30);
  },
  pusher(c, side, P) {
    // 衝擊兵：皮盔、厚棉甲，肩上架著一門短短胖胖的衝擊砲（砲口一塊平平的鐵撞板）
    uShadow(c); kLegs(c, P); kBody(c, P);
    rrect(c, 17, 27, 22, 15, 4); fs(c, '#8a6a48', '#3a2410', 1.1); c.strokeStyle = '#5a3e22'; c.lineWidth = 0.9; c.beginPath(); for (const y of [31, 35, 39]) { c.moveTo(17.5, y); c.lineTo(38.5, y); } c.stroke();
    uArm(c, P, 21, 38); kHead(c, side, P);
    c.beginPath(); c.arc(32, 15, 12.5, Math.PI * 1.02, -0.02); c.closePath(); fs(c, lg(c, 0, 3, 0, 15, [0, '#a8845a', 1, '#5a3e22']), '#2a1608', 1.2);
    rrect(c, 19, 13, 26, 3.4, 1.6); fs(c, side ? '#a83a30' : '#2e5aa8', '#1a1208', 0.9);
    c.save(); c.translate(40, 25); c.rotate(-0.1);
    rrect(c, -16, -5.5, 24, 11, 4); fs(c, lg(c, 0, -5.5, 0, 5.5, [0, '#8a8e98', 0.5, '#4a4e58', 1, '#24262c']), '#121318', 1.2);
    c.fillStyle = '#c8a050'; c.fillRect(-10, -5.5, 2.4, 11); c.fillRect(0, -5.5, 2.4, 11);
    rrect(c, 8, -8, 5, 16, 1.6); fs(c, lg(c, 8, 0, 13, 0, [0, '#c8ccd4', 1, '#6a6e78']), '#121318', 1.2);
    c.fillStyle = side ? '#e8402e' : '#3d86ff'; c.fillRect(9.2, -2, 2.6, 4);
    c.restore();
    uArm(c, P, 42, 32);
  },
  anchorman(c, side, P) {
    // 冰錨兵：毛皮帽（兩片護耳），背著一大捆繩子，肩上扛著一把鐵冰錨（彎彎的錨爪）
    uShadow(c);
    ell(c, 15, 33, 7.5, 7.5); fs(c, '#c8a870', '#5a4220', 1.2); c.strokeStyle = '#8a6a3a'; c.lineWidth = 1; c.beginPath(); c.arc(15, 33, 4.6, 0, TAU); c.moveTo(17, 33); c.arc(15, 33, 2, 0, TAU); c.stroke();
    kLegs(c, P); kBody(c, P); uArm(c, P, 22, 38); kHead(c, side, P);
    c.beginPath(); c.arc(32, 14.5, 12.5, Math.PI, 0); c.closePath(); fs(c, '#6a4e36', '#2a1a0e', 1.1);
    rrect(c, 18.5, 11, 27, 5, 2.4); fs(c, '#e8dcc4', '#6a5a40', 1); c.fillStyle = side ? '#c0302a' : '#2a6ad8'; c.fillRect(30, 4.5, 4, 6);
    rrect(c, 18, 14, 5, 10, 2.4); fs(c, '#e8dcc4', '#6a5a40', 1); rrect(c, 41, 14, 5, 10, 2.4); fs(c, '#e8dcc4', '#6a5a40', 1);
    c.save(); c.translate(44, 30); c.rotate(-0.55);
    c.strokeStyle = '#4a4e58'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(12, 0); c.stroke();
    c.strokeStyle = '#2a2c32'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(12, -8); c.quadraticCurveTo(19, 0, 12, 8); c.stroke();
    c.fillStyle = '#c8ccd4'; poly(c, [10, -10, 14, -8, 11, -6]); c.fill(); poly(c, [10, 10, 14, 8, 11, 6]); c.fill();
    c.strokeStyle = '#2a2c32'; c.lineWidth = 2; c.beginPath(); c.arc(-15, 0, 2.4, 0, TAU); c.stroke();
    c.restore();
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(29, 38); c.quadraticCurveTo(24, 46, 19, 39); c.stroke();
    uArm(c, P, 40, 36); uArm(c, P, 50, 28);
  },
  flyer(c, side, P) {
    // 飛兵：背上一對竹骨紙翼（翼面染成自己這一邊的顏色），頭上皮帽、額前一副風鏡，手上一把短弩
    uShadow(c);
    const wc = side ? ['#f0a090', '#c0302a'] : ['#a8c8ff', '#2a6ad8'];
    // 一面扇形的紙翼：竹骨從肩膀散開，骨和骨之間的紙微微往裡凹
    const pts = [[6, 3], [-1, 14], [-2, 27], [3, 39], [12, 44]];
    c.beginPath(); c.moveTo(21, 27); for (let k = 0; k < pts.length; k++) { const [x, y] = pts[k]; if (k === 0) c.lineTo(x, y); else { const [px, py] = pts[k - 1]; c.quadraticCurveTo((px + x) / 2 + 2.5, (py + y) / 2, x, y); } } c.closePath();
    fs(c, lg(c, 21, 27, -2, 20, [0, wc[0], 1, wc[1]]), '#3a2a14', 1.1);
    c.strokeStyle = '#6a4a22'; c.lineWidth = 1.1; c.beginPath(); for (const [x, y] of pts) { c.moveTo(21, 27); c.lineTo(x, y); } c.stroke();
    kLegs(c, P); kBody(c, P); uArm(c, P, 21, 38); kHead(c, side, P);
    c.beginPath(); c.arc(32, 14.5, 12, Math.PI, 0); c.closePath(); fs(c, '#7a5a38', '#2a1a0e', 1.1);
    rrect(c, 22, 9, 20, 5, 2.4); fs(c, '#3a3e48', '#14161a', 1); ell(c, 28, 11.5, 3, 2.2); fs(c, 'rgba(170,220,240,.85)', '#14161a', 0.8); ell(c, 36, 11.5, 3, 2.2); fs(c, 'rgba(170,220,240,.85)', '#14161a', 0.8);
    c.save(); c.translate(46, 34); c.rotate(-0.08);
    c.strokeStyle = '#6a4a22'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke();
    c.strokeStyle = '#3a2a14'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(4, -6); c.quadraticCurveTo(9, 0, 4, 6); c.stroke();
    c.strokeStyle = '#e8e0c8'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(4, -6); c.lineTo(-1, 0); c.lineTo(4, 6); c.stroke();
    c.restore();
    uArm(c, P, 42, 35);
  },
  dragon(c, side, P) {
    // 地龍：土金色的龍身盤成一圈（一節一節的鱗、背上一排鰭），龍頭朝前：兩支鹿角、長長的龍鬚、張著嘴、眼睛發著熔岩的光
    const eye = side ? '#ffb030' : '#7ae0ff';
    c.fillStyle = 'rgba(6,10,30,.3)'; ell(c, 32, 59, 22, 4); c.fill();
    c.fillStyle = rg(c, 34, 30, 4, 32, [0, 'rgba(255,150,60,.3)', 1, 'rgba(255,120,40,0)']); c.beginPath(); c.arc(34, 30, 32, 0, TAU); c.fill();
    // 盤著的身子（後面一圈）
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#5a3a14'; c.lineWidth = 15; c.beginPath(); c.moveTo(6, 54); c.bezierCurveTo(2, 34, 18, 26, 30, 40); c.bezierCurveTo(40, 52, 56, 52, 58, 40); c.stroke();
    c.strokeStyle = lg(c, 0, 26, 0, 58, [0, '#e0b060', 0.5, '#a8762e', 1, '#6a4416']); c.lineWidth = 12.5; c.stroke();
    c.strokeStyle = 'rgba(70,40,10,.55)'; c.lineWidth = 1.1; for (const [x, y] of [[8, 46], [11, 38], [17, 33], [24, 34], [30, 40], [36, 46], [43, 49], [50, 48], [55, 44]]) { c.beginPath(); c.arc(x, y, 3.2, 0.2, 2.6); c.stroke(); }
    c.fillStyle = '#c0582a'; for (const [x, y, a] of [[10, 34, -0.6], [18, 28, -0.2], [27, 31, 0.3], [40, 42, 0.5], [50, 41, -0.1]]) { c.save(); c.translate(x, y); c.rotate(a); poly(c, [-2.6, 0, 0, -6, 2.6, 0]); c.fill(); c.restore(); }
    // 脖子往上接到頭
    c.strokeStyle = '#5a3a14'; c.lineWidth = 13; c.beginPath(); c.moveTo(56, 42); c.quadraticCurveTo(58, 28, 46, 22); c.stroke();
    c.strokeStyle = lg(c, 40, 22, 60, 42, [0, '#e8c070', 1, '#a8762e']); c.lineWidth = 10.5; c.stroke();
    // 頭：長長的吻、張開的嘴、鼻孔、眼睛
    c.save(); c.translate(42, 18);
    c.fillStyle = '#8a5a20'; poly(c, [-10, -3, 4, -6, 18, -2, 20, 2, 8, 3, -8, 6]); c.fill();
    poly(c, [-9, -4, 2, -9, 16, -6, 21, -1, 10, 1, -6, 2]); fs(c, lg(c, 0, -9, 0, 2, [0, '#f0cc80', 1, '#b07a30']), '#3a2408', 1.1);
    poly(c, [-6, 3, 8, 4, 19, 6, 12, 10, -4, 9]); fs(c, lg(c, 0, 3, 0, 10, [0, '#c8904a', 1, '#7a4e1c']), '#3a2408', 1.1);
    c.fillStyle = '#ff6a2a'; poly(c, [-2, 2.4, 14, 2.6, 17, 4.6, 0, 6.6]); c.fill();
    c.fillStyle = '#fff4dc'; for (const x of [2, 6, 10, 14]) { poly(c, [x, 1.6, x + 1.2, 4, x + 2.2, 1.6]); c.fill(); poly(c, [x, 7.6, x + 1.2, 5.2, x + 2.2, 7.6]); c.fill(); }
    c.fillStyle = '#2a1404'; c.beginPath(); c.arc(18.4, -3.2, 0.9, 0, TAU); c.fill();
    c.fillStyle = eye; c.beginPath(); c.ellipse(1, -4.4, 2.6, 1.6, -0.2, 0, TAU); c.fill(); c.fillStyle = '#1a0a00'; c.fillRect(0.6, -5.6, 1, 2.6);
    // 鹿角、龍鬚
    c.strokeStyle = '#e8dcc0'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-4, -6); c.quadraticCurveTo(-10, -14, -6, -20); c.moveTo(-7, -13); c.lineTo(-12, -15); c.moveTo(0, -7); c.quadraticCurveTo(-2, -15, 4, -19); c.moveTo(-1, -13); c.lineTo(3, -14); c.stroke();
    c.strokeStyle = '#e8b050'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(16, 0); c.bezierCurveTo(22, 4, 20, 12, 26, 14); c.moveTo(14, 1); c.bezierCurveTo(16, 8, 10, 12, 14, 18); c.stroke();
    c.restore();
  },
  shieldman(c, side, P) {
    // 盾衛：鐵盔、鐵甲，身前立著一面大鐵盾牌（盾上一個獸面、四角鉚釘），盾牌比人還高
    uShadow(c); kLegs(c, P); kBody(c, P); uArm(c, P, 21, 38); kHead(c, side, P);
    c.beginPath(); c.arc(32, 14, 12.5, Math.PI, 0); c.closePath(); fs(c, lg(c, 0, 2, 0, 14, [0, '#c8ccd4', 1, '#5a5f6a']), '#1a1c22', 1.2);
    c.fillStyle = side ? '#c0302a' : '#2a6ad8'; c.beginPath(); c.moveTo(32, 1.5); c.lineTo(29.5, -4); c.lineTo(34.5, -4); c.closePath(); c.fill();
    rrect(c, 40, 10, 15, 42, 2.6); fs(c, lg(c, 40, 0, 55, 0, [0, '#9aa0aa', 0.5, '#d8dce4', 1, '#6a707c']), '#121318', 1.4);
    c.strokeStyle = side ? '#c0302a' : '#2a6ad8'; c.lineWidth = 2; c.beginPath(); c.rect(42.5, 12.5, 10, 37); c.stroke();
    c.fillStyle = '#2a2c32'; for (const [x, y] of [[43, 13], [52, 13], [43, 49], [52, 49]]) { c.beginPath(); c.arc(x, y, 1.1, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(47.5, 30, 4.6, 0, TAU); fs(c, '#c8a050', '#3a2a10', 1); c.fillStyle = '#3a2a10'; c.fillRect(45.2, 28.4, 1.4, 1.4); c.fillRect(48.4, 28.4, 1.4, 1.4); c.fillRect(45.6, 31.6, 3.8, 1);
    uArm(c, P, 41, 34);
  }
});
Object.assign(SHOT_ART, {
  dfire(c) {          // 地火彈：一塊燒得通紅的熔岩石，拖著火星
    c.fillStyle = rg(c, 14, 8, 0.5, 10, [0, 'rgba(255,200,90,.9)', 0.5, 'rgba(255,110,30,.45)', 1, 'rgba(255,80,20,0)']); c.beginPath(); c.arc(14, 8, 10, 0, TAU); c.fill();
    poly(c, [10, 3, 18, 2.4, 23, 7, 20, 13, 12, 13.4, 8, 9]); fs(c, lg(c, 0, 2, 0, 14, [0, '#5a2a14', 1, '#2a1006']), '#140602', 1);
    c.strokeStyle = '#ffb040'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(12, 5); c.lineTo(16, 8); c.lineTo(14, 11); c.moveTo(18, 5); c.lineTo(20, 9); c.stroke();
  },
  shenwei(c) {          // 神威大砲的砲彈：一顆大黑鐵球，一圈銅箍，引信冒著火星
    c.beginPath(); c.arc(16, 8, 7.5, 0, TAU); fs(c, rg(c, 13, 5, 0.5, 9, [0, '#7a808c', 0.5, '#2e3238', 1, '#0e1012']), '#060708', 1.2);
    c.strokeStyle = '#c8a050'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(16, 8, 2.4, 7.4, 0, 0, TAU); c.stroke();
    c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(9, 2.5, 1.6, 0, TAU); c.fill(); c.fillStyle = '#ff7a2a'; c.beginPath(); c.arc(7.5, 1.4, 1, 0, TAU); c.fill();
  },
  dart(c, side) {          // 短弩箭：細細一支，箭頭分敵我
    c.strokeStyle = '#6a4a22'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, 8); c.lineTo(24, 8); c.stroke();
    poly(c, [24, 5.5, 29, 8, 24, 10.5]); c.fillStyle = side ? '#e8402e' : '#3a7ae8'; c.fill();
    c.fillStyle = '#e8e0c8'; poly(c, [6, 8, 3, 5, 8, 8]); c.fill(); poly(c, [6, 8, 3, 11, 8, 8]); c.fill();
  },
  pavise(c, side) {          // 盾牌彈：一面摺起來的鐵盾牌（邊框分敵我）
    rrect(c, 9, 2, 14, 12, 2); fs(c, lg(c, 9, 0, 23, 0, [0, '#9aa0aa', 0.5, '#d8dce4', 1, '#6a707c']), '#121318', 1.1);
    c.strokeStyle = side ? '#e8402e' : '#3a7ae8'; c.lineWidth = 1.4; c.strokeRect(11, 4, 10, 8);
    c.beginPath(); c.arc(16, 8, 2, 0, TAU); c.fillStyle = '#c8a050'; c.fill();
  },
  impact(c, side) {          // 衝擊彈：短胖的鐵殼，彈頭一塊平平的撞板（一圈銅箍）
    rrect(c, 5, 3.5, 18, 9, 3); fs(c, lg(c, 0, 3.5, 0, 12.5, [0, '#b8bcc6', 0.5, '#6a6e78', 1, '#2e3036']), '#121318', 1.1);
    c.fillStyle = '#c8a050'; c.fillRect(9, 3.5, 2, 9); c.fillRect(16, 3.5, 2, 9);
    rrect(c, 23, 1.5, 4.5, 13, 1.4); fs(c, lg(c, 23, 0, 27.5, 0, [0, '#e0e4ec', 1, '#7a7e88']), '#121318', 1.1);
    c.fillStyle = side ? '#e8402e' : '#3d86ff'; c.fillRect(24, 6.5, 2.4, 3);
  },
  quake(c) {          // 崩土彈：一顆土黃色的鐵殼彈，前面一個螺紋鑽頭
    ell(c, 11, 8, 8, 6); fs(c, lg(c, 0, 2, 0, 14, [0, '#d8b07a', 0.5, '#a07040', 1, '#5a3a1c']), '#2a1608', 1.1);
    poly(c, [18, 3, 29, 8, 18, 13]); fs(c, lg(c, 18, 3, 18, 13, [0, '#e8ecf2', 1, '#5a5f6a']), '#1a1c22', 1);
    c.strokeStyle = '#3a3f48'; c.lineWidth = 0.9; c.beginPath(); for (const x of [20, 23, 26]) { c.moveTo(x, 3.5 + (x - 18) * 0.42); c.lineTo(x + 1.6, 12.5 - (x - 18) * 0.42); } c.stroke();
    c.fillStyle = 'rgba(255,240,200,.6)'; c.beginPath(); c.ellipse(9, 5.5, 3.5, 1.4, -0.3, 0, TAU); c.fill();
  },
  torp(c, side) {          // 魚雷：銀色長身、彈頭分敵我、尾巴的螺旋槳
    rrect(c, 4, 4.5, 22, 7, 3.5); fs(c, lg(c, 0, 4.5, 0, 11.5, [0, '#f0f2f6', 0.5, '#9aa2b0', 1, '#5a6270']), '#1a1c22', 1);
    ell(c, 26, 8, 3.4, 3.4); fs(c, side ? '#e8402e' : '#3a7ae8', '#1a1c22', 1);
    poly(c, [4, 4.5, 1, 2, 1, 14, 4, 11.5]); c.fillStyle = '#5a5f6a'; c.fill();
    c.strokeStyle = '#c8a050'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0.5, 3); c.lineTo(0.5, 13); c.stroke();
  },
  mine(c, side) {          // 水雷：黑鐵球一圈觸角
    c.strokeStyle = '#1a1e26'; c.lineWidth = 1.1; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.moveTo(16 + Math.cos(a) * 5, 8 + Math.sin(a) * 5); c.lineTo(16 + Math.cos(a) * 7.5, 8 + Math.sin(a) * 7.5); } c.stroke();
    c.beginPath(); c.arc(16, 8, 5.4, 0, TAU); fs(c, rg(c, 14, 6, 0.4, 6.5, [0, '#8a909c', 0.5, '#3a3f4a', 1, '#14171c']), '#0e1014', 1);
    c.fillStyle = side ? '#e8402e' : '#3d86ff'; c.fillRect(10.6, 7.2, 10.8, 1.6);
  },
  burst(c, side) {          // 攔截彈：細長的鋼彈，彈頭一圈亮亮的引信環
    rrect(c, 6, 5.5, 18, 5, 2.4); fs(c, lg(c, 0, 5.5, 0, 10.5, [0, '#eef0f4', 1, '#6a707c']), '#1a1c22', 1);
    poly(c, [24, 5.5, 29, 8, 24, 10.5]); c.fillStyle = side ? '#e8402e' : '#3a7ae8'; c.fill();
    c.strokeStyle = '#ffe08a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(21, 5); c.lineTo(21, 11); c.stroke();
  },
  smoke(c) {          // 煙幕彈：一顆灰色的罐子，尾巴拖著一縷白煙
    rrect(c, 10, 4, 12, 8, 2.4); fs(c, lg(c, 0, 4, 0, 12, [0, '#c8ccd4', 1, '#5a5e68']), '#22242a', 1);
    c.fillStyle = 'rgba(230,232,238,.8)'; for (const [x, y, r] of [[7, 8, 2.6], [3.5, 7, 2]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  },
  buoy(c, side) {          // 浮囊彈：一捆綁好的帆布囊，後面拖著一截繩子
    ell(c, 18, 8, 7, 5.5); fs(c, lg(c, 0, 2.5, 0, 13.5, [0, '#f8e2b0', 0.5, side ? '#e89a70' : '#e8c070', 1, side ? '#9a4a28' : '#9a6a28']), '#4a2a10', 1);
    c.strokeStyle = '#4a2a10'; c.lineWidth = 1; c.beginPath(); c.moveTo(15, 3); c.lineTo(15, 13); c.moveTo(21, 3); c.lineTo(21, 13); c.stroke();
    c.strokeStyle = '#6a5030'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(11, 8); c.quadraticCurveTo(6, 5, 2, 9); c.stroke();
  }
});
