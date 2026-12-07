// Drawing only: painted rooms, the keeper, HUD, inventory, dialogue and panels.
// All art is canvas vector painting — gradients, silhouettes and fog — so the
// game ships as code alone and plays offline.
import { FIELD, FONT, ITEMS, PALETTE } from './config.js';
import { ROOMS } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const INV_Y = 648;
const INV_SLOT = 64;

export function inventoryRect(index) {
  return { x: 340 + index * (INV_SLOT + 8), y: INV_Y, w: INV_SLOT, h: INV_SLOT };
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function fogBands(ctx, t, yBase, count, alpha) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const y = yBase + i * 34 + Math.sin(t * 0.3 + i * 1.7) * 6;
    const x = ((t * (8 + i * 3) + i * 260) % 1700) - 210;
    ctx.fillStyle = `rgba(190, 205, 225, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 340, 22 + i * 3, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 220, y + 8, 260, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function stars(ctx, t) {
  ctx.fillStyle = 'rgba(230, 238, 255, 0.8)';
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 173) % 1280; const y = (i * 97) % 240;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function moon(ctx) {
  ctx.fillStyle = '#e9e4cf';
  ctx.beginPath(); ctx.arc(1130, 90, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(233, 228, 207, 0.18)';
  ctx.beginPath(); ctx.arc(1130, 90, 70, 0, Math.PI * 2); ctx.fill();
}

function sea(ctx, t, yTop) {
  ctx.fillStyle = grad(ctx, 0, yTop, 0, 720, [[0, '#16283f'], [1, '#0a1626']]);
  ctx.fillRect(0, yTop, 1280, 720 - yTop);
  ctx.strokeStyle = 'rgba(150, 190, 230, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = yTop + 26 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.4 + row * 1.3) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Moon glitter path
  ctx.fillStyle = 'rgba(233, 228, 207, 0.10)';
  ctx.beginPath();
  ctx.moveTo(1090, yTop); ctx.lineTo(1170, yTop); ctx.lineTo(1240, 720); ctx.lineTo(1020, 720);
  ctx.closePath(); ctx.fill();
}

function ship(ctx, state, t) {
  // Ship crosses right-to-left as state.ship falls 100 -> 0.
  const x = 1150 - (100 - state.ship) * 7.2;
  const y = 300 + Math.sin(t * 0.8) * 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#0d1522';
  ctx.beginPath();
  ctx.moveTo(-90, 40); ctx.lineTo(90, 40); ctx.lineTo(70, 66); ctx.lineTo(-70, 66); ctx.closePath(); ctx.fill();
  ctx.fillRect(-60, 8, 110, 32);
  ctx.fillRect(30, -26, 14, 34);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(-52 + i * 18, 20, 8, 7);
  ctx.fillStyle = '#ff5a4c';
  ctx.beginPath(); ctx.arc(-78, 30, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fe8a8';
  ctx.beginPath(); ctx.arc(78, 30, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDock(ctx, state, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 360, [[0, '#0b1220'], [1, '#1c2f4a']]);
  ctx.fillRect(0, 0, 1280, 360);
  stars(ctx, t); moon(ctx);
  sea(ctx, t, 330);
  ship(ctx, state, t);
  // Pier
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(0, 500, 1280, 220);
  ctx.fillStyle = '#5a4630';
  for (let i = 0; i < 16; i += 1) ctx.fillRect(i * 82 + 4, 500, 74, 220);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let i = 0; i < 16; i += 1) { ctx.beginPath(); ctx.moveTo(i * 82, 500); ctx.lineTo(i * 82, 720); ctx.stroke(); }
  ctx.fillStyle = '#3a2c1e';
  for (let i = 0; i < 7; i += 1) ctx.fillRect(60 + i * 190, 470, 16, 60);
  // Fish crate
  ctx.fillStyle = '#7a5c38'; ctx.fillRect(150, 440, 150, 100);
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 4; ctx.strokeRect(150, 440, 150, 100);
  ctx.beginPath(); ctx.moveTo(150, 490); ctx.lineTo(300, 490); ctx.stroke();
  if (!state.flags.hookTaken) {
    ctx.strokeStyle = '#cfd6dd'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(225, 440); ctx.lineTo(225, 470); ctx.arc(225, 478, 9, -Math.PI / 2, Math.PI); ctx.stroke();
  }
  // Rowboat
  ctx.fillStyle = '#5e4630';
  ctx.beginPath(); ctx.moveTo(430, 510); ctx.lineTo(690, 510); ctx.lineTo(640, 560); ctx.lineTo(480, 560); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#31465e'; ctx.fillRect(470, 516, 180, 10);
  ctx.strokeStyle = '#7a5c38'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(520, 505); ctx.lineTo(600, 545); ctx.stroke();
  // Locker
  ctx.fillStyle = '#3d4a3a'; ctx.fillRect(1010, 400, 110, 150);
  ctx.strokeStyle = '#232d22'; ctx.lineWidth = 4; ctx.strokeRect(1010, 400, 110, 150);
  ctx.fillStyle = '#c8a24c'; ctx.fillRect(1052, 468, 26, 12);
  if (state.flags.flareTaken) { ctx.fillStyle = '#141c13'; ctx.fillRect(1018, 408, 94, 134); }
  // Fog bell post
  ctx.fillStyle = '#2e2419'; ctx.fillRect(1196, 330, 16, 220); ctx.fillRect(1158, 330, 92, 14);
  ctx.fillStyle = '#b08d3e';
  ctx.beginPath(); ctx.moveTo(1182, 352); ctx.lineTo(1226, 352); ctx.lineTo(1234, 392); ctx.lineTo(1174, 392); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6c2c'; ctx.fillRect(1172, 390, 64, 8);
  // Path sign
  ctx.fillStyle = '#6b5136'; ctx.fillRect(56, 400, 14, 130);
  ctx.fillStyle = '#8a6c48'; ctx.fillRect(8, 392, 150, 30);
  ctx.fillStyle = '#1c1410'; ctx.font = `15px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText('LIGHTHOUSE →', 83, 412);
  fogBands(ctx, t, 380, 4, 0.10);
}

function drawYard(ctx, state, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 420, [[0, '#0b1220'], [1, '#20334f']]);
  ctx.fillRect(0, 0, 1280, 420);
  stars(ctx, t); moon(ctx);
  sea(ctx, t, 400);
  // Ground
  ctx.fillStyle = grad(ctx, 0, 470, 0, 720, [[0, '#22331f'], [1, '#131f12']]);
  ctx.fillRect(0, 470, 1280, 250);
  ctx.fillStyle = '#6b6250';
  ctx.beginPath(); ctx.moveTo(60, 720); ctx.lineTo(1200, 720); ctx.lineTo(1080, 500); ctx.lineTo(180, 500); ctx.closePath(); ctx.fill();
  // Grass tufts
  ctx.strokeStyle = '#3d5a34'; ctx.lineWidth = 2;
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 131) % 1280; const y = 500 + ((i * 53) % 190);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 12); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 14); ctx.stroke();
  }
  // Lighthouse tower (right)
  ctx.fillStyle = '#e8e2d0';
  ctx.beginPath(); ctx.moveTo(1090, 550); ctx.lineTo(1106, 180); ctx.lineTo(1184, 180); ctx.lineTo(1200, 550); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath(); ctx.moveTo(1098, 420); ctx.lineTo(1192, 420); ctx.lineTo(1196, 480); ctx.lineTo(1094, 480); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1103, 270); ctx.lineTo(1187, 270); ctx.lineTo(1190, 325); ctx.lineTo(1100, 325); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2b33'; ctx.fillRect(1096, 150, 98, 34);
  ctx.fillStyle = '#ffd98a';
  if (state.flags.lampLit) { ctx.fillRect(1110, 112, 70, 40); }
  else { ctx.fillStyle = '#39424f'; ctx.fillRect(1110, 112, 70, 40); }
  ctx.fillStyle = '#17171d'; ctx.fillRect(1128, 440, 36, 110);
  // Cottage (centre-left)
  ctx.fillStyle = '#7a6248'; ctx.fillRect(470, 350, 240, 200);
  ctx.fillStyle = '#4a3826';
  ctx.beginPath(); ctx.moveTo(450, 355); ctx.lineTo(590, 270); ctx.lineTo(730, 355); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5e4630'; ctx.fillRect(520, 380, 120, 170);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(660, 400, 36, 44);
  ctx.fillStyle = '#2b2b33'; ctx.fillRect(660, 400, 36, 6); ctx.fillRect(676, 400, 5, 44);
  ctx.fillStyle = '#c8a24c'; ctx.beginPath(); ctx.arc(628, 470, 6, 0, Math.PI * 2); ctx.fill();
  // Shed (right of cottage)
  ctx.fillStyle = '#5e5142'; ctx.fillRect(880, 380, 200, 170);
  ctx.fillStyle = '#3a3228';
  ctx.beginPath(); ctx.moveTo(865, 385); ctx.lineTo(980, 315); ctx.lineTo(1095, 385); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3f31'; ctx.fillRect(930, 410, 100, 140);
  if (state.flags.shedOpen) { ctx.fillStyle = '#191410'; ctx.fillRect(938, 418, 84, 132); }
  else { ctx.fillStyle = '#8a8f96'; ctx.fillRect(968, 470, 24, 28); }
  // Drain grate
  ctx.fillStyle = '#2b2b33'; ctx.fillRect(300, 540, 120, 60);
  ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.moveTo(312 + i * 24, 544); ctx.lineTo(312 + i * 24, 596); ctx.stroke(); }
  if (!state.flags.keyTaken) { ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(362, 566, 6, 0, Math.PI * 2); ctx.fill(); }
  fogBands(ctx, t, 420, 3, 0.08);
}

function drawCottage(ctx, state, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 720, [[0, '#3a2c20'], [1, '#241a12']]);
  ctx.fillRect(0, 0, 1280, 720);
  // Floor boards
  ctx.fillStyle = '#4a3826'; ctx.fillRect(0, 520, 1280, 200);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let i = 0; i < 14; i += 1) { ctx.beginPath(); ctx.moveTo(i * 96, 520); ctx.lineTo(i * 96, 720); ctx.stroke(); }
  // Window with fog
  ctx.fillStyle = '#31465e'; ctx.fillRect(560, 120, 180, 150);
  ctx.strokeStyle = '#2b1f14'; ctx.lineWidth = 8; ctx.strokeRect(560, 120, 180, 150);
  ctx.beginPath(); ctx.moveTo(650, 120); ctx.lineTo(650, 270); ctx.moveTo(560, 195); ctx.lineTo(740, 195); ctx.stroke();
  ctx.fillStyle = 'rgba(200,215,235,0.25)'; ctx.fillRect(566, 160 + Math.sin(t * 0.4) * 8, 168, 46);
  // Stove
  ctx.fillStyle = '#23232a'; ctx.fillRect(120, 360, 170, 200);
  ctx.fillRect(185, 250, 36, 115);
  ctx.fillStyle = '#ff8c4c'; ctx.beginPath(); ctx.arc(205, 470, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(205, 470, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3a44'; ctx.fillRect(140, 330, 130, 34);
  ctx.fillStyle = '#8a8f96'; ctx.beginPath(); ctx.arc(205, 322, 16, 0, Math.PI * 2); ctx.fill();
  // Key hook
  ctx.fillStyle = '#2b1f14'; ctx.fillRect(330, 290, 80, 16);
  if (!state.flags.shedKeyTaken) {
    ctx.strokeStyle = '#b08d3e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(370, 330, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(370, 342); ctx.lineTo(370, 372); ctx.moveTo(370, 360); ctx.lineTo(382, 360); ctx.stroke();
  }
  // Table + logbook
  ctx.fillStyle = '#5e4630'; ctx.fillRect(430, 470, 280, 26);
  ctx.fillRect(450, 496, 18, 90); ctx.fillRect(672, 496, 18, 90);
  ctx.fillStyle = '#7a2e2e'; ctx.fillRect(520, 438, 110, 32);
  ctx.fillStyle = '#e8e2d0'; ctx.fillRect(528, 442, 94, 24);
  // Radio
  ctx.fillStyle = '#4a3421'; ctx.fillRect(790, 400, 180, 100);
  ctx.fillStyle = '#2b1f14'; ctx.fillRect(806, 416, 90, 52);
  ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(930, 450, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#cfd6dd'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(950, 400); ctx.lineTo(1010, 300); ctx.stroke();
  ctx.fillStyle = '#ff5a4c'; ctx.beginPath(); ctx.arc(822, 430, 5, 0, Math.PI * 2); ctx.fill();
  // Shelf
  ctx.fillStyle = '#5e4630'; ctx.fillRect(1000, 380, 200, 14);
  ctx.fillStyle = '#7a5c38'; ctx.fillRect(1015, 340, 34, 40); ctx.fillRect(1058, 348, 28, 32);
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#b03a2e'; ctx.fillRect(1120, 322, 34, 58);
    ctx.fillStyle = '#8a2a20'; ctx.fillRect(1132, 306, 10, 18);
  }
  // Door
  ctx.fillStyle = '#5e4630'; ctx.fillRect(1180, 300, 100, 320);
  ctx.fillStyle = '#c8a24c'; ctx.beginPath(); ctx.arc(1196, 470, 6, 0, Math.PI * 2); ctx.fill();
  // Warm light
  const g = ctx.createRadialGradient(640, 300, 60, 640, 300, 620);
  g.addColorStop(0, 'rgba(255, 190, 110, 0.20)'); g.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
}

function drawLampRoom(ctx, state, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 720, [[0, '#101a2a'], [1, '#1c2f4a']]);
  ctx.fillRect(0, 0, 1280, 720);
  stars(ctx, t); moon(ctx);
  sea(ctx, t, 430);
  ship(ctx, state, t);
  // Glass panes frame
  ctx.strokeStyle = '#23232a'; ctx.lineWidth = 10;
  for (let i = 0; i <= 6; i += 1) { ctx.beginPath(); ctx.moveTo(i * 214, 60); ctx.lineTo(i * 214, 520); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(1280, 60); ctx.moveTo(0, 520); ctx.lineTo(1280, 520); ctx.stroke();
  // Floor + railing
  ctx.fillStyle = '#2b2b33'; ctx.fillRect(0, 520, 1280, 200);
  ctx.strokeStyle = '#17171d'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(60, 440); ctx.lineTo(360, 440); ctx.stroke();
  for (let i = 0; i < 6; i += 1) { ctx.beginPath(); ctx.moveTo(70 + i * 56, 440); ctx.lineTo(70 + i * 56, 520); ctx.stroke(); }
  // Rotating beam when lit
  if (state.flags.lampLit) {
    const a = t * 0.5;
    ctx.save();
    ctx.translate(640, 290);
    ctx.rotate(Math.sin(a) * 0.35);
    const bg = ctx.createLinearGradient(0, 0, 640, 0);
    bg.addColorStop(0, 'rgba(255, 230, 150, 0.55)'); bg.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(640, -90); ctx.lineTo(640, 90); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Great lens: concentric glass rings
  ctx.save();
  ctx.translate(640, 300);
  for (let r = 150; r > 30; r -= 24) {
    ctx.strokeStyle = state.flags.lensClean ? 'rgba(190, 225, 245, 0.85)' : 'rgba(140, 145, 130, 0.7)';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = state.flags.lampLit ? '#ffe696' : '#3a3a44';
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  if (state.flags.lampLit) {
    const lg = ctx.createRadialGradient(0, 0, 10, 0, 0, 190);
    lg.addColorStop(0, 'rgba(255,230,150,0.5)'); lg.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, 190, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Lens pedestal
  ctx.fillStyle = '#23232a'; ctx.fillRect(590, 450, 100, 80);
  // Turning gear
  ctx.save();
  ctx.translate(960, 470);
  ctx.rotate(state.flags.gearFixed ? t * 0.6 : 0.4);
  ctx.fillStyle = '#6b7280';
  for (let i = 0; i < 8; i += 1) {
    ctx.save(); ctx.rotate((i / 8) * Math.PI * 2); ctx.fillRect(-9, -78, 18, 26); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3f47'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Stairs hint
  ctx.fillStyle = '#23232a'; ctx.fillRect(1180, 380, 100, 240);
  ctx.fillStyle = '#3a3f47';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(1188, 400 + i * 40, 84, 8);
  fogBands(ctx, t, 470, 3, 0.09);
}

function drawKeeper(ctx, keeper, t) {
  const { x, y, facing, walking, walkPhase } = keeper;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(t * 1.6) * 1.2;
  const legSwing = walking ? Math.sin(walkPhase) * 12 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Lantern glow
  const lg = ctx.createRadialGradient(26, -46, 4, 26, -46, 90);
  lg.addColorStop(0, 'rgba(255, 205, 110, 0.45)'); lg.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(26, -46, 90, 0, Math.PI * 2); ctx.fill();
  // Legs + boots
  ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-legSwing, 0); ctx.moveTo(0, -34); ctx.lineTo(legSwing, 0); ctx.stroke();
  // Coat
  ctx.fillStyle = '#1f6f63';
  ctx.beginPath();
  ctx.moveTo(-16, -88); ctx.lineTo(16, -88); ctx.lineTo(20, -30); ctx.lineTo(-20, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#185a51'; ctx.fillRect(-20, -38, 40, 8);
  // Arm + lantern
  ctx.strokeStyle = '#1f6f63'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(12, -80); ctx.lineTo(26, -56); ctx.stroke();
  ctx.fillStyle = '#2b2b33'; ctx.fillRect(19, -58, 14, 20);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(22, -54, 8, 12);
  // Scarf
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-13, -96, 26, 10);
  ctx.fillRect(8, -88, 8, 22);
  // Head + hat
  ctx.fillStyle = '#e8b98d'; ctx.beginPath(); ctx.arc(0, -108, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2b33'; ctx.fillRect(-16, -122, 32, 6); ctx.fillRect(-10, -134, 20, 13);
  ctx.restore();
}

function drawItemIcon(ctx, itemId, x, y, s) {
  ctx.save();
  ctx.translate(x + s / 2, y + s / 2);
  const u = s / 48;
  ctx.lineWidth = 3 * u; ctx.lineCap = 'round';
  if (itemId === 'hook') {
    ctx.strokeStyle = '#cfd6dd'; ctx.beginPath(); ctx.moveTo(0, -16 * u); ctx.lineTo(0, 6 * u); ctx.arc(0, 12 * u, 7 * u, -Math.PI / 2, Math.PI * 0.9); ctx.stroke();
  } else if (itemId === 'brasskey' || itemId === 'shedkey') {
    ctx.strokeStyle = itemId === 'brasskey' ? '#e8b64c' : '#9aa5b1';
    ctx.beginPath(); ctx.arc(-8 * u, 0, 7 * u, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1 * u, 0); ctx.lineTo(16 * u, 0); ctx.moveTo(11 * u, 0); ctx.lineTo(11 * u, 7 * u); ctx.moveTo(16 * u, 0); ctx.lineTo(16 * u, 9 * u); ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#b03a2e'; ctx.fillRect(-10 * u, -8 * u, 20 * u, 24 * u);
    ctx.fillStyle = '#8a2a20'; ctx.fillRect(-3 * u, -16 * u, 6 * u, 8 * u);
    ctx.fillStyle = '#e8e2d0'; ctx.font = `${9 * u}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('OIL', 0, 8 * u);
  } else if (itemId === 'matches') {
    ctx.fillStyle = '#7a5c38'; ctx.fillRect(-14 * u, -6 * u, 28 * u, 14 * u);
    ctx.strokeStyle = '#e8b98d'; ctx.beginPath(); ctx.moveTo(-6 * u, -6 * u); ctx.lineTo(-10 * u, -16 * u); ctx.moveTo(4 * u, -6 * u); ctx.lineTo(6 * u, -17 * u); ctx.stroke();
    ctx.fillStyle = '#ff8c4c'; ctx.beginPath(); ctx.arc(-10 * u, -18 * u, 3.4 * u, 0, Math.PI * 2); ctx.arc(6 * u, -19 * u, 3.4 * u, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'wrench') {
    ctx.strokeStyle = '#c3ccd4'; ctx.lineWidth = 5 * u;
    ctx.beginPath(); ctx.arc(-9 * u, -9 * u, 8 * u, Math.PI * 0.15, Math.PI * 1.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4 * u, -4 * u); ctx.lineTo(14 * u, 14 * u); ctx.stroke();
    ctx.fillStyle = '#c3ccd4'; ctx.beginPath(); ctx.arc(14 * u, 14 * u, 3.4 * u, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'cloth') {
    ctx.fillStyle = '#d9e6ee';
    ctx.beginPath();
    ctx.moveTo(-15 * u, -10 * u); ctx.lineTo(15 * u, -10 * u); ctx.lineTo(15 * u, 12 * u); ctx.lineTo(-15 * u, 12 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7fa6bd'; ctx.lineWidth = 2 * u; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-15 * u, 0); ctx.lineTo(15 * u, 0); ctx.moveTo(-15 * u, 6 * u); ctx.lineTo(15 * u, 6 * u); ctx.stroke();
  } else if (itemId === 'flare') {
    ctx.strokeStyle = '#b08d3e'; ctx.beginPath(); ctx.moveTo(-14 * u, 10 * u); ctx.lineTo(8 * u, -10 * u); ctx.stroke();
    ctx.fillStyle = '#b03a2e'; ctx.beginPath(); ctx.arc(12 * u, -13 * u, 5 * u, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'letter') {
    ctx.fillStyle = '#e8e2d0'; ctx.fillRect(-15 * u, -10 * u, 30 * u, 20 * u);
    ctx.strokeStyle = '#9aa5b1'; ctx.strokeRect(-15 * u, -10 * u, 30 * u, 20 * u);
    ctx.beginPath(); ctx.moveTo(-15 * u, -10 * u); ctx.lineTo(0, 2 * u); ctx.lineTo(15 * u, -10 * u); ctx.stroke();
  }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  function text(value, x, y, size, color, align = 'left', font = FONT) {
    ctx.font = `${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function wrap(value, maxChars) {
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      if ((line + ' ' + w).trim().length > maxChars && line) { lines.push(line); line = w; }
      else line = (line + ' ' + w).trim();
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawHud(state, screen) {
    // Top bar: room name + ship distance
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, FIELD.width, 52);
    ctx.fillStyle = PALETTE.panelEdge; ctx.fillRect(0, 52, FIELD.width, 2);
    text(ROOMS[state.room].name, 20, 34, 22, PALETTE.ink);
    text('Ship to the rocks', 880, 22, 15, PALETTE.muted, 'right');
    ctx.fillStyle = '#232c3d'; ctx.fillRect(896, 12, 300, 14);
    const frac = state.ship / 100;
    ctx.fillStyle = frac > 0.45 ? PALETTE.accent : frac > 0.2 ? PALETTE.gold : PALETTE.warn;
    ctx.fillRect(896, 12, 300 * frac, 14);
    text(`${Math.ceil(state.ship)}%`, 1206, 25, 15, PALETTE.ink, 'left');
    text(screen === SCREEN_PAUSED ? 'Paused — P to resume · M mute' : 'Click: walk / use · Item + hotspot: combine · Arrows/WAD walk · P pause · M mute', 640, 42, 14, PALETTE.muted, 'center');
  }

  function drawInventory(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 636, FIELD.width, 84);
    ctx.fillStyle = PALETTE.panelEdge; ctx.fillRect(0, 636, FIELD.width, 2);
    text('INVENTORY', 20, 690, 16, PALETTE.muted);
    for (let i = 0; i < 8; i += 1) {
      const r = inventoryRect(i);
      ctx.fillStyle = '#141c2a'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 1; ctx.strokeRect(r.x, r.y, r.w, r.h);
      const item = state.inventory[i];
      if (item) {
        if (state.selected === item) { ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y, r.w, r.h); }
        drawItemIcon(ctx, item, r.x + 4, r.y + 4, r.w - 8);
      }
    }
    if (state.selected) text(`Using: ${ITEMS[state.selected].name} — click a hotspot (right-click to put away)`, 640, 632, 16, PALETTE.gold, 'center');
  }

  function drawDialogue(state, charsShown) {
    const d = state.dialogue;
    if (!d) return;
    const line = d.lines[d.index];
    ctx.fillStyle = 'rgba(10, 14, 24, 0.82)';
    ctx.fillRect(90, 528, 1100, 100);
    ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2; ctx.strokeRect(90, 528, 1100, 100);
    text(line.who, 120, 556, 19, PALETTE.gold);
    const shown = line.text.slice(0, charsShown);
    wrap(shown, 78).slice(0, 2).forEach((l, i) => text(l, 120, 584 + i * 25, 19, PALETTE.ink));
    if (charsShown >= line.text.length) {
      if (!(d.choices && d.index === d.lines.length - 1)) {
        text('▸ click', 1160, 618, 15, PALETTE.muted, 'right');
      }
    }
    if (d.choices && d.index === d.lines.length - 1 && charsShown >= line.text.length) {
      d.choices.forEach((c, i) => {
        const y = 356 + i * 38;
        ctx.fillStyle = 'rgba(10,14,24,0.85)'; ctx.fillRect(340, y, 600, 32);
        ctx.strokeStyle = PALETTE.panelEdge; ctx.strokeRect(340, y, 600, 32);
        text(c.label, 640, y + 22, 17, PALETTE.accent, 'center');
      });
    }
  }

  function drawHotspotHints(state, hoverId, t) {
    const room = ROOMS[state.room];
    for (const h of room.hotspots) {
      const cx = h.rect.x + h.rect.w / 2; const cy = h.rect.y + h.rect.h / 2;
      const pulse = 0.35 + 0.3 * Math.sin(t * 2.4 + cx * 0.01);
      ctx.fillStyle = h.id === hoverId ? 'rgba(232,182,76,0.95)' : `rgba(232,182,76,${pulse})`;
      ctx.beginPath(); ctx.arc(cx, cy, h.id === hoverId ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      if (h.id === hoverId) {
        ctx.strokeStyle = 'rgba(232,182,76,0.8)'; ctx.lineWidth = 2;
        ctx.strokeRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
      }
    }
  }

  function drawHoverLabel(label, mx, my) {
    if (!label) return;
    ctx.font = `17px ${FONT}`;
    const w = ctx.measureText(label).width + 22;
    const x = Math.min(Math.max(mx - w / 2, 6), FIELD.width - w - 6);
    const y = Math.max(my - 44, 60);
    ctx.fillStyle = 'rgba(10,14,24,0.9)'; ctx.fillRect(x, y, w, 30);
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, 30);
    text(label, x + w / 2, y + 21, 17, PALETTE.ink, 'center');
  }

  function drawPanel(title, lines, prompt) {
    ctx.fillStyle = 'rgba(6, 9, 15, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const w = 760; const h = 150 + lines.length * 30;
    const x = (FIELD.width - w) / 2; const y = (FIELD.height - h) / 2;
    ctx.fillStyle = PALETTE.panel; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
    text(title, FIELD.width / 2, y + 58, 34, PALETTE.gold, 'center');
    lines.forEach((l, i) => text(l, FIELD.width / 2, y + 102 + i * 30, 19, PALETTE.ink, 'center'));
    if (prompt) text(prompt, FIELD.width / 2, y + h - 26, 18, PALETTE.accent, 'center');
  }

  function draw(state, keeper, screen, ui, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    if (state.room === 'dock') drawDock(ctx, state, t);
    else if (state.room === 'yard') drawYard(ctx, state, t);
    else if (state.room === 'cottage') drawCottage(ctx, state, t);
    else drawLampRoom(ctx, state, t);

    if (screen === SCREEN_TITLE) {
      drawKeeper(ctx, { x: 640, y: 560, facing: 1, walking: false, walkPhase: 0 }, t);
      ctx.fillStyle = 'rgba(6,9,15,0.45)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      text('FOGBOUND', FIELD.width / 2, 190, 84, PALETTE.gold, 'center');
      text("The Keeper's Last Night", FIELD.width / 2, 240, 34, PALETTE.ink, 'center');
      text('A point-and-click adventure in four rooms — one ship, one dark lamp, four endings.', FIELD.width / 2, 292, 19, PALETTE.muted, 'center');
      const opts = ui.hasSave ? ['New Game', 'Continue'] : ['Begin the Night'];
      opts.forEach((o, i) => {
        const y = 360 + i * 58;
        ctx.fillStyle = 'rgba(10,14,24,0.88)'; ctx.fillRect(490, y, 300, 44);
        ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.strokeRect(490, y, 300, 44);
        text(o, FIELD.width / 2, y + 30, 22, PALETTE.ink, 'center');
      });
      text('Click to walk and examine · Click an item, then a hotspot, to use it · The ship will not wait forever', FIELD.width / 2, 620, 16, PALETTE.muted, 'center');
      if (ui.endingsSeen.length) text(`Endings found: ${ui.endingsSeen.join(' · ')}`, FIELD.width / 2, 652, 16, PALETTE.accent, 'center');
      return;
    }

    if (screen === SCREEN_OVER && state.ending) {
      drawKeeper(ctx, keeper, t);
      const lines = wrap(state.ending.text, 62);
      lines.push('', `Time: ${Math.floor(state.elapsed / 60)}:${String(Math.floor(state.elapsed % 60)).padStart(2, '0')} · Items carried: ${state.inventory.length} · Ship at ${Math.ceil(state.ship)}%`);
      drawPanel(state.ending.title, lines, 'Press Enter or click to play again');
      return;
    }

    drawKeeper(ctx, keeper, t);
    drawHotspotHints(state, ui.hoverId, t);
    drawHud(state, screen);
    drawInventory(state);
    if (ui.toast) {
      ctx.fillStyle = 'rgba(10,14,24,0.9)'; ctx.fillRect(340, 70, 600, 36);
      ctx.strokeStyle = PALETTE.panelEdge; ctx.strokeRect(340, 70, 600, 36);
      text(ui.toast, FIELD.width / 2, 94, 17, PALETTE.accent, 'center');
    }
    drawDialogue(state, ui.dialogueChars);
    if (screen === SCREEN_PAUSED) drawPanel('Paused', ['The fog waits with you.'], 'P to resume · S to save · Esc to title');
    else drawHoverLabel(ui.hoverLabel, ui.mx, ui.my);
  }

  return { draw, view };
}

export function titleOptionRect(index) {
  return { x: 490, y: 360 + index * 58, w: 300, h: 44 };
}
export function choiceRect(index) {
  return { x: 340, y: 356 + index * 38, w: 600, h: 32 };
}
