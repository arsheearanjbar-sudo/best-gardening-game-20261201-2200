// Sunpetal Acres — everything the player sees, drawn on one canvas.
// The beds are the hero: the side panel stays tidy and narrow so the
// garden fills the screen. Plants are drawn per crop and per stage so
// every crop is recognisable from sprout to ripe.
import { BED_COUNT, BEDS_COLS, BEDS_ROWS, CANVAS_H, CANVAS_W, CROPS, CROP_ORDER, SEASON_DAYS, SEASON_NAME, WEEK_FAVOURITE } from './config.js';
import { bedStage, bedIsRipe } from './state.js';
import { currentWeek, isFavourite, weekFavourite } from './plants.js';

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: CANVAS_W, h: 64 },
  garden: { x: 24, y: 84, w: 776, h: 560 },
  panel: { x: 824, y: 84, w: 432, h: 560 },
  messageBar: { x: 24, y: 660, w: 1232, h: 56 },
  helpBar: { x: 24, y: 724, w: 1232, h: 56 },
};

export function bedRect(index) {
  const g = LAYOUT.garden;
  const gapX = 16, gapY = 16;
  const w = (g.w - gapX * (BEDS_COLS - 1)) / BEDS_COLS;
  const h = (g.h - gapY * (BEDS_ROWS - 1)) / BEDS_ROWS;
  const col = index % BEDS_COLS;
  const row = Math.floor(index / BEDS_COLS);
  return { x: g.x + col * (w + gapX), y: g.y + row * (h + gapY), w, h };
}

export function panelSections() {
  const p = LAYOUT.panel;
  return {
    tools: { x: p.x, y: p.y, w: p.w, h: 66 },
    seeds: { x: p.x, y: p.y + 72, w: p.w, h: 196 },
    harvest: { x: p.x, y: p.y + 276, w: p.w, h: 132 },
    calendar: { x: p.x, y: p.y + 416, w: p.w, h: 144 },
  };
}

export function toolButtons() {
  const t = panelSections().tools;
  const w = (t.w - 16) / 3;
  return [
    { id: 'water', label: 'Watering Can', x: t.x, y: t.y + 18, w, h: t.h - 18 },
    { id: 'plant', label: 'Plant Seeds', x: t.x + w + 8, y: t.y + 18, w, h: t.h - 18 },
    { id: 'harvest', label: 'Harvest', x: t.x + 2 * (w + 8), y: t.y + 18, w, h: t.h - 18 },
  ];
}

export function seedRows(state) {
  const s = panelSections().seeds;
  return CROP_ORDER.map((id, i) => ({
    id, x: s.x, y: s.y + 34 + i * 31, w: s.w, h: 28,
  }));
}

export function harvestRows(state) {
  const s = panelSections().harvest;
  return CROP_ORDER.map((id, i) => ({
    id, x: s.x, y: s.y + 26 + i * 20, w: s.w, h: 18,
  }));
}

export function endDayButton() {
  return { x: CANVAS_W - 248, y: 664, w: 224, h: 48 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.32, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn for its crop and growth stage, rooted at (x, y)
// where y is the soil line. Scale keeps every crop readable.
export function drawPlant(ctx, cropId, stage, x, y, scale) {
  const crop = CROPS[cropId];
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  if (stage === 0) {
    ctx.strokeStyle = crop.sprout;
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-3 * s, -8 * s, -6 * s, -12 * s);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(3 * s, -8 * s, 7 * s, -11 * s);
    ctx.stroke();
    leaf(ctx, -6 * s, -12 * s, 8 * s, -0.7, crop.sprout);
    leaf(ctx, 7 * s, -11 * s, 8 * s, 0.7, crop.sprout);
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16 * s); ctx.stroke();
    leaf(ctx, 0, -14 * s, 14 * s, -0.9, crop.leaf);
    leaf(ctx, 0, -12 * s, 14 * s, 0.9, crop.leaf);
    leaf(ctx, 0, -18 * s, 12 * s, -0.3, crop.sprout);
    leaf(ctx, 0, -18 * s, 12 * s, 0.3, crop.sprout);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -24 * s); ctx.stroke();
    for (const a of [-1.1, -0.5, 0.5, 1.1]) leaf(ctx, 0, -20 * s, 18 * s, a, crop.leaf);
    leaf(ctx, -8 * s, -26 * s, 12 * s, -0.6, crop.sprout);
    leaf(ctx, 8 * s, -26 * s, 12 * s, 0.6, crop.sprout);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(-6 * s, -24 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7 * s, -22 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
  } else {
    // Ripe: a full bush with the crop's fruit showing, plus a sparkle.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26 * s); ctx.stroke();
    for (const a of [-1.2, -0.7, -0.2, 0.3, 0.8, 1.2]) leaf(ctx, 0, -22 * s, 20 * s, a, crop.leaf);
    ctx.fillStyle = crop.fruit;
    const fruits = [[-11, -20, 6], [9, -24, 6.5], [0, -30, 6], [-4, -14, 5], [12, -14, 5]];
    for (const [fx, fy, fr] of fruits) {
      ctx.beginPath(); ctx.arc(fx * s, fy * s, fr * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc((fx - 2) * s, (fy - 2) * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
    ctx.fillStyle = '#fff7ae';
    ctx.font = `${Math.round(13 * s)}px sans-serif`;
    ctx.fillText('✦', 16 * s, -32 * s);
  }
  ctx.restore();
}

// The watering can, drawn at the cursor while the water tool is in hand.
export function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f7fb8';
  roundRect(ctx, -16, -12, 34, 24, 6); ctx.fill();
  ctx.fillStyle = '#2f6394';
  ctx.fillRect(-16, -12, 34, 6);
  ctx.strokeStyle = '#2f6394';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(34, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -4); ctx.quadraticCurveTo(-30, -8, -28, 6); ctx.stroke();
  ctx.fillStyle = '#7fb8dd';
  ctx.beginPath(); ctx.arc(34, 4, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBed(ctx, state, index) {
  const r = bedRect(index);
  const bed = state.beds[index];
  const hovered = state.hoverBed === index;
  ctx.save();
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = bed.watered > 0 ? '#5d3d22' : '#8a6136';
  ctx.fill();
  if (hovered) { ctx.strokeStyle = '#fff7ae'; ctx.lineWidth = 3; ctx.stroke(); }
  // Furrows.
  ctx.strokeStyle = bed.watered > 0 ? '#4a2f1a' : '#6f4a26';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    const y = r.y + (r.h / 4) * i;
    ctx.beginPath(); ctx.moveTo(r.x + 10, y); ctx.lineTo(r.x + r.w - 10, y); ctx.stroke();
  }
  // Water sheen on damp beds.
  if (bed.watered > 0) {
    ctx.fillStyle = 'rgba(90,160,220,0.35)';
    for (const [dx, dy] of [[0.2, 0.3], [0.5, 0.55], [0.75, 0.35], [0.35, 0.75]]) {
      ctx.beginPath(); ctx.ellipse(r.x + r.w * dx, r.y + r.h * dy, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (bed.crop !== null) {
    const stage = bedStage(bed);
    const cx = r.x + r.w / 2;
    const soilY = r.y + r.h - 26;
    drawPlant(ctx, bed.crop, stage, cx - 34, soilY, 1.0);
    drawPlant(ctx, bed.crop, stage, cx + 34, soilY, 0.9);
    drawPlant(ctx, bed.crop, stage, cx, soilY - 4, 1.1);
    if (bedIsRipe(bed)) {
      ctx.fillStyle = '#fff7ae';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY!', cx, r.y + 20);
      ctx.textAlign = 'left';
    }
    const crop = CROPS[bed.crop];
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${crop.name} · day ${bed.age}/${crop.days}`, cx, r.y + r.h - 8);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = 'italic 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

function drawTopBar(ctx, state) {
  const t = LAYOUT.topBar;
  ctx.fillStyle = '#2e5d33';
  ctx.fillRect(t.x, t.y, t.w, t.h);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('🌻 Sunpetal Acres', 24, 40);
  ctx.font = '16px sans-serif';
  const week = currentWeek(state.day);
  ctx.fillText(`Day ${Math.min(state.day, SEASON_DAYS)} / ${SEASON_DAYS} · ${SEASON_NAME} · Week ${week}`, 330, 39);
  const weatherIcon = state.weather === 'rainy' ? '🌧 Rainy' : state.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
  ctx.fillText(weatherIcon, 700, 39);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`🪙 ${state.coins} coins`, 900, 40);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Harvested: ${state.totalHarvested} · Earned: ${state.totalEarned}`, 1060, 39);
}

function drawTools(ctx, state) {
  const sec = panelSections().tools;
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('TOOLS — click a bed to use the one in hand', sec.x, sec.y + 12);
  for (const b of toolButtons()) {
    const active = state.tool === b.id;
    ctx.fillStyle = active ? '#ffd94d' : '#e8dfc8';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    if (active) { ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = '#2e3a24';
    ctx.textAlign = 'center';
    if (b.id === 'water') {
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + 18);
      drawWateringCan(ctx, b.x + 34, b.y + 36, 0.45, 0.25);
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`water left: ${state.canWater}`, b.x + 56, b.y + 40);
    } else {
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + 30);
    }
    ctx.textAlign = 'left';
  }
}

function drawSeeds(ctx, state) {
  const sec = panelSections().seeds;
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SEED POUCH — click a row to pick it, BUY for more', sec.x, sec.y + 12);
  for (const row of seedRows(state)) {
    const crop = CROPS[row.id];
    const picked = state.selectedSeed === row.id;
    const fav = isFavourite(row.id, state.day);
    ctx.fillStyle = picked ? '#fff3c4' : '#f4eedd';
    roundRect(ctx, row.x, row.y, row.w, row.h, 6); ctx.fill();
    if (picked) { ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(row.x + 14, row.y + 14, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e3a24';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`${crop.name}  [${crop.key}]`, row.x + 28, row.y + 17);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = fav ? '#b3541e' : '#6b7a5e';
    ctx.fillText(fav ? '★ in-season ×2' : `${crop.days} days`, row.x + 150, row.y + 17);
    ctx.fillStyle = '#2e3a24';
    ctx.fillText(`seeds: ${state.seeds[row.id]}`, row.x + 264, row.y + 17);
    ctx.fillStyle = '#3f7fb8';
    roundRect(ctx, row.x + row.w - 78, row.y + 3, 72, 22, 5); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`BUY ${crop.seedCost}🪙`, row.x + row.w - 72, row.y + 18);
  }
}

function drawHarvest(ctx, state) {
  const sec = panelSections().harvest;
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('HARVEST BASKET — click SELL to turn crops into coins', sec.x, sec.y + 12);
  for (const row of harvestRows(state)) {
    const crop = CROPS[row.id];
    ctx.fillStyle = '#f4eedd';
    roundRect(ctx, row.x, row.y, row.w, row.h, 5); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(row.x + 10, row.y + 9, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e3a24';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${crop.name}: ${state.harvest[row.id]}`, row.x + 22, row.y + 13);
    ctx.fillStyle = '#3a7d44';
    ctx.fillText(`sells ${crop.sellPrice}🪙 each`, row.x + 170, row.y + 13);
    if (state.harvest[row.id] > 0) {
      ctx.fillStyle = '#3a7d44';
      roundRect(ctx, row.x + row.w - 78, row.y + 1, 72, 16, 4); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(`SELL ${state.harvest[row.id] * crop.sellPrice}🪙`, row.x + row.w - 72, row.y + 13);
    }
  }
}

function drawCalendar(ctx, state) {
  const sec = panelSections().calendar;
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText("SEASON CALENDAR — the week's favourite pays double", sec.x, sec.y + 12);
  const cell = 25, gap = 3;
  const startX = sec.x + 8;
  const startY = sec.y + 30;
  ctx.font = '11px sans-serif';
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = startX + col * (cell + gap);
    const y = startY + row * (cell + gap);
    const isToday = d === Math.min(state.day, SEASON_DAYS);
    const isPast = d < state.day;
    const fav = CROPS[weekFavourite(d)];
    ctx.fillStyle = isToday ? '#ffd94d' : isPast ? '#c9bd9a' : '#f4eedd';
    roundRect(ctx, x, y, cell, cell, 4); ctx.fill();
    if (isToday) { ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = '#2e3a24';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cell / 2, y + 11);
    ctx.fillStyle = fav.fruit;
    ctx.beginPath(); ctx.arc(x + cell / 2, y + 19, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'left';
  }
  const legendX = startX + 7 * (cell + gap) + 12;
  ctx.fillStyle = '#2e3a24';
  ctx.font = '12px sans-serif';
  ctx.fillText('Week favourites:', legendX, startY + 12);
  for (let w = 0; w < 4; w++) {
    const fav = CROPS[WEEK_FAVOURITE[w]];
    ctx.fillStyle = fav.fruit;
    ctx.beginPath(); ctx.arc(legendX + 8, startY + 28 + w * 20, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e3a24';
    ctx.fillText(`W${w + 1} ${fav.name}`, legendX + 18, startY + 32 + w * 20);
  }
}

function drawMessageBar(ctx, state) {
  const m = LAYOUT.messageBar;
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, m.x, m.y, m.w, m.h, 10); ctx.fill();
  ctx.fillStyle = '#2e3a24';
  ctx.font = '16px sans-serif';
  ctx.fillText(state.message, m.x + 16, m.y + 34);
  const b = endDayButton();
  ctx.fillStyle = state.seasonDone ? '#8a8a8a' : '#3a7d44';
  roundRect(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.seasonDone ? 'Season over — press R' : '☀ End Day  [Space]', b.x + b.w / 2, b.y + 31);
  ctx.textAlign = 'left';
}

function drawHelpBar(ctx) {
  const h = LAYOUT.helpBar;
  ctx.fillStyle = '#e9e2c9';
  roundRect(ctx, h.x, h.y, h.w, h.h, 10); ctx.fill();
  ctx.fillStyle = '#4a5a3e';
  ctx.font = '14px sans-serif';
  ctx.fillText(
    'How to play:  1–5 pick a seed · click a bed to plant or water · ripe crops glow READY — click to harvest · water carries 2 days · rain waters every bed · M mutes · R restarts the season',
    h.x + 16, h.y + 34,
  );
}

function drawSeasonEnd(ctx, state) {
  if (!state.seasonDone) return;
  ctx.fillStyle = 'rgba(20,40,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, 340, 260, 600, 280, 16); ctx.fill();
  ctx.fillStyle = '#2e5d33';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌻 Season Complete! 🌻', CANVAS_W / 2, 320);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#2e3a24';
  ctx.fillText(`You harvested ${state.totalHarvested} crops`, CANVAS_W / 2, 380);
  ctx.fillText(`and earned ${state.totalEarned} coins in ${SEASON_DAYS} days.`, CANVAS_W / 2, 412);
  ctx.fillText('Press R to start a fresh season.', CANVAS_W / 2, 462);
  ctx.textAlign = 'left';
}

// The whole frame: sky, lawn, beds, panel, bars, and the can in hand.
export function render(ctx, state, ui) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#bfe3f0');
  sky.addColorStop(0.12, '#d8ecd8');
  sky.addColorStop(1, '#8fbf6f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // A few drifting clouds and the sun.
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(1120, 40, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[180, 26, 1], [520, 18, 0.8], [900, 30, 0.9]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 20 * s, cy + 4, 24 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lawn panel behind the beds.
  drawTopBar(ctx, state);
  ctx.fillStyle = '#6da34f';
  roundRect(ctx, LAYOUT.garden.x - 8, LAYOUT.garden.y - 8, LAYOUT.garden.w + 16, LAYOUT.garden.h + 16, 14);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('THE GARDEN — 12 beds', LAYOUT.garden.x, LAYOUT.garden.y - 22);
  for (let i = 0; i < BED_COUNT; i++) drawBed(ctx, state, i);
  // Side panel.
  ctx.fillStyle = '#7c9a5e';
  roundRect(ctx, LAYOUT.panel.x - 8, LAYOUT.panel.y - 8, LAYOUT.panel.w + 16, LAYOUT.panel.h + 16, 14);
  ctx.fill();
  drawTools(ctx, state);
  drawSeeds(ctx, state);
  drawHarvest(ctx, state);
  drawCalendar(ctx, state);
  drawMessageBar(ctx, state);
  drawHelpBar(ctx);
  drawSeasonEnd(ctx, state);
  // The watering can in hand follows the cursor over the garden.
  if (ui && ui.mouseInGarden && state.tool === 'water' && !state.seasonDone) {
    drawWateringCan(ctx, ui.mouseX, ui.mouseY - 6, 0.9, 0.3);
    if (ui.mouseDown) {
      ctx.fillStyle = 'rgba(90,160,220,0.8)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(ui.mouseX + 26 + i * 4, ui.mouseY + 14 + i * 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
