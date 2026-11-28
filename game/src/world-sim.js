// Core simulation: turkey physics, ovens, flying carving knives, stealth haybales, acorns, and particles.
import { GAME_GOAL_METERS, stageForDistance } from './stage-config.js';
import { createFarmerState, updateFarmerAI } from './farmer-pursuit.js';

export function createWorld(seed = 20261128) {
  let rngState = seed >>> 0;
  const rand = () => {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  };

  return {
    mode: 'title', // 'title' | 'playing' | 'caught' | 'escaped'
    rand,
    time: 0,
    distanceM: 0,
    score: 0,
    knivesDodged: 0,
    acornsCollected: 0,
    shake: 0,
    turkey: {
      x: 370,
      y: 430,
      vx: 0,
      vy: 0,
      feathers: 3,
      maxFeathers: 3,
      stamina: 100,
      dashTimer: 0,
      invulnTimer: 0,
      hiddenInCover: false,
      stride: 0,
    },
    farmer: createFarmerState(),
    ovens: [],
    knives: [],
    covers: [],
    pickups: [],
    feathersFx: [],
    nextOvenIn: 1.1,
    nextKnifeIn: 0.7,
    nextCoverIn: 1.8,
    nextPickupIn: 0.9,
  };
}

function burstFeathers(world, x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const ang = world.rand() * Math.PI * 2;
    const spd = 70 + world.rand() * 190;
    world.feathersFx.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 40,
      life: 0.55 + world.rand() * 0.35,
      color,
    });
  }
}

export function triggerFeatherDash(world, sound) {
  const t = world.turkey;
  if (world.mode !== 'playing' || t.stamina < 35 || t.dashTimer > 0) return false;
  t.stamina -= 35;
  t.dashTimer = 0.28;
  t.invulnTimer = Math.max(t.invulnTimer, 0.34);
  t.hiddenInCover = false;
  burstFeathers(world, t.x - 18, t.y, '#fbbf24', 10);
  if (sound) sound.playDash();
  return true;
}

export function stepWorld(world, input, sound, dt) {
  world.time += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 28);
  if (world.mode !== 'playing') return;

  const t = world.turkey;
  const stage = stageForDistance(world.distanceM);
  const runScrollSpeed = (t.dashTimer > 0 ? 470 : t.hiddenInCover ? 155 : 285) + stage.id * 22;

  // Player movement (WASD / Arrows / Mouse target assist)
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  if (input.pointerActive && mx === 0 && my === 0) {
    const dx = input.pointerX - t.x;
    const dy = input.pointerY - t.y;
    if (Math.hypot(dx, dy) > 18) {
      mx = dx / Math.hypot(dx, dy);
      my = dy / Math.hypot(dx, dy);
    }
  }
  const len = Math.hypot(mx, my) || 1;
  const moveSpd = t.dashTimer > 0 ? 520 : 305;
  t.vx = (mx / len) * (mx || my ? moveSpd : 0);
  t.vy = (my / len) * (mx || my ? moveSpd : 0);
  t.x = Math.max(230, Math.min(1120, t.x + t.vx * dt));
  t.y = Math.max(215, Math.min(655, t.y + t.vy * dt));
  t.stride += dt * (t.dashTimer > 0 ? 22 : 12);

  if (t.dashTimer > 0) t.dashTimer -= dt;
  if (t.invulnTimer > 0) t.invulnTimer -= dt;
  t.stamina = Math.min(100, t.stamina + dt * 21);

  world.distanceM += (runScrollSpeed / 19) * dt;
  world.score += Math.round(dt * 45);
  if (world.distanceM >= GAME_GOAL_METERS) {
    world.distanceM = GAME_GOAL_METERS;
    world.mode = 'escaped';
    world.score += t.feathers * 500;
    if (sound) sound.playWin();
    return;
  }

  // Spawn stealth cover (Haybales / Barrels / Crates)
  world.nextCoverIn -= dt;
  if (world.nextCoverIn <= 0) {
    world.nextCoverIn = 2.6 + world.rand() * 1.8;
    world.covers.push({
      x: 1340,
      y: 245 + world.rand() * 380,
      r: 42,
      label: stage.hideLabel,
    });
  }

  // Spawn blazing roasting ovens with open heat doors
  world.nextOvenIn -= dt;
  if (world.nextOvenIn <= 0) {
    world.nextOvenIn = (1.35 + world.rand() * 1.1) / stage.ovenRate;
    world.ovens.push({
      x: 1360,
      y: 240 + world.rand() * 390,
      w: 86,
      h: 76,
      heatPulse: world.rand() * 6.28,
    });
  }

  // Spawn spinning carving knives aimed across lanes
  world.nextKnifeIn -= dt;
  if (world.nextKnifeIn <= 0) {
    world.nextKnifeIn = (0.85 + world.rand() * 0.65) / stage.knifeRate;
    const yStart = 220 + world.rand() * 430;
    world.knives.push({
      x: 1340,
      y: yStart,
      vx: -(460 + stage.id * 55 + world.rand() * 90),
      vy: (t.y - yStart) * 0.32,
      rot: 0,
      counted: false,
    });
  }

  // Spawn golden corn & acorn pickups
  world.nextPickupIn -= dt;
  if (world.nextPickupIn <= 0) {
    world.nextPickupIn = 1.05 + world.rand() * 0.9;
    world.pickups.push({
      x: 1330,
      y: 235 + world.rand() * 400,
      kind: world.rand() > 0.3 ? 'corn' : 'herb',
    });
  }

  // Check stealth cover overlap
  t.hiddenInCover = false;
  for (let i = world.covers.length - 1; i >= 0; i--) {
    const c = world.covers[i];
    c.x -= runScrollSpeed * dt;
    if (Math.hypot(t.x - c.x, t.y - c.y) < c.r + 16 && t.dashTimer <= 0) {
      t.hiddenInCover = true;
    }
    if (c.x < -90) world.covers.splice(i, 1);
  }

  // Update ovens & damage check
  for (let i = world.ovens.length - 1; i >= 0; i--) {
    const o = world.ovens[i];
    o.x -= runScrollSpeed * dt;
    o.heatPulse += dt * 7;
    if (t.invulnTimer <= 0 && Math.abs(t.x - o.x) < o.w * 0.52 && Math.abs(t.y - o.y) < o.h * 0.52) {
      damageTurkey(world, sound, '#ef4444');
    }
    if (o.x < -120) world.ovens.splice(i, 1);
  }

  // Update carving knives
  for (let i = world.knives.length - 1; i >= 0; i--) {
    const k = world.knives[i];
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.rot += dt * 15;
    if (!k.counted && k.x < t.x - 36) {
      k.counted = true;
      world.knivesDodged++;
      world.score += 25;
    }
    if (t.invulnTimer <= 0 && !t.hiddenInCover && Math.hypot(t.x - k.x, t.y - k.y) < 30) {
      damageTurkey(world, sound, '#f97316');
      world.knives.splice(i, 1);
      continue;
    }
    if (k.x < -80 || k.y < 160 || k.y > 710) world.knives.splice(i, 1);
  }

  // Update pickups
  for (let i = world.pickups.length - 1; i >= 0; i--) {
    const p = world.pickups[i];
    p.x -= runScrollSpeed * dt;
    if (Math.hypot(t.x - p.x, t.y - p.y) < 34) {
      world.acornsCollected++;
      world.score += p.kind === 'corn' ? 120 : 180;
      t.stamina = Math.min(100, t.stamina + 24);
      burstFeathers(world, p.x, p.y, '#facc15', 7);
      if (sound) sound.playPickup();
      world.pickups.splice(i, 1);
      continue;
    }
    if (p.x < -60) world.pickups.splice(i, 1);
  }

  // Update Farmer Jed pursuit & grab check
  updateFarmerAI(world.farmer, t, stage, dt);
  if (t.invulnTimer <= 0 && !t.hiddenInCover && Math.hypot(t.x - world.farmer.x, t.y - world.farmer.y) < 46) {
    damageTurkey(world, sound, '#dc2626');
    t.x = Math.min(1080, t.x + 120);
  }

  // Update feather particles
  for (let i = world.feathersFx.length - 1; i >= 0; i--) {
    const fx = world.feathersFx[i];
    fx.x += fx.vx * dt;
    fx.y += fx.vy * dt;
    fx.vy += 260 * dt;
    fx.life -= dt;
    if (fx.life <= 0) world.feathersFx.splice(i, 1);
  }
}

function damageTurkey(world, sound, color) {
  const t = world.turkey;
  t.feathers -= 1;
  t.invulnTimer = 1.15;
  world.shake = 12;
  burstFeathers(world, t.x, t.y, color, 18);
  if (sound) sound.playHit();
  if (t.feathers <= 0) {
    world.mode = 'caught';
  }
}

export function applyPresetScene(world, sceneName) {
  if (sceneName === 'title') {
    world.mode = 'title';
    return;
  }
  world.mode = 'playing';
  if (sceneName === 'play') {
    world.distanceM = 148;
    world.score = 2840;
    world.knivesDodged = 14;
    world.acornsCollected = 9;
    world.turkey.x = 470;
    world.turkey.y = 420;
    world.turkey.stamina = 82;
    world.farmer.x = 175;
    world.farmer.y = 445;
    world.farmer.alertLevel = 0.88;
    world.farmer.barkText = 'COME BACK HERE, DINNER!';
    world.farmer.barkTimer = 5;
    world.covers = [{ x: 640, y: 310, r: 44, label: 'Haybale' }, { x: 980, y: 540, r: 44, label: 'Haybale' }];
    world.ovens = [{ x: 830, y: 455, w: 88, h: 78, heatPulse: 1.2 }, { x: 1120, y: 295, w: 88, h: 78, heatPulse: 2.5 }];
    world.knives = [
      { x: 690, y: 390, vx: -500, vy: 15, rot: 0.8, counted: false },
      { x: 950, y: 495, vx: -520, vy: -25, rot: 2.1, counted: false },
    ];
    world.pickups = [{ x: 560, y: 350, kind: 'corn' }, { x: 890, y: 380, kind: 'herb' }];
  } else if (sceneName === 'kitchen') {
    world.distanceM = 468;
    world.score = 8920;
    world.knivesDodged = 47;
    world.acornsCollected = 24;
    world.turkey.x = 560;
    world.turkey.y = 365;
    world.turkey.feathers = 2;
    world.turkey.dashTimer = 0.2;
    world.turkey.stamina = 64;
    world.farmer.x = 225;
    world.farmer.y = 395;
    world.farmer.alertLevel = 0.96;
    world.farmer.barkText = 'OVEN IS PREHEATED TO 425°F!';
    world.farmer.barkTimer = 5;
    world.covers = [{ x: 760, y: 555, r: 44, label: 'Pantry Crate' }];
    world.ovens = [
      { x: 735, y: 335, w: 90, h: 80, heatPulse: 0.9 },
      { x: 1030, y: 475, w: 90, h: 80, heatPulse: 2.2 },
    ];
    world.knives = [
      { x: 655, y: 430, vx: -580, vy: -30, rot: 1.4, counted: false },
      { x: 870, y: 300, vx: -600, vy: 40, rot: 3.0, counted: false },
      { x: 1090, y: 390, vx: -610, vy: 0, rot: 0.4, counted: false },
    ];
    world.pickups = [{ x: 820, y: 420, kind: 'corn' }];
    burstFeathers(world, 525, 365, '#fbbf24', 14);
  } else if (sceneName === 'escaped') {
    world.distanceM = 600;
    world.score = 13450;
    world.knivesDodged = 68;
    world.acornsCollected = 33;
    world.turkey.feathers = 2;
    world.mode = 'escaped';
  }
}
