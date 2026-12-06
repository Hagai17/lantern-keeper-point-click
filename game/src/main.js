// The Lantern Keeper's Last Tide — a complete point and click adventure.
// Click a hotspot and Mira walks to it and uses it; right-click (or L) looks.
// Tab cycles hotspots, Enter uses one, arrows/WASD walk, H hints, M mutes.
// Pick an inventory object, then click a hotspot to use it there.
import { paintDock, paintBoathouse, paintLampRoom, vignette, rainStreaks, ellipse, poly, glow, grad } from './paint.js';
import { drawMira, drawTam, drawCat, drawShip } from './actors.js';
import { ITEMS, HOTSPOTS, TAM_CHOICES, tamLines, objectiveFor, hintFor, LOOK_LINES } from './story.js';
import { HarbourAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280, H = 720, SCENE_H = 560;
const audio = new HarbourAudio();
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

function freshState() {
  return {
    scene: 'dock', started: false, lit: false, storm: 0.35,
    talkedTam: false, hasKey: false, boathouseOpen: false,
    tookOar: false, tookOil: false, tookKnife: false, crateOpen: false, tookCrank: false,
    oiled: false, cranked: false, trimmed: false, pets: 0,
    inventory: ['matches', 'chart'], selected: null,
    mira: { x: 560, y: 522, facing: 1, walkPhase: 0, target: null, pending: null },
    dialogue: [], choices: null, hover: null, focusIdx: -1,
    clicks: 0, startedAt: 0, finishedAt: 0, ending: false, message: '',
  };
}
let S = freshState();
let mouse = { x: 640, y: 300, down: false };
let keys = {};
let lastStepSound = 0;

function say(lines, choices = null) {
  S.dialogue = lines.map(([who, text]) => ({ who, text }));
  S.choices = choices;
  if (S.dialogue.length) statusEl.textContent = `${S.dialogue[0].who}: ${S.dialogue[0].text}`;
}
function narrate(text) { say([['', text]]); }
function give(item) {
  if (!S.inventory.includes(item)) S.inventory.push(item);
  audio.pickup();
}
function remove(item) {
  S.inventory = S.inventory.filter((i) => i !== item);
  if (S.selected === item) S.selected = null;
}
function save() {
  try {
    const { mira, dialogue, choices, hover, ...rest } = S;
    localStorage.setItem('lantern-keeper-save', JSON.stringify({ ...rest, mira: { x: mira.x, y: mira.y, facing: mira.facing } }));
  } catch { /* private mode: play on without saving */ }
}
function loadSave() {
  try {
    const raw = localStorage.getItem('lantern-keeper-save');
    if (!raw) return false;
    const data = JSON.parse(raw);
    S = { ...freshState(), ...data, dialogue: [], choices: null, hover: null, selected: null };
    S.mira = { ...freshState().mira, ...data.mira };
    return S.started;
  } catch { return false; }
}
const hasSave = !SHOT && (() => { try { return !!localStorage.getItem('lantern-keeper-save'); } catch { return false; } })();

function hotspots() {
  return HOTSPOTS[S.scene].filter((h) => !(h.hideIf && S[h.hideIf]));
}
function hotspotAt(x, y) {
  // smallest containing hotspot wins, so the wick beats the lens around it
  let best = null, bestArea = Infinity;
  for (const h of hotspots()) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h && h.w * h.h < bestArea) {
      best = h; bestArea = h.w * h.h;
    }
  }
  return best;
}
function walkTo(x, y, pending = null) {
  S.mira.target = { x: Math.max(56, Math.min(1224, x)), y: Math.max(452, Math.min(548, y)) };
  S.mira.pending = pending;
  if (Math.abs(S.mira.target.x - S.mira.x) > 4) S.mira.facing = S.mira.target.x > S.mira.x ? 1 : -1;
}
function useHotspot(h, lookOnly = false) {
  S.clicks++;
  walkTo(h.stand[0], h.stand[1], { id: h.id, lookOnly, item: S.selected });
  S.selected = null;
}
function arrive(action) {
  const { id, lookOnly, item } = action;
  if (lookOnly) { narrate(LOOK_LINES[id] || 'Nothing to see.'); return; }
  if (item) { useItemOn(item, id); return; }
  const A = ACTIONS[id];
  if (A) A();
}
function needLampParts() {
  const missing = [!S.oiled && 'oil in the reservoir', !S.cranked && 'the crank fitted', !S.trimmed && 'a trimmed wick'].filter(Boolean);
  return missing;
}
function lightLamp() {
  const missing = needLampParts();
  if (missing.length) {
    say([['Mira', `Not yet. The lamp still wants ${missing.join(', ')}. In Grandmother's order.`]]);
    return;
  }
  S.lit = true; S.storm = 0.12; S.ending = true; S.finishedAt = performance.now();
  remove('matches');
  audio.match(); setTimeout(() => audio.fanfare(), 420);
  say([
    ['Mira', 'Oil, crank, trimmed wick… and fire. There. THERE.'],
    ['Tam', 'Look at her turn! Steady as a heartbeat. The mail boat\'s seen it — she\'s altering for the channel!'],
    ['Mira', 'One hundred and twelve steps, and every one worth it.'],
  ]);
  save();
}
const ACTIONS = {
  tam() {
    const lines = tamLines(S);
    if (lines) say(lines);
    else say([['Tam', 'Evening, keeper. Mind the cat; she\'s been washing her ears, which means weather.']], TAM_CHOICES);
  },
  cat() {
    S.pets++; audio.purr();
    const lines = [
      ['Mira', 'Evening, Captain.'],
      ['Mira', 'Yes, I know. Storm coming. I\'m on it.'],
      ['Mira', 'Three pets. That\'s the harbour tax paid in full.'],
      ['Mira', 'You\'re supervising. I can tell.'],
    ];
    narrate(lines[Math.min(S.pets - 1, lines.length - 1)][1]);
    if (S.pets === 3) setTimeout(() => { if (!S.dialogue.length) say([['Tam', 'Biscuit\'s told me you\'ve been paying the cat tax. She approves of you, keeper.']]); }, 2600);
  },
  mat() {
    if (S.hasKey || S.boathouseOpen) { narrate('Just the mat now, and a key-shaped patch of clean boards.'); return; }
    if (!S.talkedTam) { narrate('A woven doormat. Mira isn\'t in the habit of lifting other people\'s mats uninvited. Tam might know something.'); return; }
    S.hasKey = true; give('key'); audio.unlock();
    say([['Mira', 'Under the mat since 1974. Hello, key.'], ['Tam', 'Told you. Keys live under mats. It\'s harbour law.']]);
    save();
  },
  boathouseDoor() {
    if (S.boathouseOpen) { enterScene('boathouse', 150, 532); return; }
    if (!S.hasKey) {
      say([['Mira', 'Locked. Padlock, iron hinges, and no key on my ring.'], ['Tam', 'Ask an old man where keys live, keeper.']]);
      return;
    }
    S.boathouseOpen = true; audio.unlock(); audio.creak();
    say([['Mira', 'There. Oil, knife, and a crate with my name on it. Well — LAMP PARTS. Close enough.']]);
    save();
    setTimeout(() => { if (S.scene === 'dock') enterScene('boathouse', 150, 532); }, 900);
  },
  boat() { narrate(LOOK_LINES.boat); audio.gull(); },
  sea() { narrate(LOOK_LINES.sea); },
  lampTop() { narrate(S.lit ? 'Lit, turning, and throwing its heart across the bay.' : LOOK_LINES.lampTop); },
  oar() {
    S.tookOar = true; give('oar');
    say([['Mira', 'One sturdy oar. For rowing, or for persuading nailed-down lids.']]);
    save();
  },
  lighthouseDoor() { enterScene('lamp', 1060, 540); audio.creak(); },
  dockDoor() { enterScene('dock', 300, 524); },
  stairs() { enterScene('dock', 1010, 522); },
  oil() {
    S.tookOil = true; give('oil');
    say([['Mira', 'Lamp oil, golden and heavy. One down: oil.']]);
    save();
  },
  knife() {
    S.tookKnife = true; give('knife');
    say([['Mira', 'The bench knife. For the wick, when I get up there.']]);
    save();
  },
  crate() {
    if (S.crateOpen && !S.tookCrank) {
      S.tookCrank = true; give('crank');
      say([['Mira', 'The lamp crank, handle polished by forty years of keepers. Two down.']]);
      save(); return;
    }
    if (S.crateOpen) { narrate('Empty now, except for straw and Grandmother\'s thoroughness.'); return; }
    if (S.inventory.includes('oar')) { pryCrate(); return; }
    say([['Mira', 'Nailed shut by somebody thorough. I need something long and persuasive.'], ['Tam', 'Oar by the mooring post, keeper! (He can hear through walls. Harbour law.)']]);
  },
  bench() { narrate(LOOK_LINES.bench); },
  shelves() { narrate(LOOK_LINES.shelves); },
  stove() { narrate(LOOK_LINES.stove); },
  window() { narrate(LOOK_LINES.window); },
  reefChart() { narrate(LOOK_LINES.reefChart); },
  shipWindow() { narrate(S.lit ? 'She\'s seen the light. Look at her come round, steady as you like.' : LOOK_LINES.shipWindow); },
  reservoir() {
    if (S.oiled) { narrate('Full and golden. The gauge has stopped accusing Mira.'); return; }
    if (S.inventory.includes('oil')) { pourOil(); return; }
    say([['Mira', 'Empty. The oil flask is in the boathouse, on the shelf where Grandmother left it.']]);
  },
  socket() {
    if (S.cranked) { narrate('Fitted and turning true.'); return; }
    if (S.inventory.includes('crank')) { fitCrank(); return; }
    say([['Mira', 'A square socket, waiting for its crank. The crate in the boathouse, if I can get it open.']]);
  },
  wick() {
    if (S.trimmed) { narrate('Trimmed neat and even. It will burn clean.'); return; }
    if (S.inventory.includes('knife')) { trimWick(); return; }
    say([['Mira', 'Ragged and sooty. Lit like this it would smoke and give up. I need the bench knife from the boathouse.']]);
  },
  lens() {
    if (S.lit) { narrate('A hundred prisms throwing one small flame across the whole bay.'); return; }
    lightLamp();
  },
};
function pryCrate() {
  S.crateOpen = true; audio.creak(); audio.pickup();
  say([['Mira', 'Persuasion, applied. And there\'s the crank, straw and all.']]);
  save();
}
function pourOil() {
  S.oiled = true; remove('oil'); audio.pickup();
  say([['Mira', 'In it goes — every golden drop. Oil: done.']]);
  save();
}
function fitCrank() {
  S.cranked = true; remove('crank'); audio.unlock();
  say([['Mira', 'Fitted. Forty years of hands wore this handle smooth; mine make forty-one.']]);
  save();
}
function trimWick() {
  S.trimmed = true; audio.click();
  say([['Mira', 'Snip. Neat and even. Now she\'ll burn clean instead of smoking like a chimney.']]);
  save();
}
function useItemOn(item, id) {
  const combos = {
    'key:boathouseDoor': () => ACTIONS.boathouseDoor(),
    'oar:crate': () => (S.crateOpen ? narrate('Already open. The oar has done its persuading.') : pryCrate()),
    'oil:reservoir': () => (S.oiled ? narrate('Already full.') : pourOil()),
    'crank:socket': () => (S.cranked ? narrate('Already fitted.') : fitCrank()),
    'knife:wick': () => (S.trimmed ? narrate('Already trimmed neat.') : trimWick()),
    'matches:lens': () => lightLamp(),
    'matches:wick': () => lightLamp(),
    'chart:tam': () => say([['Tam', 'Your grandmother\'s hand. "Oil, a crank, and a trimmed wick. In that order, Mira." She ran this harbour like a clock.']]),
    'oar:boat': () => say([['Mira', 'Not tonight. The boat stays, the lamp gets lit, in that order.']]),
    'knife:crate': () => say([['Mira', 'Too short. This lid wants leverage, not surgery. An oar, maybe.']]),
    'oil:lens': () => say([['Mira', 'Oil goes in the reservoir, not on the glass. Grandmother would rise from the deep.']]),
  };
  const fn = combos[`${item}:${id}`];
  if (fn) { fn(); return; }
  narrate(`The ${ITEMS[item].name.toLowerCase()} won't help there. Mira thinks in Grandmother's order: oil, crank, trimmed wick, fire.`);
}
function enterScene(scene, x, y) {
  S.scene = scene;
  S.mira.x = x; S.mira.y = y; S.mira.target = null; S.mira.pending = null; S.focusIdx = -1;
  audio.creak(); save();
}

// ---------- drawing the interface ----------
function roundRect(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function wrapText(text, x, y, maxW, lineH, maxLines = 3) {
  const words = text.split(' '); let line = '', lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH); lines++; line = word;
      if (lines >= maxLines) return lines;
    } else line = test;
  }
  if (line && lines < maxLines) { ctx.fillText(line, x, y + lines * lineH); lines++; }
  return lines;
}
function drawObjective() {
  ctx.font = '600 16px Georgia, serif'; ctx.textAlign = 'left';
  const text = `⚓ ${objectiveFor(S)}`;
  const w = Math.min(760, ctx.measureText(text).width + 34);
  roundRect(16, 14, w, 38, 10, 'rgba(10,22,34,0.78)', 'rgba(217,164,65,0.65)');
  ctx.fillStyle = '#f2e4c8'; ctx.fillText(text, 32, 39);
  ctx.font = '600 14px Georgia, serif'; ctx.textAlign = 'right';
  roundRect(1010, 14, 254, 38, 10, 'rgba(10,22,34,0.66)', 'rgba(232,221,200,0.35)');
  ctx.fillStyle = 'rgba(242,228,200,0.92)';
  ctx.fillText('Tab hotspots · H hint · M sound', 1248, 39);
}
function drawHotspotHints(t) {
  const showAll = keys[' '] || SHOT;
  for (const h of hotspots()) {
    const active = S.hover === h || (S.focusIdx >= 0 && hotspots()[S.focusIdx] === h);
    if (!showAll && !active) continue;
    ctx.save();
    ctx.strokeStyle = active ? '#ffd98a' : 'rgba(255,217,138,0.4)';
    ctx.lineWidth = active ? 3.4 : 2;
    ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 26;
    ctx.beginPath(); ctx.roundRect(h.x, h.y, h.w, h.h, 12); ctx.stroke();
    ctx.restore();
    if (active) {
      ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
      const label = `${h.verb} ${h.label}`;
      const w = ctx.measureText(label).width + 30;
      const lx = Math.max(10, Math.min(W - w - 10, h.x + h.w / 2 - w / 2));
      const ly = Math.max(60, h.y - 46);
      roundRect(lx, ly, w, 36, 10, 'rgba(10,22,34,0.92)', '#d9a441');
      ctx.fillStyle = '#ffe9b0'; ctx.fillText(label, lx + w / 2, ly + 24);
    }
  }
}
function drawItemIcon(item, cx, cy, s = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  if (item === 'matches') {
    ctx.fillStyle = '#b84a3c'; ctx.beginPath(); ctx.roundRect(-22, -13, 44, 27, 4); ctx.fill();
    ctx.fillStyle = '#e8ddc8'; ctx.fillRect(-22, -4, 44, 9);
    ctx.strokeStyle = '#e8c88a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(dx, -12); ctx.lineTo(dx + 4, -26); ctx.stroke(); ellipse(ctx, dx + 4, -28, 4, 5, '#7a3a34'); }
  } else if (item === 'chart') {
    poly(ctx, [[-24, -18], [20, -22], [24, 18], [-18, 22]], '#e8ddc8');
    ctx.strokeStyle = '#7fa3ad'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.quadraticCurveTo(0, -12, 16, -2); ctx.stroke();
    ellipse(ctx, 13, -4, 4, 4, '#b84a3c'); ellipse(ctx, -12, 8, 3, 3, '#33424f');
  } else if (item === 'key') {
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-12, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 10); ctx.moveTo(24, 0); ctx.lineTo(24, 13); ctx.stroke();
    ellipse(ctx, -12, -16, 7, 7, '#e8ddc8');
  } else if (item === 'oar') {
    ctx.save(); ctx.rotate(0.7);
    ctx.fillStyle = '#a87c50'; ctx.fillRect(-4, -30, 8, 44);
    ellipse(ctx, 0, 24, 10, 17, '#b8895a'); ctx.restore();
  } else if (item === 'oil') {
    glow(ctx, 0, 0, 34, 'rgba(255,190,100,0.9)', 0.6);
    ctx.fillStyle = '#8a5a1e'; ctx.beginPath(); ctx.roundRect(-14, -12, 28, 38, 7); ctx.fill();
    ctx.fillStyle = '#d9a441'; ctx.fillRect(-5, -24, 10, 13);
    ctx.fillStyle = '#e8ddc8'; ctx.fillRect(-10, 0, 20, 15);
    ctx.fillStyle = '#7a3a34'; ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('OIL', 0, 11);
  } else if (item === 'knife') {
    poly(ctx, [[-4, -4], [28, -12], [34, -4], [-4, 5]], '#cfd8dc');
    ctx.fillStyle = '#7a4636'; ctx.beginPath(); ctx.roundRect(-30, -4, 27, 10, 4); ctx.fill();
  } else if (item === 'crank') {
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, 14); ctx.lineTo(-22, -12); ctx.lineTo(14, -12); ctx.lineTo(14, 6); ctx.stroke();
    ellipse(ctx, 14, 14, 8, 11, '#7a4636'); ellipse(ctx, -22, 14, 7, 7, '#8a6a2a');
  }
  ctx.restore();
}
function inventorySlots() {
  const slots = [];
  const startX = 218;
  S.inventory.forEach((item, i) => slots.push({ item, x: startX + i * 108, y: 648, w: 98, h: 62 }));
  return slots;
}
function drawInventory() {
  ctx.fillStyle = grad(ctx, 0, 640, 0, 720, [[0, '#1c2c3c'], [1, '#101c28']]);
  ctx.fillRect(0, 640, W, 80);
  ctx.fillStyle = '#d9a441'; ctx.fillRect(0, 640, W, 3);
  ctx.fillStyle = '#f2e4c8'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 26, 676);
  ctx.font = 'italic 14px Georgia, serif'; ctx.fillStyle = 'rgba(242,228,200,0.75)';
  ctx.fillText(S.selected ? `Use ${ITEMS[S.selected].name} on… (click a hotspot)` : 'Click an object, then a hotspot', 26, 700);
  for (const slot of inventorySlots()) {
    const active = S.selected === slot.item;
    roundRect(slot.x, slot.y, slot.w, slot.h, 10, active ? '#3d3220' : 'rgba(232,221,200,0.09)', active ? '#ffd98a' : 'rgba(232,221,200,0.4)');
    drawItemIcon(slot.item, slot.x + slot.w / 2, slot.y + 27, 0.82);
    ctx.fillStyle = '#f2e4c8'; ctx.font = '600 12.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(ITEMS[slot.item].name.replace('Box of ', '').replace('Flask of ', '').replace('Boathouse ', ''), slot.x + slot.w / 2, slot.y + 56);
  }
  // verb buttons: Look / Hint / Sound, always visible so the strip reads as a classic verb bar
  const verbs = [['👁 Look', 'look'], ['? Hint', 'hint'], [audio.muted ? '♪ Off' : '♪ Sound', 'sound']];
  verbs.forEach(([label], i) => {
    const x = 986 + i * 94;
    roundRect(x, 648, 86, 62, 10, 'rgba(232,221,200,0.09)', 'rgba(232,221,200,0.4)');
    ctx.fillStyle = '#f2e4c8'; ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(label, x + 43, 686);
  });
}
function drawDialogue() {
  if (!S.dialogue.length) return;
  const line = S.dialogue[0];
  roundRect(90, 566, 1100, 68, 14, 'rgba(8,18,28,0.94)', 'rgba(217,164,65,0.8)');
  ctx.textAlign = 'left';
  if (line.who) {
    ctx.fillStyle = line.who === 'Tam' ? '#8fd0c9' : '#ffd98a';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(line.who, 122, 596);
  }
  ctx.fillStyle = '#f7efdc'; ctx.font = '20px Georgia, serif';
  wrapText(line.text, line.who ? 200 : 122, 596, line.who ? 920 : 1000, 25, 2);
  ctx.fillStyle = 'rgba(255,217,138,0.9)'; ctx.font = 'italic 14px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(S.choices && S.dialogue.length === 1 ? 'choose above ▴' : 'click ▸', 1160, 626);
}
function drawChoices() {
  if (!S.choices || S.dialogue.length !== 1) return;
  S.choices.forEach((choice, i) => {
    const y = 300 + i * 54;
    const hover = mouse.x > 240 && mouse.x < 1040 && mouse.y > y && mouse.y < y + 46;
    roundRect(240, y, 800, 46, 12, hover ? 'rgba(61,50,32,0.96)' : 'rgba(8,18,28,0.92)', '#d9a441');
    ctx.fillStyle = '#ffe9b0'; ctx.font = '19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(choice.text, 640, y + 30);
  });
}
function drawTitle(t) {
  paintDock(ctx, t, { ...S, storm: 0.3 });
  drawShip(ctx, 838, 354, 0.46, t, false);
  drawTam(ctx, 784, 514, 0.98, t, 'worried');
  drawCat(ctx, 924, 534, 0.92, t, 0);
  drawMira(ctx, 560, 524, 1.02, 1, 0, t);
  vignette(ctx, 0.42); rainStreaks(ctx, t, 0.35);
  ctx.fillStyle = 'rgba(6,14,24,0.45)'; ctx.fillRect(0, 0, W, SCENE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('a point and click adventure in three scenes', 640, 118);
  ctx.fillStyle = '#f7efdc'; ctx.font = 'bold 64px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
  ctx.fillText('The Lantern Keeper\'s', 640, 186);
  ctx.fillText('Last Tide', 640, 254);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.font = '21px Georgia, serif'; ctx.fillStyle = '#f2e4c8';
  ctx.fillText('The lamp is dark, the storm is coming, and the mail boat is feeling for the reef.', 640, 302);
  ctx.fillText('Oil, a crank, a trimmed wick — in Grandmother\'s order. Then fire.', 640, 332);
  const buttons = hasSave ? [['▶ Continue', 'continue'], ['↺ New game', 'new']] : [['▶ Begin the evening', 'new']];
  buttons.forEach(([label], i) => {
    const x = 640 - (buttons.length * 300) / 2 + i * 300 + 12;
    const hover = mouse.x > x && mouse.x < x + 276 && mouse.y > 392 && mouse.y < 452;
    roundRect(x, 392, 276, 60, 14, hover ? '#b84a3c' : 'rgba(138,58,48,0.92)', '#ffd98a');
    ctx.fillStyle = '#fff3c4'; ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(label, x + 138, 431);
  });
  ctx.font = '17px Georgia, serif'; ctx.fillStyle = 'rgba(242,228,200,0.9)';
  ctx.fillText('Mouse: click to walk and use · right-click to look · Keyboard: Tab, Enter, arrows, H for a hint', 640, 500);
  drawDialogueBand();
  drawInventory();
}
function drawEndingBanner(t) {
  if (!S.ending || S.dialogue.length) return;
  const mins = Math.max(1, Math.round((S.finishedAt - S.startedAt) / 60000));
  roundRect(290, 120, 700, 238, 18, 'rgba(8,18,28,0.9)', '#ffd98a');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('the mail boat comes through the reef, safe', 640, 168);
  ctx.fillStyle = '#f7efdc'; ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('The Lamp Is Lit', 640, 222);
  ctx.font = '20px Georgia, serif'; ctx.fillStyle = '#f2e4c8';
  ctx.fillText(`Keeper Mira, in ${S.clicks} clicks and about ${mins} minute${mins === 1 ? '' : 's'}`, 640, 262);
  ctx.fillText(`Biscuit petted ${S.pets} time${S.pets === 1 ? '' : 's'} — harbour tax ${S.pets >= 3 ? 'paid in full' : 'still owing'}`, 640, 292);
  roundRect(500, 312, 280, 44, 12, '#8a3a30', '#ffd98a');
  ctx.fillStyle = '#fff3c4'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('↺ Play again', 640, 341);
}
function drawDialogueBand() {
  ctx.fillStyle = grad(ctx, 0, 560, 0, 640, [[0, '#2c2118'], [1, '#1c150f']]);
  ctx.fillRect(0, 560, W, 80);
  ctx.strokeStyle = 'rgba(201,177,138,0.25)'; ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 92) { ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x - 18, 640); ctx.stroke(); }
  ctx.fillStyle = 'rgba(217,164,65,0.55)'; ctx.fillRect(0, 560, W, 2);
}
function drawScene(t) {
  if (S.scene === 'dock') {
    paintDock(ctx, t, S);
    drawShip(ctx, 838, 354, 0.46, t, S.lit);
    drawTam(ctx, 784, 514, 0.98, t, S.lit ? 'glad' : 'worried');
    drawCat(ctx, 924, 534, 0.92, t, S.pets > 0 && S.scene === 'dock' ? 1 : 0);
  } else if (S.scene === 'boathouse') {
    paintBoathouse(ctx, t, S);
  } else {
    paintLampRoom(ctx, t, S);
    if (S.lit) drawShip(ctx, 238, 392, 0.6, t, true);
  }
  const scale = 0.82 + (S.mira.y - 452) / 96 * 0.24;
  drawMira(ctx, S.mira.x, S.mira.y, scale, S.mira.facing, S.mira.target ? S.mira.walkPhase : 0, t);
  if (S.scene === 'dock') rainStreaks(ctx, t, S.storm);
  vignette(ctx, 0.3);
  drawHotspotHints(t);
  drawDialogueBand();
  drawObjective();
  drawChoices();
  drawDialogue();
  drawEndingBanner(t);
  drawInventory();
  if (S.selected) {
    drawItemIcon(S.selected, mouse.x + 26, mouse.y + 26, 0.8);
  }
  canvas.style.cursor = S.hover ? 'pointer' : 'crosshair';
}

// ---------- update ----------
function update(dt, t) {
  if (!S.started) return;
  S.storm = Math.min(0.85, S.storm + dt * 0.004);
  const m = S.mira;
  const speed = 265;
  let moved = false;
  if (m.target) {
    const dx = m.target.x - m.x, dy = m.target.y - m.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 7) {
      m.x = m.target.x; m.y = m.target.y; m.target = null;
      const pending = m.pending; m.pending = null;
      if (pending) arrive(pending);
    } else {
      m.x += (dx / dist) * speed * dt; m.y += (dy / dist) * speed * dt;
      m.facing = dx >= 0 ? 1 : -1; moved = true;
    }
  } else if (!S.dialogue.length) {
    let dx = 0, dy = 0;
    if (keys.arrowleft || keys.a) dx -= 1;
    if (keys.arrowright || keys.d) dx += 1;
    if (keys.arrowup || keys.w) dy -= 1;
    if (keys.arrowdown || keys.s) dy += 1;
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      m.x = Math.max(56, Math.min(1224, m.x + (dx / len) * speed * dt));
      m.y = Math.max(452, Math.min(548, m.y + (dy / len) * speed * dt));
      if (dx) m.facing = dx > 0 ? 1 : -1;
      moved = true;
    }
  }
  if (moved) {
    m.walkPhase += dt * 11;
    if (t - lastStepSound > 0.34) { audio.step(); lastStepSound = t; }
  } else m.walkPhase = 0;
  S.hover = mouse.y < SCENE_H && !S.dialogue.length ? hotspotAt(mouse.x, mouse.y) : null;
}

// ---------- input ----------
function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: (e.clientX - rect.left) / rect.width * W, y: (e.clientY - rect.top) / rect.height * H };
}
function advanceDialogue() {
  if (S.choices && S.dialogue.length === 1) return false;
  S.dialogue.shift();
  if (S.dialogue.length) statusEl.textContent = `${S.dialogue[0].who}: ${S.dialogue[0].text}`;
  return true;
}
canvas.addEventListener('pointermove', (e) => { mouse = { ...mouse, ...toGame(e) }; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => {
  audio.ensure();
  const p = toGame(e); mouse = { ...mouse, ...p };
  if (!S.started) {
    const buttons = hasSave ? ['continue', 'new'] : ['new'];
    buttons.forEach((kind, i) => {
      const x = 640 - (buttons.length * 300) / 2 + i * 300 + 12;
      if (p.x > x && p.x < x + 276 && p.y > 392 && p.y < 452) {
        if (kind === 'continue' && loadSave()) { S.started = true; }
        else { S = freshState(); S.started = true; S.startedAt = performance.now(); }
        audio.click(); audio.gull();
        if (!S.talkedTam) say([['Mira', 'Nine o\'clock the mail boat comes through the reef, and our lamp is dark. Tam will know where everything is. He always does.']]);
      }
    });
    return;
  }
  if (S.ending && !S.dialogue.length && p.x > 500 && p.x < 780 && p.y > 312 && p.y < 356) {
    S = freshState(); S.started = true; S.startedAt = performance.now();
    try { localStorage.removeItem('lantern-keeper-save'); } catch { /* ignore */ }
    return;
  }
  if (S.choices && S.dialogue.length === 1 && p.y >= 300 && p.y < 300 + S.choices.length * 54) {
    const i = Math.floor((p.y - 300) / 54);
    const choice = S.choices[i];
    if (choice && p.x > 240 && p.x < 1040) {
      Object.assign(S, choice.set || {});
      S.choices = null; say(choice.lines); audio.click(); save();
      return;
    }
  }
  if (S.dialogue.length) { advanceDialogue(); return; }
  if (p.y >= 640) {
    for (const slot of inventorySlots()) {
      if (p.x >= slot.x && p.x <= slot.x + slot.w && p.y >= slot.y && p.y <= slot.y + slot.h) {
        if (S.selected === slot.item) { narrate(ITEMS[slot.item].look); S.selected = null; }
        else { S.selected = slot.item; audio.click(); narrate(`${ITEMS[slot.item].name} — now click where to use it. Click it again to look at it.`); S.dialogue = []; statusEl.textContent = ITEMS[slot.item].name; }
        return;
      }
    }
    const verbIdx = [986, 1080, 1174].findIndex((x) => p.x >= x && p.x <= x + 86);
    if (verbIdx === 0) narrate(S.hover ? LOOK_LINES[S.hover.id] : 'Hold Space to see everything that answers back. Right-click looks closely.');
    else if (verbIdx === 1) narrate(hintFor(S));
    else if (verbIdx === 2) narrate(audio.toggleMute() ? 'Sound off. The harbour holds its breath.' : 'Sound on: waves, gulls, and a kettle somewhere.');
    return;
  }
  const h = hotspotAt(p.x, p.y);
  if (h) useHotspot(h, e.button === 2);
  else { S.clicks++; walkTo(p.x, Math.max(468, p.y)); audio.click(); }
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (k === 'tab') {
    e.preventDefault();
    if (!S.started || S.dialogue.length) return;
    const list = hotspots();
    S.focusIdx = (S.focusIdx + (e.shiftKey ? -1 : 1) + list.length) % list.length;
    const h = list[S.focusIdx];
    mouse = { ...mouse, x: h.x + h.w / 2, y: h.y + h.h / 2 };
    statusEl.textContent = `${h.verb} ${h.label}`;
  } else if (k === 'enter' || k === ' ') {
    if (k === ' ') { /* holding Space shows hotspots; Enter uses one */ }
    if (k === 'enter') {
      audio.ensure();
      if (!S.started) { S.started = true; S.startedAt = performance.now(); return; }
      if (S.dialogue.length) { advanceDialogue(); return; }
      const list = hotspots();
      if (S.focusIdx >= 0 && list[S.focusIdx]) useHotspot(list[S.focusIdx]);
    }
  } else if (k === 'h' && S.started && !S.dialogue.length) narrate(hintFor(S));
  else if (k === 'm') { audio.ensure(); audio.toggleMute(); }
  else if (k === 'l' && S.started && !S.dialogue.length && S.hover) useHotspot(S.hover, true);
  else if (k === 'escape') { S.selected = null; S.focusIdx = -1; }
  else if (/^[1-9]$/.test(k) && S.started) {
    const item = S.inventory[Number(k) - 1];
    if (item) S.selected = S.selected === item ? null : item;
  }
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

// ---------- screenshot states: real renders of this same code ----------
function applyShot(name) {
  S = freshState(); S.started = true; S.startedAt = performance.now() - 240000;
  if (name === 'start') {
    S.mira.x = 650; S.mira.y = 524; S.mira.facing = 1;
    mouse = { x: 784, y: 420 };
    say([['Tam', 'Evening, keeper. The lamp\'s dark, the mail boat\'s due through the reef at nine, and Biscuit\'s washing her ears. Storm, Mira.']]);
  } else if (name === 'boathouse') {
    Object.assign(S, { scene: 'boathouse', talkedTam: true, hasKey: true, boathouseOpen: true, tookOar: true, crateOpen: true, storm: 0.5 });
    S.inventory = ['matches', 'chart', 'key', 'oar'];
    S.mira.x = 620; S.mira.y = 534; S.mira.facing = 1;
    mouse = { x: 452, y: 232 };
    say([['Mira', 'Oil on the shelf, knife on the bench, crank in the crate. Grandmother kept a tidy harbour.']]);
  } else if (name === 'lamp') {
    Object.assign(S, { scene: 'lamp', talkedTam: true, hasKey: true, boathouseOpen: true, tookOar: true, tookOil: true, tookKnife: true, crateOpen: true, tookCrank: true, oiled: true, cranked: true, trimmed: true, storm: 0.65 });
    S.inventory = ['matches', 'chart', 'key', 'oar', 'knife'];
    S.mira.x = 420; S.mira.y = 542; S.mira.facing = 1;
    mouse = { x: 640, y: 176 };
    say([['Mira', 'Oil in, crank fitted, wick trimmed. All that\'s left is fire.']]);
  } else if (name === 'end') {
    Object.assign(S, { scene: 'dock', talkedTam: true, hasKey: true, boathouseOpen: true, tookOar: true, tookOil: true, tookKnife: true, crateOpen: true, tookCrank: true, oiled: true, cranked: true, trimmed: true, lit: true, ending: true, pets: 3, clicks: 23, storm: 0.12 });
    S.inventory = ['chart', 'key', 'oar', 'knife'];
    S.mira.x = 650; S.mira.y = 524; S.mira.facing = 1;
    S.finishedAt = performance.now();
    mouse = { x: 1062, y: 106 };
    say([['Tam', 'There she goes. Steady as a heartbeat. You\'re a keeper now, Mira — no "apprentice" about it.']]);
  }
  S.hover = hotspotAt(mouse.x, mouse.y);
}
if (SHOT) applyShot(SHOT);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = SHOT ? 2.35 : now / 1000;
  if (!SHOT) update(dt, t);
  ctx.clearRect(0, 0, W, H);
  if (S.started) drawScene(t); else drawTitle(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
