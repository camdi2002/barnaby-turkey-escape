// Entrypoint wiring keyboard + mouse input, WebAudio synth, and fixed-step simulation loop.
import { SoundSynth } from './sound-synth.js';
import { applyPresetScene, createWorld, stepWorld, triggerFeatherDash } from './world-sim.js';
import { renderWorld } from './canvas-renderer.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const sound = new SoundSynth();
let world = createWorld(20261128);

const input = {
  up: false,
  down: false,
  left: false,
  right: false,
  pointerActive: false,
  pointerX: 400,
  pointerY: 420,
};

function startOrRestartRun() {
  sound.unlock();
  world = createWorld((Date.now() & 0xffffffff) >>> 0);
  world.mode = 'playing';
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w' || e.key === 'ArrowUp') input.up = true;
  if (k === 's' || e.key === 'ArrowDown') input.down = true;
  if (k === 'a' || e.key === 'ArrowLeft') input.left = true;
  if (k === 'd' || e.key === 'ArrowRight') input.right = true;
  if (e.key === ' ' || e.key === 'Shift') {
    e.preventDefault();
    if (world.mode === 'playing') triggerFeatherDash(world, sound);
    else startOrRestartRun();
  }
  if (e.key === 'Enter' && world.mode !== 'playing') startOrRestartRun();
  if (k === 'r' && (world.mode === 'caught' || world.mode === 'escaped')) startOrRestartRun();
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w' || e.key === 'ArrowUp') input.up = false;
  if (k === 's' || e.key === 'ArrowDown') input.down = false;
  if (k === 'a' || e.key === 'ArrowLeft') input.left = false;
  if (k === 'd' || e.key === 'ArrowRight') input.right = false;
});

function syncPointer(e) {
  const rect = canvas.getBoundingClientRect();
  input.pointerX = ((e.clientX - rect.left) / rect.width) * canvas.width;
  input.pointerY = ((e.clientY - rect.top) / rect.height) * canvas.height;
}

canvas.addEventListener('mousemove', (e) => {
  syncPointer(e);
});

canvas.addEventListener('mousedown', (e) => {
  syncPointer(e);
  input.pointerActive = true;
  if (world.mode !== 'playing') startOrRestartRun();
  else triggerFeatherDash(world, sound);
});

window.addEventListener('mouseup', () => {
  input.pointerActive = false;
});

const params = new URLSearchParams(window.location.search);
const preset = params.get('scene');
if (preset) {
  applyPresetScene(world, preset);
}

let prevTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - prevTs) / 1000));
  prevTs = ts;
  if (!preset) {
    stepWorld(world, input, sound, dt);
  }
  renderWorld(ctx, world);
  requestAnimationFrame(frame);
}
renderWorld(ctx, world);
requestAnimationFrame(frame);
