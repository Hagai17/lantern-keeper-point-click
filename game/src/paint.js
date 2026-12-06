// Painted backgrounds for The Lantern Keeper's Last Tide.
// Every scene is drawn from scratch on canvas: layered gradients, seeded brush
// strokes, silhouettes and warm lamplight against a storm-dusk palette.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
export function poly(ctx, pts, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
export function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function brushStrokes(ctx, seed, x, y, w, h, colors, n, len = 46) {
  const r = rng(seed);
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    ctx.strokeStyle = colors[(r() * colors.length) | 0];
    ctx.globalAlpha = 0.10 + r() * 0.22; ctx.lineWidth = 3 + r() * 9;
    const sx = x + r() * w, sy = y + r() * h, a = (r() - 0.5) * 0.5;
    ctx.beginPath(); ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + Math.cos(a) * len * 0.5, sy + Math.sin(a) * len * 0.5 - 4, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();
}
function cloudBank(ctx, seed, y, color, alpha) {
  const r = rng(seed); ctx.save(); ctx.globalAlpha = alpha;
  for (let i = 0; i < 26; i++) ellipse(ctx, r() * 1320 - 20, y + (r() - 0.5) * 56, 70 + r() * 150, 16 + r() * 26, color);
  ctx.restore();
}
function starsAndMoon(ctx, t) {
  const r = rng(77);
  for (let i = 0; i < 130; i++) {
    ctx.save(); ctx.globalAlpha = 0.25 + r() * 0.7; ctx.fillStyle = '#ffeecb';
    ctx.fillRect(r() * 1280, r() * 210, 2, 2); ctx.restore();
  }
  glow(ctx, 1135, 78, 90, 'rgba(255,240,200,0.9)', 0.5);
  ellipse(ctx, 1135, 78, 34, 34, '#f7ead0');
  ellipse(ctx, 1122, 68, 30, 30, 'rgba(214,196,168,0.55)');
  ellipse(ctx, 1148, 92, 7, 6, 'rgba(190,170,140,0.6)');
  ellipse(ctx, 1128, 84, 5, 4, 'rgba(190,170,140,0.5)');
}
export function paintSky(ctx, t, storm = 0) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 380, [[0, '#16283f'], [0.42, '#274b63'], [0.72, '#7a5a63'], [1, '#e08a52']]);
  ctx.fillRect(0, 0, 1280, 380);
  starsAndMoon(ctx, t);
  cloudBank(ctx, 11, 52, '#1d3249', 0.85);
  cloudBank(ctx, 23, 118, '#33506a', 0.65);
  cloudBank(ctx, 37, 196, '#8a5f66', 0.42);
  if (storm > 0) cloudBank(ctx, 51, 84, '#101e30', storm * 0.7);
  // distant headland + tiny far lighthouse silhouette
  poly(ctx, [[0, 318], [150, 272], [300, 300], [430, 330], [430, 380], [0, 380]], '#1c3448');
  poly(ctx, [[820, 332], [980, 292], [1140, 318], [1280, 300], [1280, 380], [820, 380]], '#223d52');
  brushStrokes(ctx, 91, 0, 250, 1280, 120, ['#2c4d66', '#16283f', '#c97a52'], 60, 70);
}
export function paintSea(ctx, t, top = 348, bottom = 560, lit = false) {
  ctx.fillStyle = grad(ctx, 0, top, 0, bottom, [[0, '#d98a5c'], [0.18, '#476b7d'], [0.55, '#1e4258'], [1, '#122c40']]);
  ctx.fillRect(0, top, 1280, bottom - top);
  const r = rng(1234);
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 190; i++) {
    const y = top + 6 + r() * (bottom - top - 12);
    const x = r() * 1280, w = 14 + r() * 64 * ((y - top) / (bottom - top) + 0.3);
    const sparkle = Math.sin(t * 1.7 + i * 1.93) * 0.5 + 0.5;
    ctx.strokeStyle = i % 5 === 0 ? '#f2b27a' : (i % 3 === 0 ? '#9fc6c9' : '#38637c');
    ctx.globalAlpha = 0.16 + sparkle * 0.4; ctx.lineWidth = 1.6 + r() * 2.6;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3 - r() * 4, x + w, y); ctx.stroke();
  }
  ctx.restore();
  // moon path
  brushStrokes(ctx, 555, 1050, top + 8, 170, bottom - top - 20, ['#f7d9a0', '#e8a56b'], 42, 38);
  if (lit) brushStrokes(ctx, 777, 560, top + 10, 420, bottom - top - 24, ['#ffe9b0', '#f2b27a'], 70, 52);
}
function rock(ctx, x, y, w, h, seed, base = '#2a3542') {
  const r = rng(seed), pts = [];
  for (let i = 0; i <= 7; i++) pts.push([x + (w / 7) * i, y - h * (0.35 + r() * 0.65) * Math.sin((i / 7) * Math.PI)]);
  pts.push([x + w, y + 26], [x, y + 26]);
  poly(ctx, pts, base);
  brushStrokes(ctx, seed + 1, x, y - h * 0.7, w, h * 0.8, ['#46586a', '#18242f', '#6b7f8c'], 26, 34);
}
function gulls(ctx, t) {
  ctx.save(); ctx.strokeStyle = '#e8ddc8'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  const birds = [[300, 120, 0], [368, 96, 2.1], [700, 84, 4.0], [770, 132, 1.2], [520, 66, 5.3]];
  for (const [x, y, p] of birds) {
    const f = Math.sin(t * 3 + p) * 6, dx = Math.sin(t * 0.22 + p) * 22;
    ctx.beginPath(); ctx.moveTo(x + dx - 15, y + f);
    ctx.quadraticCurveTo(x + dx - 5, y - 6, x + dx, y);
    ctx.quadraticCurveTo(x + dx + 5, y - 6, x + dx + 15, y + f); ctx.stroke();
  }
  ctx.restore();
}
export function paintLighthouse(ctx, t, lit) {
  rock(ctx, 930, 512, 350, 120, 31);
  // tower, gently tapered, red-white bands with painted shading
  const bands = ['#e8ddc8', '#b84a3c', '#e8ddc8', '#b84a3c', '#e8ddc8'];
  for (let i = 0; i < 5; i++) {
    const y0 = 468 - i * 62, y1 = y0 - 62, w0 = 58 - i * 4, w1 = 54 - i * 4;
    poly(ctx, [[1062 - w0, y0], [1062 + w0, y0], [1062 + w1, y1], [1062 - w1, y1]], bands[i]);
    poly(ctx, [[1062 + w0 * 0.25, y0], [1062 + w0, y0], [1062 + w1, y1], [1062 + w1 * 0.25, y1]], 'rgba(20,30,48,0.28)');
    poly(ctx, [[1062 - w0, y0], [1062 - w0 * 0.55, y0], [1062 - w1 * 0.55, y1], [1062 - w1, y1]], 'rgba(255,214,160,0.20)');
  }
  brushStrokes(ctx, 41, 1006, 160, 112, 308, ['#8a4a3c', '#f2e4c8', '#5a6a7a'], 36, 30);
  // little windows spiralling up
  for (const [x, y] of [[1044, 408], [1078, 332], [1048, 256]]) {
    ctx.fillStyle = '#22303e'; ctx.fillRect(x - 8, y - 12, 16, 24);
    ctx.fillStyle = lit ? '#ffd98a' : '#7fa3ad'; ctx.fillRect(x - 5, y - 9, 10, 18);
  }
  // gallery + lamp room
  ctx.fillStyle = '#26313d'; ctx.fillRect(1002, 150, 120, 12);
  for (let i = 0; i < 9; i++) ctx.fillRect(1008 + i * 14, 128, 3, 24);
  ctx.fillRect(1002, 124, 120, 5);
  ctx.fillStyle = lit ? '#ffe6a3' : '#31485a'; ctx.fillRect(1028, 84, 68, 44);
  ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 5; ctx.strokeRect(1028, 84, 68, 44);
  ctx.beginPath(); ctx.moveTo(1062, 84); ctx.lineTo(1062, 128); ctx.stroke();
  poly(ctx, [[1018, 86], [1062, 44], [1106, 86]], '#8a3a30');
  ellipse(ctx, 1062, 42, 7, 7, '#26313d');
  if (lit) {
    glow(ctx, 1062, 106, 150, 'rgba(255,220,140,0.95)', 0.85);
    const sweep = Math.sin(t * 0.55) * 0.32;
    ctx.save(); ctx.translate(1062, 106); ctx.rotate(Math.PI + sweep);
    const bg = ctx.createLinearGradient(0, 0, 980, 0);
    bg.addColorStop(0, 'rgba(255,238,180,0.5)'); bg.addColorStop(1, 'rgba(255,238,180,0)');
    ctx.fillStyle = bg; poly(ctx, [[0, -13], [980, -96], [980, 96], [0, 13]], bg);
    ctx.restore();
    ellipse(ctx, 1062, 106, 17, 20, '#fff3c4');
  } else {
    ellipse(ctx, 1062, 106, 13, 16, '#54707e');
  }
  // keeper's door at the base
  ctx.fillStyle = '#4a3226'; ctx.beginPath();
  ctx.moveTo(1038, 470); ctx.lineTo(1038, 424); ctx.quadraticCurveTo(1062, 406, 1086, 424); ctx.lineTo(1086, 470); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c1e16'; ctx.lineWidth = 3; ctx.stroke();
  ellipse(ctx, 1078, 448, 4, 4, '#d9a441');
}
function boathouseExterior(ctx, t, doorOpen) {
  // stone-and-timber boathouse, warm window, hanging sign
  poly(ctx, [[36, 470], [36, 300], [300, 300], [300, 470]], '#5d4a3a');
  brushStrokes(ctx, 61, 36, 300, 264, 170, ['#77604a', '#42332a', '#8a7258'], 70, 52);
  for (let x = 58; x < 300; x += 34) { ctx.fillStyle = 'rgba(30,20,14,0.35)'; ctx.fillRect(x, 300, 3, 170); }
  poly(ctx, [[14, 306], [168, 216], [322, 306], [292, 306], [168, 240], [44, 306]], '#33424f');
  brushStrokes(ctx, 63, 30, 226, 280, 76, ['#46586a', '#22303e', '#7a5a4a'], 44, 40);
  // chimney with smoke curls
  ctx.fillStyle = '#6a5a4c'; ctx.fillRect(238, 196, 30, 96);
  ctx.save(); ctx.strokeStyle = 'rgba(232,221,200,0.5)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(253, 192 - i * 4);
    ctx.bezierCurveTo(238, 168 - i * 16, 272, 150 - i * 18, 252 + Math.sin(t + i) * 8, 122 - i * 20); ctx.stroke();
  }
  ctx.restore();
  // glowing window with mullions and a plant
  glow(ctx, 104, 372, 86, 'rgba(255,190,100,0.9)', 0.55);
  ctx.fillStyle = '#ffca7a'; ctx.fillRect(66, 332, 76, 80);
  ctx.fillStyle = '#e89a4e'; ctx.fillRect(66, 382, 76, 30);
  ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 6; ctx.strokeRect(66, 332, 76, 80);
  ctx.beginPath(); ctx.moveTo(104, 332); ctx.lineTo(104, 412); ctx.moveTo(66, 372); ctx.lineTo(142, 372); ctx.stroke();
  ellipse(ctx, 88, 402, 13, 9, '#3f6a4a'); ellipse(ctx, 122, 404, 11, 8, '#4d7d55');
  // door
  ctx.fillStyle = doorOpen ? '#1a1410' : '#6a4630'; ctx.fillRect(196, 340, 72, 130);
  if (!doorOpen) {
    for (let x = 208; x < 268; x += 16) { ctx.fillStyle = 'rgba(30,18,10,0.4)'; ctx.fillRect(x, 340, 3, 130); }
    ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 5; ctx.strokeRect(196, 340, 72, 130);
    ellipse(ctx, 256, 408, 6, 6, '#d9a441');
    ctx.fillStyle = '#8a6a2a'; ctx.fillRect(246, 414, 14, 16);
  } else {
    poly(ctx, [[268, 340], [300, 356], [300, 470], [268, 470]], '#7a5236');
    glow(ctx, 232, 405, 70, 'rgba(255,190,100,0.8)', 0.4);
  }
  // sign
  ctx.strokeStyle = '#2c1e16'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(168, 282); ctx.lineTo(168, 306); ctx.stroke();
  ctx.fillStyle = '#e8ddc8'; ctx.fillRect(118, 306, 100, 26);
  ctx.strokeRect(118, 306, 100, 26);
  ctx.fillStyle = '#33424f'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('BOATHOUSE', 168, 324);
}
function dockForeground(ctx, t) {
  // shore + boardwalk planks in perspective
  poly(ctx, [[0, 470], [1280, 452], [1280, 560], [0, 560]], '#4c3d30');
  brushStrokes(ctx, 71, 0, 452, 1280, 108, ['#6a5540', '#382c22', '#8a7258'], 80, 64);
  for (let i = 0; i < 15; i++) {
    const x = i * 92 - 40;
    ctx.strokeStyle = 'rgba(24,16,10,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x + 130, 458); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(24,16,10,0.4)';
  for (const y of [486, 512, 538]) { ctx.beginPath(); ctx.moveTo(0, y + 8); ctx.lineTo(1280, y - 10); ctx.stroke(); }
  // mooring posts + rope swags
  for (const x of [356, 612, 868]) {
    ctx.fillStyle = '#3a2c20'; ctx.fillRect(x, 430, 16, 84);
    ellipse(ctx, x + 8, 430, 11, 6, '#5d4a3a');
  }
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  for (const [a, b] of [[364, 620], [620, 876]]) {
    ctx.beginPath(); ctx.moveTo(a, 442); ctx.quadraticCurveTo((a + b) / 2, 486, b, 442); ctx.stroke();
  }
  // barrels, crates, rope coil, lobster pots
  for (const [x, y] of [[322, 478], [356, 486]]) {
    ctx.fillStyle = '#7a5a3c'; ctx.beginPath(); ctx.ellipse(x, y, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#42332a'; ctx.lineWidth = 3;
    for (const dy of [-16, 0, 16]) { ctx.beginPath(); ctx.ellipse(x, y + dy, 24, 7, 0, 0, Math.PI); ctx.stroke(); }
  }
  ctx.fillStyle = '#8a6a48'; ctx.fillRect(884, 478, 54, 44); ctx.fillRect(896, 444, 44, 38);
  ctx.strokeStyle = '#5d4a3a'; ctx.lineWidth = 3; ctx.strokeRect(884, 478, 54, 44); ctx.strokeRect(896, 444, 44, 38);
  ctx.beginPath(); ctx.moveTo(884, 478); ctx.lineTo(938, 522); ctx.moveTo(938, 478); ctx.lineTo(884, 522); ctx.stroke();
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(700, 528, 34 - i * 8, 11 - i * 2.5, 0, 0, Math.PI * 2); ctx.stroke(); }
  // grass tufts + foreground rocks
  const r = rng(99); ctx.strokeStyle = '#4d6a4a'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 60; i++) {
    const x = r() * 1280, y = 500 + r() * 56;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - 12, x + (r() - 0.5) * 14, y - 18 - r() * 10); ctx.stroke();
  }
  rock(ctx, -30, 560, 210, 54, 101, '#22303e');
  rock(ctx, 1120, 562, 220, 62, 103, '#22303e');
}
export function paintBoat(ctx, t) {
  const bob = Math.sin(t * 1.3) * 4, tilt = Math.sin(t * 1.3 + 1) * 0.02;
  ctx.save(); ctx.translate(512, 452 + bob); ctx.rotate(tilt);
  poly(ctx, [[-118, 0], [118, 0], [82, 44], [-78, 44]], '#7a4636');
  poly(ctx, [[-118, 0], [118, 0], [108, 14], [-106, 14]], '#e8ddc8');
  ctx.fillStyle = '#33424f'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('S.S. BISCUIT', 0, 34);
  ctx.strokeStyle = '#4a3226'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(6, -168); ctx.stroke();
  poly(ctx, [[12, -164], [12, -22], [96, -22]], '#e8ddc8');
  poly(ctx, [[12, -164], [12, -22], [96, -22]], 'rgba(184,74,60,0.0)');
  ctx.fillStyle = '#b84a3c'; ctx.fillRect(12, -96, 44, 12);
  poly(ctx, [[0, -150], [0, -30], [-62, -30]], '#d9c9a8');
  ctx.strokeStyle = 'rgba(60,44,30,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(6, -168); ctx.lineTo(112, -2); ctx.moveTo(6, -168); ctx.lineTo(-112, -2); ctx.stroke();
  // stern lantern
  glow(ctx, -104, -26, 46, 'rgba(255,200,110,0.95)', 0.7);
  ctx.fillStyle = '#26313d'; ctx.fillRect(-112, -40, 16, 22);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(-108, -36, 8, 14);
  ctx.restore();
  ellipse(ctx, 512, 506, 130, 10, 'rgba(10,24,36,0.45)');
}
export function paintDock(ctx, t, state) {
  paintSky(ctx, t, state.storm);
  paintSea(ctx, t, 348, 560, state.lit);
  paintLighthouse(ctx, t, state.lit);
  boathouseExterior(ctx, t, state.boathouseOpen);
  paintBoat(ctx, t);
  dockForeground(ctx, t);
  gulls(ctx, t);
  if (!state.tookOar) {
    // oar leaning on a post
    ctx.save(); ctx.translate(640, 512); ctx.rotate(0.42);
    ctx.fillStyle = '#a87c50'; ctx.fillRect(-4, -104, 8, 104);
    ellipse(ctx, 0, -118, 11, 24, '#b8895a'); ctx.restore();
  }
  // doormat by the boathouse (the key hides under it, once Tam hints)
  poly(ctx, [[192, 474], [274, 474], [286, 492], [182, 492]], '#7a3a34');
  ctx.strokeStyle = '#e8ddc8'; ctx.lineWidth = 2; ctx.strokeRect(204, 478, 58, 9);
}
export function paintBoathouse(ctx, t, state) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 560, [[0, '#3a2c20'], [0.7, '#5d4a3a'], [1, '#42332a']]);
  ctx.fillRect(0, 0, 1280, 560);
  for (let x = 0; x < 1280; x += 64) { ctx.fillStyle = 'rgba(20,12,8,0.35)'; ctx.fillRect(x, 0, 4, 560); }
  brushStrokes(ctx, 201, 0, 0, 1280, 560, ['#77604a', '#2c2018', '#8a7258'], 90, 70);
  // roof beams
  poly(ctx, [[0, 0], [1280, 0], [1280, 54], [640, 8], [0, 54]], '#2c2018');
  for (const x of [180, 460, 760, 1040]) {
    ctx.strokeStyle = '#241a12'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + 60, 150); ctx.stroke();
  }
  // round window onto the storm sea
  glow(ctx, 1062, 190, 170, 'rgba(240,160,100,0.8)', 0.4);
  ctx.save(); ctx.beginPath(); ctx.arc(1062, 190, 108, 0, Math.PI * 2); ctx.clip();
  paintSky(ctx, t, state.storm); paintSea(ctx, t, 250, 330, state.lit);
  ctx.restore();
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(1062, 190, 108, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(954, 190); ctx.lineTo(1170, 190); ctx.moveTo(1062, 82); ctx.lineTo(1062, 298); ctx.stroke();
  // shelves with jars, tins, a ship in a bottle
  for (const sy of [168, 262]) {
    ctx.fillStyle = '#4a3828'; ctx.fillRect(70, sy, 430, 14);
    ctx.fillStyle = '#2c2018'; ctx.fillRect(70, sy + 14, 430, 6);
  }
  const r = rng(207);
  const jarCols = ['#7fa3ad', '#b84a3c', '#d9a441', '#4d7d55', '#e8ddc8', '#8a5a7a'];
  for (let i = 0; i < 9; i++) {
    const x = 92 + i * 46, h = 34 + r() * 26;
    ctx.fillStyle = jarCols[i % jarCols.length];
    ctx.beginPath(); ctx.roundRect(x, 168 - h, 30, h, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 5, 168 - h + 6, 6, h - 14);
    ctx.fillStyle = '#2c2018'; ctx.fillRect(x + 4, 168 - h - 7, 22, 8);
  }
  // ship in a bottle
  ctx.fillStyle = 'rgba(127,163,173,0.75)';
  ctx.beginPath(); ctx.roundRect(96, 214, 150, 44, 20); ctx.fill();
  poly(ctx, [[126, 248], [216, 248], [200, 258], [140, 258]], '#7a4636');
  poly(ctx, [[168, 246], [168, 222], [196, 246]], '#e8ddc8');
  ctx.strokeStyle = '#2c2018'; ctx.lineWidth = 3; ctx.strokeRect(96, 214, 150, 44);
  for (let i = 0; i < 5; i++) {
    const x = 286 + i * 42;
    ctx.fillStyle = jarCols[(i + 2) % jarCols.length];
    ctx.beginPath(); ctx.roundRect(x, 224, 30, 38, 5); ctx.fill();
    ctx.fillStyle = '#e8ddc8'; ctx.fillRect(x + 4, 236, 22, 12);
  }
  // oil flask on the lower shelf (until taken) — the puzzle prize, warmly lit
  if (!state.tookOil) {
    glow(ctx, 452, 232, 62, 'rgba(255,190,100,0.95)', 0.65);
    ctx.fillStyle = '#8a5a1e'; ctx.beginPath(); ctx.roundRect(434, 206, 36, 56, 9); ctx.fill();
    ctx.fillStyle = '#d9a441'; ctx.fillRect(446, 192, 12, 16);
    ctx.fillStyle = '#e8ddc8'; ctx.fillRect(439, 226, 26, 20);
    ctx.fillStyle = '#7a3a34'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', 452, 240);
  }
  // workbench with knife, lantern, charts
  ctx.fillStyle = '#6a4e34'; ctx.fillRect(96, 408, 470, 26);
  ctx.fillStyle = '#4a3828'; ctx.fillRect(116, 434, 26, 96); ctx.fillRect(516, 434, 26, 96);
  brushStrokes(ctx, 211, 96, 400, 470, 40, ['#8a6a48', '#42332a'], 26, 46);
  poly(ctx, [[150, 408], [300, 386], [392, 408], [240, 424]], '#e8ddc8');
  ctx.strokeStyle = '#7fa3ad'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(180, 406); ctx.quadraticCurveTo(260, 392, 360, 404); ctx.stroke();
  ellipse(ctx, 268, 402, 5, 5, '#b84a3c');
  glow(ctx, 478, 372, 74, 'rgba(255,200,110,0.95)', 0.65);
  ctx.fillStyle = '#26313d'; ctx.fillRect(462, 344, 32, 58);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(468, 354, 20, 34);
  ctx.strokeStyle = '#26313d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(478, 344, 13, Math.PI, 0); ctx.stroke();
  if (!state.tookKnife) {
    ctx.save(); ctx.translate(356, 402); ctx.rotate(-0.18);
    poly(ctx, [[0, 0], [58, -5], [74, 2], [0, 7]], '#cfd8dc');
    ctx.fillStyle = '#7a4636'; ctx.fillRect(-34, -2, 34, 10); ctx.restore();
  }
  // big crate (crank inside) + smaller crates and barrels
  ctx.fillStyle = '#8a6a48'; ctx.fillRect(700, 392, 168, 138);
  ctx.strokeStyle = '#5d4a3a'; ctx.lineWidth = 5; ctx.strokeRect(700, 392, 168, 138);
  ctx.beginPath(); ctx.moveTo(700, 392); ctx.lineTo(868, 530); ctx.moveTo(868, 392); ctx.lineTo(700, 530); ctx.stroke();
  ctx.fillStyle = '#5d4a3a'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(state.crateOpen ? 'OPEN' : 'LAMP PARTS', 784, 452);
  if (state.crateOpen && !state.tookCrank) {
    glow(ctx, 784, 404, 56, 'rgba(255,220,140,0.9)', 0.55);
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(748, 420); ctx.lineTo(748, 392); ctx.lineTo(796, 392); ctx.lineTo(796, 416); ctx.stroke();
    ellipse(ctx, 796, 424, 10, 13, '#7a4636');
  }
  if (state.crateOpen) poly(ctx, [[700, 392], [664, 344], [820, 332], [868, 392]], '#a87c50');
  ctx.fillStyle = '#7a5a3c'; ctx.fillRect(892, 452, 92, 78); ctx.strokeRect(892, 452, 92, 78);
  // hanging fishing net + floats
  ctx.strokeStyle = 'rgba(201,177,138,0.65)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(560 + i * 26, 96);
    ctx.quadraticCurveTo(560 + i * 26 + 18, 210, 560 + i * 26, 300); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(548, 120 + i * 30);
    ctx.quadraticCurveTo(640, 140 + i * 30, 732, 120 + i * 30); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) ellipse(ctx, 566 + i * 32, 102, 8, 8, i % 2 ? '#b84a3c' : '#e8ddc8');
  // stove with kettle, rug, floor
  ctx.fillStyle = '#2c2c30'; ctx.fillRect(1024, 408, 104, 122);
  ctx.fillRect(1062, 300, 26, 112);
  glow(ctx, 1076, 462, 52, 'rgba(255,150,70,0.95)', 0.7);
  ctx.fillStyle = '#ff9a4e'; ctx.fillRect(1052, 438, 48, 44);
  ellipse(ctx, 1076, 396, 30, 20, '#4a4a52');
  poly(ctx, [[300, 530], [760, 530], [830, 560], [240, 560]], '#7a3a34');
  poly(ctx, [[330, 536], [730, 536], [776, 556], [292, 556]], '#a85a4a');
  ctx.fillStyle = 'rgba(16,10,6,0.35)'; ctx.fillRect(0, 530, 1280, 30);
  // door back to the dock
  ctx.fillStyle = '#1a2a38'; ctx.fillRect(28, 356, 64, 174);
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 6; ctx.strokeRect(28, 356, 64, 174);
  ctx.fillStyle = '#e8ddc8'; ctx.font = 'bold 13px Georgia, serif'; ctx.fillText('DOCK', 60, 348);
}
export function paintLampRoom(ctx, t, state) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 560, [[0, '#26313d'], [0.65, '#3d4c5a'], [1, '#2c3844']]);
  ctx.fillRect(0, 0, 1280, 560);
  const r = rng(301);
  ctx.strokeStyle = 'rgba(16,24,34,0.5)'; ctx.lineWidth = 3;
  for (let y = 40; y < 560; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  for (let i = 0; i < 60; i++) {
    const x = r() * 1280, y = ((r() * 12) | 0) * 46 + 40;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 46); ctx.stroke();
  }
  brushStrokes(ctx, 303, 0, 0, 1280, 560, ['#54687a', '#1c2836', '#7a6a58'], 70, 64);
  // three great arched windows onto the sea
  for (const cx of [238, 640, 1042]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 150, 470); ctx.lineTo(cx - 150, 190);
    ctx.quadraticCurveTo(cx, 40, cx + 150, 190); ctx.lineTo(cx + 150, 470); ctx.closePath(); ctx.clip();
    ctx.translate(cx - 640, -60);
    paintSky(ctx, t, state.storm); paintSea(ctx, t, 348, 560, state.lit);
    ctx.restore();
    ctx.strokeStyle = '#141e2a'; ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(cx - 150, 470); ctx.lineTo(cx - 150, 190);
    ctx.quadraticCurveTo(cx, 40, cx + 150, 190); ctx.lineTo(cx + 150, 470); ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(cx, 96); ctx.lineTo(cx, 470);
    ctx.moveTo(cx - 150, 300); ctx.lineTo(cx + 150, 300); ctx.stroke();
  }
  if (state.lit) {
    const sweep = Math.sin(t * 0.55) * 0.32;
    ctx.save(); ctx.translate(640, 268); ctx.rotate(Math.PI + sweep);
    const bg = ctx.createLinearGradient(0, 0, 900, 0);
    bg.addColorStop(0, 'rgba(255,238,180,0.55)'); bg.addColorStop(1, 'rgba(255,238,180,0)');
    poly(ctx, [[0, -26], [900, -190], [900, 190], [0, 26]], bg);
    ctx.restore();
  }
  // the great Fresnel lens on its brass pedestal
  ellipse(ctx, 640, 512, 190, 26, 'rgba(10,18,28,0.55)');
  poly(ctx, [[566, 512], [714, 512], [688, 420], [592, 420]], '#4a3a26');
  ctx.fillStyle = '#8a6a2a'; ctx.fillRect(578, 402, 124, 22);
  // reservoir tank + gauge (left of pedestal)
  ctx.fillStyle = '#6a7a72'; ctx.beginPath(); ctx.roundRect(452, 416, 92, 96, 14); ctx.fill();
  ctx.fillStyle = state.oiled ? '#d9a441' : '#31485a';
  ctx.beginPath(); ctx.roundRect(460, 452, 76, 52, 10); ctx.fill();
  ctx.strokeStyle = '#2c3844'; ctx.lineWidth = 4; ctx.strokeRect(452, 416, 92, 96);
  ellipse(ctx, 498, 440, 17, 17, '#e8ddc8');
  ctx.strokeStyle = '#b84a3c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(498, 440);
  ctx.lineTo(498 + (state.oiled ? 11 : -11), 440 - 9); ctx.stroke();
  ctx.fillStyle = '#e8ddc8'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('OIL', 498, 532);
  // crank socket (right of pedestal)
  ellipse(ctx, 776, 462, 30, 30, '#8a6a2a');
  ellipse(ctx, 776, 462, 15, 15, '#2c2018');
  if (state.cranked) {
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    const a = state.lit ? t * 0.55 : 0.7;
    ctx.beginPath(); ctx.moveTo(776, 462);
    ctx.lineTo(776 + Math.cos(a) * 52, 462 + Math.sin(a) * 52);
    ctx.lineTo(776 + Math.cos(a) * 52 + 26, 462 + Math.sin(a) * 52); ctx.stroke();
    ellipse(ctx, 802 + Math.cos(a) * 52, 462 + Math.sin(a) * 52, 11, 14, '#7a4636');
  }
  ctx.fillStyle = '#e8ddc8'; ctx.fillText('CRANK', 776, 532);
  // lens rings
  for (let i = 0; i < 6; i++) {
    const y = 196 + i * 34, w = 118 - Math.abs(i - 2.5) * 13;
    ctx.fillStyle = state.lit ? `rgba(255,${214 - i * 8},130,0.92)` : 'rgba(127,163,173,0.75)';
    ctx.beginPath(); ctx.ellipse(640, y, w, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,44,20,0.65)'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(524, 402); ctx.lineTo(524, 180); ctx.moveTo(756, 402); ctx.lineTo(756, 180); ctx.stroke();
  poly(ctx, [[506, 182], [640, 118], [774, 182]], '#33424f');
  ellipse(ctx, 640, 112, 10, 10, '#d9a441');
  // flame at the heart
  if (state.lit) {
    glow(ctx, 640, 268, 230, 'rgba(255,220,140,0.95)', 0.9);
    const fl = Math.sin(t * 9) * 4;
    poly(ctx, [[622, 300], [640 + fl, 226], [658, 300]], '#ffb84e');
    poly(ctx, [[630, 300], [640 + fl * 0.6, 248], [650, 300]], '#fff3c4');
  } else {
    ellipse(ctx, 640, 282, 16, 22, 'rgba(49,72,90,0.9)');
    ctx.fillStyle = '#e8ddc8'; ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(state.trimmed ? 'wick trimmed, ready' : 'the wick is ragged', 640, 352);
  }
  // pinned charts, stool, stairs down
  poly(ctx, [[96, 150], [216, 138], [224, 258], [104, 268]], '#e8ddc8');
  ctx.strokeStyle = '#7fa3ad'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(116, 226); ctx.quadraticCurveTo(160, 180, 206, 196); ctx.stroke();
  ellipse(ctx, 196, 192, 6, 6, '#b84a3c');
  ctx.fillStyle = '#33424f'; ctx.font = 'bold 13px Georgia, serif'; ctx.fillText('REEF CHART', 160, 166);
  ctx.fillStyle = '#1a2a38'; ctx.fillRect(1112, 372, 96, 158);
  ctx.strokeStyle = '#141e2a'; ctx.lineWidth = 6; ctx.strokeRect(1112, 372, 96, 158);
  ctx.fillStyle = '#e8ddc8'; ctx.fillText('STAIRS', 1160, 362);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#4a5a6a'; ctx.fillRect(1122 + i * 6, 492 - i * 26, 76 - i * 6, 10); }
  ctx.fillStyle = '#6a4e34'; ctx.fillRect(300, 470, 74, 16);
  ctx.fillRect(312, 486, 12, 42); ctx.fillRect(350, 486, 12, 42);
}
export function vignette(ctx, strength = 0.34) {
  const g = ctx.createRadialGradient(640, 300, 380, 640, 330, 820);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(4,10,18,${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 560);
}
export function rainStreaks(ctx, t, amount) {
  if (amount <= 0) return;
  const r = rng(909);
  ctx.save(); ctx.strokeStyle = 'rgba(200,220,235,0.5)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  const n = Math.floor(90 * amount);
  for (let i = 0; i < n; i++) {
    const x = (r() * 1400 + t * 260 * (0.6 + r() * 0.6)) % 1400 - 60;
    const y = (r() * 620 + t * 520) % 620 - 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22); ctx.stroke();
  }
  ctx.restore();
}
