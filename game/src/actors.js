// Characters who read by silhouette: Mira the keeper's apprentice in her
// yellow oilskin, Old Tam the ferryman, and Biscuit the harbour cat.
import { ellipse, poly, glow } from './paint.js';

export function drawMira(ctx, x, y, scale, facing, walkPhase, t, holdingLantern = true) {
  const bob = walkPhase > 0 ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(t * 1.6) * 1.6;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale * facing, scale);
  ellipse(ctx, 0, 4, 34, 8, 'rgba(8,16,26,0.45)');
  ctx.translate(0, -bob);
  const swing = walkPhase > 0 ? Math.sin(walkPhase) * 17 : 0;
  // boots and legs under the coat
  ctx.strokeStyle = '#26313d'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -52); ctx.lineTo(-8 + swing, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -52); ctx.lineTo(9 - swing, -8); ctx.stroke();
  ctx.fillStyle = '#1c2836';
  ctx.beginPath(); ctx.roundRect(-18 + swing, -13, 24, 11, 4); ctx.fill();
  ctx.beginPath(); ctx.roundRect(0 - swing, -13, 24, 11, 4); ctx.fill();
  // yellow oilskin coat, flared, with a painted highlight side
  poly(ctx, [[-21, -138], [21, -138], [31, -46], [-31, -46]], '#e0a52e');
  poly(ctx, [[2, -138], [21, -138], [31, -46], [6, -46]], '#c98d22');
  poly(ctx, [[-21, -138], [-9, -138], [-14, -46], [-31, -46]], '#f2bc4e');
  ctx.strokeStyle = '#8a5f14'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -134); ctx.lineTo(0, -50); ctx.stroke();
  for (const by of [-118, -96, -74]) ellipse(ctx, 7, by, 3.4, 3.4, '#5d4210');
  ctx.fillStyle = '#b84a3c'; ctx.fillRect(-24, -82, 48, 9); // sash belt
  // scarf tails fluttering
  const fl = Math.sin(t * 4.2) * 6;
  poly(ctx, [[-14, -140], [-40 - fl, -118 + fl * 0.4], [-16, -106]], '#b84a3c');
  // arms: one swinging, one carrying the lantern forward
  ctx.strokeStyle = '#d99a28'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-17, -130); ctx.lineTo(-30 - swing * 0.5, -84); ctx.stroke();
  ellipse(ctx, -31 - swing * 0.5, -80, 7, 7, '#e8b48c');
  ctx.beginPath(); ctx.moveTo(17, -130); ctx.lineTo(38, -96); ctx.stroke();
  ellipse(ctx, 39, -93, 7, 7, '#e8b48c');
  if (holdingLantern) {
    glow(ctx, 46, -66, 58, 'rgba(255,205,110,0.95)', 0.75);
    ctx.strokeStyle = '#26313d'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(39, -93); ctx.lineTo(46, -84); ctx.stroke();
    ctx.fillStyle = '#26313d'; ctx.fillRect(35, -84, 22, 30);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(39, -79, 14, 19);
    const fl2 = Math.sin(t * 11) * 1.6;
    poly(ctx, [[42, -62], [46 + fl2, -74], [50, -62]], '#fff3c4');
  }
  // head: warm skin, dark bob hair, determined brow
  ellipse(ctx, 2, -156, 19, 21, '#eebd96');
  ctx.fillStyle = '#3a2620';
  ctx.beginPath(); ctx.arc(0, -162, 21, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  poly(ctx, [[-20, -166], [-22, -132], [-9, -138], [-10, -162]], '#3a2620');
  poly(ctx, [[16, -168], [24, -140], [13, -136], [10, -164]], '#3a2620');
  ellipse(ctx, 11, -154, 2.6, 3.4, '#26313d');
  ctx.strokeStyle = '#3a2620'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(6, -162); ctx.lineTo(15, -160); ctx.stroke();
  ctx.strokeStyle = '#a85a4a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(12, -144, 5, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ellipse(ctx, 17, -147, 4.6, 3.4, 'rgba(232,140,110,0.65)');
  // sou'wester hat
  poly(ctx, [[-24, -172], [26, -172], [16, -190], [-14, -190]], '#e0a52e');
  poly(ctx, [[-14, -190], [16, -190], [12, -198], [-10, -198]], '#c98d22');
  ctx.restore();
}
export function drawTam(ctx, x, y, scale, t, mood = 'worried') {
  const rock = Math.sin(t * 1.1) * 2.2;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, 0, 4, 38, 8, 'rgba(8,16,26,0.45)');
  // stool
  ctx.fillStyle = '#5d4a3a'; ctx.fillRect(-24, -44, 48, 9);
  ctx.fillRect(-20, -35, 8, 35); ctx.fillRect(12, -35, 8, 35);
  ctx.translate(0, rock * 0.4); ctx.rotate(rock * 0.006);
  // seated legs, big boots
  ctx.strokeStyle = '#33424f'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -48); ctx.lineTo(-22, -14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -48); ctx.lineTo(24, -14); ctx.stroke();
  ctx.fillStyle = '#1c2836';
  ctx.beginPath(); ctx.roundRect(-38, -16, 28, 12, 4); ctx.fill();
  ctx.beginPath(); ctx.roundRect(12, -16, 28, 12, 4); ctx.fill();
  // teal fisherman's sweater, barrel chest
  poly(ctx, [[-27, -128], [27, -128], [33, -44], [-33, -44]], '#2e6a6e');
  poly(ctx, [[4, -128], [27, -128], [33, -44], [8, -44]], '#24565a');
  ctx.strokeStyle = 'rgba(232,221,200,0.5)'; ctx.lineWidth = 3;
  for (const yy of [-112, -92, -72]) { ctx.beginPath(); ctx.moveTo(-28, yy); ctx.lineTo(28, yy); ctx.stroke(); }
  // arms resting on knees, hands clasped round a mug
  ctx.strokeStyle = '#2e6a6e'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-24, -120); ctx.lineTo(-30, -66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -120); ctx.lineTo(30, -66); ctx.stroke();
  ellipse(ctx, -29, -62, 8, 8, '#d9a075'); ellipse(ctx, 29, -62, 8, 8, '#d9a075');
  ctx.fillStyle = '#b84a3c'; ctx.fillRect(-11, -76, 22, 20);
  ctx.strokeStyle = '#8a3a30'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(14, -66, 7, -1.2, 1.2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.6;
  const st = Math.sin(t * 2.4) * 3;
  ctx.beginPath(); ctx.moveTo(-4, -80); ctx.quadraticCurveTo(-8 + st, -94, -3 + st, -106); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -80); ctx.quadraticCurveTo(2 - st, -94, 7 - st, -106); ctx.stroke();
  // head, white beard, flat cap
  ellipse(ctx, 0, -148, 20, 22, '#e0aa80');
  poly(ctx, [[-19, -140], [19, -140], [12, -104], [0, -96], [-12, -104]], '#e8e2d4');
  poly(ctx, [[-19, -140], [-4, -140], [-6, -100], [-12, -104]], '#cfc6b2');
  ellipse(ctx, -8, -150, 2.7, 3.4, '#26313d'); ellipse(ctx, 9, -150, 2.7, 3.4, '#26313d');
  ctx.strokeStyle = '#e8e2d4'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  if (mood === 'glad') {
    ctx.beginPath(); ctx.moveTo(-14, -159); ctx.lineTo(-3, -161); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -161); ctx.lineTo(15, -159); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-14, -161); ctx.lineTo(-3, -157); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -157); ctx.lineTo(15, -161); ctx.stroke();
  }
  ellipse(ctx, 1, -141, 5, 6, '#d99a72');
  poly(ctx, [[-23, -166], [23, -166], [17, -182], [-17, -182]], '#5d4a3a');
  poly(ctx, [[8, -168], [34, -164], [34, -158], [8, -160]], '#4a3828');
  ctx.restore();
}
export function drawCat(ctx, x, y, scale, t, purr = 0) {
  const tail = Math.sin(t * 2.2) * 0.35 + purr * Math.sin(t * 9) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, 0, 3, 30, 6, 'rgba(8,16,26,0.4)');
  ctx.strokeStyle = '#c97a3c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(20, -12);
  ctx.quadraticCurveTo(44, -16, 42 + Math.sin(tail) * 14, -44 - Math.cos(tail) * 6); ctx.stroke();
  ellipse(ctx, 0, -16, 27, 17, '#d98a45');
  ellipse(ctx, -4, -12, 18, 11, '#e8a55c');
  ctx.strokeStyle = '#a85f28'; ctx.lineWidth = 3.4;
  for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(dx, -30); ctx.lineTo(dx + 3, -14); ctx.stroke(); }
  ellipse(ctx, -24, -30, 14, 13, '#d98a45');
  poly(ctx, [[-36, -38], [-34, -52], [-26, -42]], '#c97a3c');
  poly(ctx, [[-20, -42], [-13, -54], [-10, -40]], '#c97a3c');
  poly(ctx, [[-33, -41], [-32, -48], [-28, -42]], '#e8b48c');
  if (purr > 0) {
    ctx.strokeStyle = '#3a2620'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-29, -31, 4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(-18, -31, 4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  } else {
    ellipse(ctx, -29, -32, 2.4, 3.4, '#26313d'); ellipse(ctx, -18, -32, 2.4, 3.4, '#26313d');
  }
  poly(ctx, [[-26, -26], [-21, -26], [-23.5, -22]], '#b85a6a');
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6;
  for (const dy of [-2, 2]) {
    ctx.beginPath(); ctx.moveTo(-34, -25 + dy); ctx.lineTo(-48, -27 + dy * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-13, -25 + dy); ctx.lineTo(1, -27 + dy * 2); ctx.stroke();
  }
  ctx.fillStyle = '#c97a3c';
  ctx.beginPath(); ctx.roundRect(-24, -10, 11, 9, 4); ctx.fill();
  ctx.beginPath(); ctx.roundRect(8, -10, 11, 9, 4); ctx.fill();
  if (purr > 0) {
    ctx.fillStyle = 'rgba(255,240,210,0.9)'; ctx.font = 'italic bold 15px Georgia, serif';
    ctx.textAlign = 'center'; ctx.fillText('purr…', -6, -62 - Math.sin(t * 3) * 3);
  }
  ctx.restore();
}
export function drawShip(ctx, x, y, scale, t, safe) {
  const bob = Math.sin(t * 0.9 + 2) * 3;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(scale, scale);
  poly(ctx, [[-70, 0], [74, 0], [52, 24], [-48, 24]], '#26313d');
  ctx.fillStyle = '#e8ddc8'; ctx.fillRect(-70, -6, 144, 7);
  for (let i = 0; i < 5; i++) ellipse(ctx, -44 + i * 22, 11, 4.4, 4.4, safe ? '#ffd98a' : '#54707e');
  ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(-16, -96); ctx.moveTo(30, -4); ctx.lineTo(30, -82); ctx.stroke();
  poly(ctx, [[-12, -94], [-12, -16], [26, -16]], '#e8ddc8');
  poly(ctx, [[34, -80], [34, -16], [64, -16]], '#d9c9a8');
  poly(ctx, [[-20, -88], [-20, -18], [-52, -18]], '#cbb894');
  ctx.fillStyle = '#b84a3c'; poly(ctx, [[-16, -96], [8, -90], [-16, -84]], '#b84a3c');
  if (safe) glow(ctx, 0, -30, 90, 'rgba(255,220,140,0.8)', 0.5);
  ctx.restore();
}
