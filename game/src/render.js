// Fogbound — everything the eye sees, drawn on one canvas.
// The palette is a cold night: deep blue sky, pale moon, teal lamp glow,
// warm wood. Every room shares the sky, the sea and the fog; each room
// then paints its own furniture, and the keeper walks across it all.

import { FLOOR_Y, ROOMS, VIEW } from './config.js';

const NIGHT_TOP = '#0b1026';
const NIGHT_BOT = '#1b2748';
const SEA_TOP = '#16233f';
const SEA_BOT = '#0e1830';
const WOOD = '#4a3626';
const WOOD_DARK = '#38281b';
const WOOD_LINE = '#2c1e13';
const BRASS = '#d9a441';
const LAMP_GLOW = '#ffd98a';
const FOG = 'rgba(190, 205, 225, 0.10)';

// Deterministic specks so the sky does not shimmer between frames.
const STARS = [];
for (let i = 0; i < 90; i += 1) {
  const seed = (i * 2654435761) % 1000 / 1000;
  STARS.push({
    x: (seed * 1280) % 1280,
    y: ((i * 97) % 260),
    r: 0.6 + ((i * 13) % 10) / 12,
    a: 0.25 + ((i * 7) % 10) / 16,
  });
}

function sky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, NIGHT_TOP);
  g.addColorStop(1, NIGHT_BOT);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 480);
  ctx.fillStyle = '#ffffff';
  for (const s of STARS) {
    ctx.globalAlpha = s.a;
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(220, 224, 235, 0.18)';
  ctx.beginPath();
  ctx.arc(x, y, r * 1.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dfe3ea';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160, 165, 180, 0.5)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, t, shipX) {
  const g = ctx.createLinearGradient(0, 380, 0, 560);
  g.addColorStop(0, SEA_TOP);
  g.addColorStop(1, SEA_BOT);
  ctx.fillStyle = g;
  ctx.fillRect(0, 380, VIEW.width, 180);
  ctx.strokeStyle = 'rgba(150, 180, 220, 0.20)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 40) {
      const y = 405 + row * 38 + Math.sin(x / 90 + t * 0.7 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  drawShip(ctx, shipX, 430);
}

function drawShip(ctx, x, y) {
  ctx.fillStyle = '#0a0f1e';
  ctx.beginPath();
  ctx.moveTo(x - 95, y);
  ctx.lineTo(x + 95, y);
  ctx.lineTo(x + 70, y + 22);
  ctx.lineTo(x - 70, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 55, y - 34, 110, 34);
  ctx.fillRect(x + 28, y - 58, 14, 24);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(x - 45 + i * 20, y - 26, 9, 9);
  ctx.fillStyle = '#ff5a4e';
  ctx.beginPath();
  ctx.arc(x - 62, y - 8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7be3b0';
  ctx.beginPath();
  ctx.arc(x + 62, y - 8, 4, 0, Math.PI * 2);
  ctx.fill();
}

function fogBands(ctx, t) {
  ctx.fillStyle = FOG;
  for (let i = 0; i < 3; i += 1) {
    const y = 300 + i * 70 + Math.sin(t * 0.25 + i * 2) * 8;
    ctx.fillRect(0, y, VIEW.width, 46 - i * 8);
  }
}

function planks(ctx, y0, y1) {
  ctx.fillStyle = WOOD;
  ctx.fillRect(0, y0, VIEW.width, y1 - y0);
  ctx.strokeStyle = WOOD_LINE;
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, y0);
  ctx.lineTo(VIEW.width, y0);
  ctx.stroke();
}

function wall(ctx, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function windowGlow(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#233a63');
  g.addColorStop(1, '#101a30');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#05070f';
  ctx.lineWidth = 6;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

// The keeper: green coat, red scarf, cap, and a lantern that glows.
export function drawKeeper(ctx, x, y, facing, walking, t) {
  const bob = walking ? Math.sin(t * 10) * 3 : 0;
  const glow = ctx.createRadialGradient(x, y - 46, 4, x, y - 46, 74);
  glow.addColorStop(0, 'rgba(255, 217, 138, 0.5)');
  glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 74, y - 120, 148, 148);
  // legs
  ctx.strokeStyle = '#1d2733';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const step = walking ? Math.sin(t * 10) * 9 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 34);
  ctx.lineTo(x - 6 + step, y);
  ctx.moveTo(x + 4, y - 34);
  ctx.lineTo(x + 6 - step, y);
  ctx.stroke();
  // coat
  ctx.fillStyle = '#2e6b52';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 72 + bob);
  ctx.lineTo(x + 13, y - 72 + bob);
  ctx.lineTo(x + 16, y - 30);
  ctx.lineTo(x - 16, y - 30);
  ctx.closePath();
  ctx.fill();
  // head + cap
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, y - 82 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22303f';
  ctx.beginPath();
  ctx.arc(x, y - 86 + bob, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 11, y - 88 + bob, 22, 4);
  // scarf
  ctx.strokeStyle = '#c23b2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 70 + bob);
  ctx.lineTo(x + 9, y - 70 + bob);
  ctx.moveTo(x + 6 * facing, y - 68 + bob);
  ctx.lineTo(x + 14 * facing, y - 56 + bob);
  ctx.stroke();
  // lantern in the leading hand
  const lx = x + 20 * facing;
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx - 5, y - 52 + bob, 10, 14);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(lx - 3, y - 50 + bob, 6, 10);
}

function hotspotRing(ctx, spot, hover) {
  if (!hover) return;
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8);
  ctx.setLineDash([]);
}

// --- Rooms ---------------------------------------------------------------

function drawPier(ctx, state, t) {
  sky(ctx);
  moon(ctx, 1080, 110, 46);
  sea(ctx, t, 940 - state.ship * 2.4);
  planks(ctx, FLOOR_Y, VIEW.height);
  // signpost
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(78, 430, 12, 130);
  ctx.fillStyle = '#6b5236';
  ctx.fillRect(44, 428, 84, 34);
  ctx.fillStyle = '#d8c9a8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('LIGHTHOUSE →', 48, 450);
  // fish crate with a hook
  ctx.fillStyle = '#6b5236';
  ctx.fillRect(120, 470, 140, 100);
  ctx.strokeStyle = WOOD_LINE;
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 470, 140, 100);
  ctx.beginPath();
  ctx.moveTo(120, 520);
  ctx.lineTo(260, 520);
  ctx.stroke();
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(190, 500, 12, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(190, 488);
  ctx.lineTo(190, 472);
  ctx.stroke();
  // lamp post (dark)
  ctx.fillStyle = '#1c2436';
  ctx.fillRect(1090, 360, 12, 200);
  ctx.fillStyle = '#2b3648';
  ctx.beginPath();
  ctx.moveTo(1072, 360);
  ctx.lineTo(1110, 360);
  ctx.lineTo(1101, 396);
  ctx.lineTo(1081, 396);
  ctx.closePath();
  ctx.fill();
  // rowboat
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.moveTo(960, 540);
  ctx.lineTo(1200, 540);
  ctx.lineTo(1170, 590);
  ctx.lineTo(990, 590);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241708';
  ctx.beginPath();
  ctx.moveTo(1000, 556);
  ctx.lineTo(1160, 556);
  ctx.stroke();
  // door to the lamp room
  ctx.fillStyle = '#24344f';
  ctx.fillRect(830, 400, 110, 160);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.strokeRect(830, 400, 110, 160);
  ctx.fillStyle = BRASS;
  ctx.beginPath();
  ctx.arc(928, 486, 5, 0, Math.PI * 2);
  ctx.fill();
  fogBands(ctx, t);
}

function drawLens(ctx, cx, cy, lit, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = lit ? '#ffe9ad' : '#8b98a8';
  ctx.lineWidth = 7;
  for (let r = 26; r <= 104; r += 19) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = lit ? '#fff3c4' : '#3a4356';
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const beam = ctx.createLinearGradient(cx, cy, cx + 560, cy);
    beam.addColorStop(0, 'rgba(255, 233, 173, 0.55)');
    beam.addColorStop(1, 'rgba(255, 233, 173, 0)');
    ctx.fillStyle = beam;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // stand
  ctx.fillStyle = '#20293c';
  ctx.fillRect(cx - 26, cy + 104, 52, 44);
}

function drawLampRoom(ctx, state, t) {
  wall(ctx, '#131a2c');
  windowGlow(ctx, 60, 90, 300, 210);
  windowGlow(ctx, 920, 90, 300, 210);
  moon(ctx, 1080, 150, 34);
  // floor
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
  ctx.strokeStyle = WOOD_LINE;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(VIEW.width, FLOOR_Y);
  ctx.stroke();
  const lit = state.flags.lampLit;
  const angle = state.flags.gearTurned ? Math.sin(t * 0.4) * 0.5 : -0.4;
  drawLens(ctx, 640, 300, lit, angle);
  // gear wheel
  ctx.save();
  ctx.translate(915, 525);
  ctx.rotate(state.flags.gearTurned ? t * 0.5 : 0);
  ctx.fillStyle = '#7d838d';
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-10, -72, 20, 26);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3f47';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // oil tank
  ctx.fillStyle = '#4c5a68';
  ctx.fillRect(170, 470, 130, 100);
  ctx.fillStyle = state.flags.tankFilled ? '#8a6d2f' : '#2c3542';
  ctx.fillRect(182, 482, 106, 14);
  ctx.fillStyle = '#d8c9a8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('OIL', 218, 540);
  // cabinet
  ctx.fillStyle = '#54402a';
  ctx.fillRect(1070, 400, 110, 170);
  ctx.strokeStyle = WOOD_LINE;
  ctx.strokeRect(1070, 400, 110, 170);
  ctx.beginPath();
  ctx.moveTo(1070, 485);
  ctx.lineTo(1180, 485);
  ctx.stroke();
  ctx.fillStyle = BRASS;
  ctx.fillRect(1118, 470, 12, 8);
  // stairs down
  ctx.fillStyle = '#1a2233';
  ctx.fillRect(30, 470, 120, 100);
  ctx.fillStyle = '#d8c9a8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('STAIRS ↓', 52, 522);
  // store door
  ctx.fillStyle = state.flags.storeUnlocked ? '#24344f' : '#1a2233';
  ctx.fillRect(1150, 410, 100, 150);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.strokeRect(1150, 410, 100, 150);
  ctx.fillStyle = BRASS;
  ctx.beginPath();
  ctx.arc(1166, 486, 5, 0, Math.PI * 2);
  ctx.fill();
  fogBands(ctx, t);
}

function drawRadioRoom(ctx, state, t) {
  wall(ctx, '#171d2b');
  windowGlow(ctx, 690, 170, 230, 150);
  moon(ctx, 800, 220, 26);
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
  // radio set
  ctx.fillStyle = '#3d2f1e';
  ctx.fillRect(480, 410, 240, 120);
  ctx.fillStyle = '#c8b98a';
  ctx.fillRect(500, 428, 120, 44);
  ctx.strokeStyle = '#2c2113';
  ctx.beginPath();
  ctx.moveTo(500, 450);
  ctx.lineTo(620, 450);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(596, 440, 4, 20);
  ctx.fillStyle = '#20293c';
  ctx.beginPath();
  ctx.arc(664, 450, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(700, 450, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.flags.radioWarned ? '#7be3b0' : '#ffd98a';
  ctx.beginPath();
  ctx.arc(664, 450, 6, 0, Math.PI * 2);
  ctx.fill();
  // desk with letter
  ctx.fillStyle = '#54402a';
  ctx.fillRect(280, 470, 120, 90);
  if (!state.flags.letterRead) {
    ctx.fillStyle = '#e8e0c8';
    ctx.save();
    ctx.translate(340, 462);
    ctx.rotate(-0.12);
    ctx.fillRect(-22, -14, 44, 28);
    ctx.restore();
  }
  // bunk
  ctx.fillStyle = '#2e3a4e';
  ctx.fillRect(880, 470, 220, 90);
  ctx.fillStyle = '#5a6b84';
  ctx.fillRect(880, 470, 220, 26);
  ctx.fillStyle = '#8a94a6';
  ctx.fillRect(900, 446, 60, 26);
  // kettle
  ctx.fillStyle = '#6b7280';
  ctx.beginPath();
  ctx.arc(180, 530, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(168, 500, 24, 12);
  // stairs up
  ctx.fillStyle = '#1a2233';
  ctx.fillRect(30, 470, 120, 100);
  ctx.fillStyle = '#d8c9a8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('STAIRS ↑', 52, 522);
  fogBands(ctx, t);
}

function drawStoreRoom(ctx, state, t) {
  wall(ctx, '#141a26');
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
  // shelves
  ctx.fillStyle = '#54402a';
  for (let shelf = 0; shelf < 2; shelf += 1) {
    ctx.fillRect(180, 400 + shelf * 8, 640, 12);
  }
  ctx.fillRect(180, 300, 640, 12);
  // jars and cans on the shelves
  const taken = (id) => state.inventory.includes(id) || (id === 'oil' && state.flags.tankFilled);
  const shelfItems = [
    { id: 'oil', x: 260, color: '#8a6d2f', shape: 'can' },
    { id: 'matches', x: 420, color: '#a03d2d', shape: 'box' },
    { id: 'rag', x: 580, color: '#9aa0a8', shape: 'cloth' },
    { id: 'wrench', x: 740, color: '#b9c0c8', shape: 'tool' },
  ];
  for (const item of shelfItems) {
    if (taken(item.id)) continue;
    ctx.fillStyle = item.color;
    if (item.shape === 'can') ctx.fillRect(item.x, 252, 44, 48);
    else if (item.shape === 'box') ctx.fillRect(item.x, 264, 40, 36);
    else if (item.shape === 'cloth') {
      ctx.beginPath();
      ctx.arc(item.x + 20, 282, 20, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.save();
      ctx.translate(item.x + 20, 282);
      ctx.rotate(0.6);
      ctx.fillRect(-6, -26, 12, 52);
      ctx.restore();
    }
  }
  // barrel
  ctx.fillStyle = '#3d2f1e';
  ctx.beginPath();
  ctx.ellipse(960, 520, 60, 60, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241708';
  ctx.beginPath();
  ctx.ellipse(960, 500, 60, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // door back
  ctx.fillStyle = '#24344f';
  ctx.fillRect(30, 450, 110, 120);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 450, 110, 120);
  fogBands(ctx, t);
}

// --- Entry point ----------------------------------------------------------

export function drawScene(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.room === 'pier') drawPier(ctx, state, t);
  else if (state.room === 'lamp') drawLampRoom(ctx, state, t);
  else if (state.room === 'radio') drawRadioRoom(ctx, state, t);
  else drawStoreRoom(ctx, state, t);
  // hover ring over the hotspot under the cursor
  if (state.hover) {
    const def = ROOMS[state.room];
    const spot = [...def.hotspots, ...def.exits].find((s) => s.id === state.hover);
    if (spot) hotspotRing(ctx, spot, true);
  }
  if (!state.title && !state.ending) {
    drawKeeper(ctx, state.keeperX, FLOOR_Y, state.facing, state.walking, t);
  }
}
