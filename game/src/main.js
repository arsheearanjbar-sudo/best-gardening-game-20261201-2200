// Sunpetal Acres — the game loop: canvas setup, the frame, the mouse
// and keyboard wires, and the ?shot= scenes used for screenshots.
// A gardening game in a desktop browser: plant, water, harvest, sell,
// and end the day — over a 28-day season where each week favours a crop.
import { CANVAS_H, CANVAS_W } from './config.js';
import { createFreshState } from './state.js';
import { GardenAudio } from './audio.js';
import { bedAt, handleClick, handleKey, mouseInGarden } from './input.js';
import { bedRect, render } from './render.js';
import { seededRandom, stateForShot } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');

let state = shot ? stateForShot(shot, seed) || createFreshState() : createFreshState();
const audio = new GardenAudio();
const random = seededRandom(seed * 7919 + 13);

// The cursor state the renderer needs for the watering can in hand.
const ui = { mouseX: 0, mouseY: 0, mouseInGarden: false, mouseDown: false };

// In a screenshot scene the watering can is shown in hand over the first
// bed, so the still frame shows the tool being used.
if (shot) {
  const firstBed = bedRect(0);
  ui.mouseX = firstBed.x + firstBed.w / 2;
  ui.mouseY = firstBed.y + firstBed.h / 2;
  ui.mouseInGarden = true;
  state.hoverBed = 0;
}

function playSound(kind) {
  if (!kind) return;
  if (!audio.ensure()) return;
  if (kind === 'plant') audio.plant();
  else if (kind === 'water') audio.water();
  else if (kind === 'harvest') audio.harvest();
  else if (kind === 'coin') audio.coin();
  else if (kind === 'newDay') audio.newDay();
  else if (kind === 'error') audio.error();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (CANVAS_W / rect.width),
    y: (event.clientY - rect.top) * (CANVAS_H / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  ui.mouseX = p.x;
  ui.mouseY = p.y;
  ui.mouseInGarden = mouseInGarden(p.x, p.y);
  state.hoverBed = bedAt(p.x, p.y);
});

canvas.addEventListener('mousedown', (event) => {
  const p = canvasPoint(event);
  ui.mouseDown = true;
  ui.mouseX = p.x;
  ui.mouseY = p.y;
  audio.ensure();
  audio.startMusic();
  playSound(handleClick(state, audio, p.x, p.y, random));
});

window.addEventListener('mouseup', () => { ui.mouseDown = false; });
canvas.addEventListener('mouseleave', () => { ui.mouseInGarden = false; state.hoverBed = -1; });

window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  audio.ensure();
  audio.startMusic();
  playSound(handleKey(state, audio, event.key, random));
});

// One frame: the message line is also the screen-reader status.
let lastMessage = '';
function frame() {
  render(ctx, state, ui);
  if (state.message !== lastMessage) {
    statusLine.textContent = state.message;
    lastMessage = state.message;
  }
  window.requestAnimationFrame(frame);
}

canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
frame();
