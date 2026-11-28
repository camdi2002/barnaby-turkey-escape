// Original Thanksgiving autumn canvas art: Barnaby the Turkey, Farmer Jed, Blazing Ovens, Carving Knives, HUD, and overlays.
import { GAME_GOAL_METERS, stageForDistance } from './stage-config.js';

function drawTurkey(ctx, x, y, stride, dashing, hidden, invuln) {
  ctx.save();
  ctx.translate(x, y);
  if (hidden) ctx.globalAlpha = 0.55;
  if (invuln > 0 && Math.floor(invuln * 16) % 2 === 1) ctx.globalAlpha = 0.45;

  // Tail plumage fan (autumn crimson, amber, gold)
  const fanColors = ['#b91c1c', '#ea580c', '#f59e0b', '#ca8a04', '#dc2626'];
  for (let i = -3; i <= 3; i++) {
    ctx.save();
    ctx.rotate(-0.55 + i * 0.22 + Math.sin(stride) * 0.05);
    ctx.fillStyle = fanColors[Math.abs(i) % fanColors.length];
    ctx.beginPath();
    ctx.ellipse(-22, 0, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Dash speed aura
  if (dashing) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Running legs
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  const legA = Math.sin(stride) * 9;
  ctx.beginPath();
  ctx.moveTo(-4, 16); ctx.lineTo(-8 + legA, 29);
  ctx.moveTo(6, 16); ctx.lineTo(10 - legA, 29);
  ctx.stroke();

  // Plump body & wing
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.ellipse(0, 2, 23, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#9a3412';
  ctx.beginPath();
  ctx.ellipse(-2, 4, 13, 9, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Neck, head, beak, red wattle, and pilgrim scarf
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.arc(19, -12, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(28, -14); ctx.lineTo(40, -10); ctx.lineTo(28, -6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(26, -4, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(22, -14, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(23.5, -14, 2, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

function drawFarmer(ctx, farmer) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);

  // Vision / chase cone
  const grad = ctx.createRadialGradient(15, 0, 8, 130, 0, 180);
  grad.addColorStop(0, farmer.alertLevel > 0.5 ? 'rgba(239,68,68,0.26)' : 'rgba(250,204,21,0.18)');
  grad.addColorStop(1, 'rgba(239,68,68,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(210, -75);
  ctx.lineTo(210, 75);
  ctx.closePath();
  ctx.fill();

  // Overalls & plaid shirt
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(-18, -8, 36, 36);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-20, -20, 40, 18);

  // Head & straw chef/farmer hat
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath(); ctx.arc(0, -30, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-22, -43, 44, 7);
  ctx.fillRect(-13, -55, 26, 13);

  // Swinging cleaver / net arm
  ctx.save();
  ctx.translate(16, -12);
  ctx.rotate(Math.sin(farmer.swingPhase) * 0.55);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, -3, 18, 6);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(16, -11, 22, 14);
  ctx.restore();

  // Comic bark bubble
  if (farmer.barkTimer > 0) {
    ctx.font = 'bold 12px sans-serif';
    const w = ctx.measureText(farmer.barkText).width + 18;
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(-15, -82, w, 24);
    ctx.strokeStyle = '#92400e';
    ctx.strokeRect(-15, -82, w, 24);
    ctx.fillStyle = '#7c2d12';
    ctx.fillText(farmer.barkText, -6, -66);
  }
  ctx.restore();
}

function drawOven(ctx, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  // Cast-iron roasting oven body
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-o.w / 2, -o.h / 2, o.w, o.h);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h);

  // Blazing orange furnace window
  const glow = 0.72 + Math.sin(o.heatPulse) * 0.25;
  ctx.fillStyle = `rgba(249, 115, 22, ${glow})`;
  ctx.fillRect(-o.w / 2 + 10, -o.h / 2 + 16, o.w - 20, o.h - 26);
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('450°F OVEN', 0, -o.h / 2 + 12);
  ctx.restore();
}

function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.rot);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(8, -4, 16, 8);
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.moveTo(8, -7);
  ctx.lineTo(-26, 0);
  ctx.lineTo(8, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderWorld(ctx, world) {
  const W = 1280, H = 720;
  const stage = stageForDistance(world.distanceM);

  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }

  // Backdrop wall / autumn sky & kitchen tiles
  ctx.fillStyle = stage.wallColor;
  ctx.fillRect(0, 0, W, 185);
  ctx.fillStyle = stage.groundMain;
  ctx.fillRect(0, 185, W, H - 185);

  // Scrolling floorboards / farm lanes
  const scrollX = (world.distanceM * 26) % 120;
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (let y = 220; y < H; y += 90) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let x = -scrollX; x < W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 185); ctx.lineTo(x - 35, H); ctx.stroke();
  }

  // Decorative background windows / autumn trees / kitchen stove hoods
  for (let i = 0; i < 5; i++) {
    const wx = ((i * 290 - (world.distanceM * 14) % 290) + 1450) % 1450 - 90;
    ctx.fillStyle = stage.id === 3 ? '#7f1d1d' : '#d97706';
    ctx.fillRect(wx, 42, 110, 95);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, 42, 110, 95);
  }

  // Stealth covers
  for (const c of world.covers) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.fillStyle = stage.id === 1 ? '#eab308' : '#a16207';
    ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE: ' + c.label.toUpperCase(), 0, 4);
    ctx.restore();
  }

  // Pickups
  for (const p of world.pickups) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.kind === 'corn' ? '#facc15' : '#4ade80';
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.kind === 'corn' ? 'CORN' : 'SAGE', 0, 4);
    ctx.restore();
  }

  for (const o of world.ovens) drawOven(ctx, o);
  for (const k of world.knives) drawKnife(ctx, k);

  drawFarmer(ctx, world.farmer);
  drawTurkey(
    ctx,
    world.turkey.x,
    world.turkey.y,
    world.turkey.stride,
    world.turkey.dashTimer > 0,
    world.turkey.hiddenInCover,
    world.turkey.invulnTimer
  );

  for (const fx of world.feathersFx) {
    ctx.fillStyle = fx.color;
    ctx.beginPath(); ctx.ellipse(fx.x, fx.y, 7, 3.5, fx.life * 4, 0, Math.PI * 2); ctx.fill();
  }

  // Top HUD Bar
  ctx.fillStyle = 'rgba(15, 10, 7, 0.88)';
  ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(stage.name, 22, 26);

  // Escape progress bar
  const pct = Math.min(1, world.distanceM / GAME_GOAL_METERS);
  ctx.fillStyle = '#334155';
  ctx.fillRect(22, 36, 320, 14);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(22, 36, 320 * pct, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(`ESCAPE: ${Math.floor(world.distanceM)}m / ${GAME_GOAL_METERS}m`, 354, 48);

  // Score, Lives, Dash Stamina, Stealth status
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`SCORE: ${world.score.toLocaleString()}`, 560, 38);

  ctx.fillStyle = '#ef4444';
  ctx.fillText(`LIVES: ${'♥ '.repeat(Math.max(0, world.turkey.feathers))}${'♡ '.repeat(3 - Math.max(0, world.turkey.feathers))}`, 785, 38);

  // Stamina bar + Stealth badge
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(1010, 16, 150, 14);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(1010, 16, 1.5 * world.turkey.stamina, 14);
  ctx.fillStyle = world.turkey.hiddenInCover ? '#4ade80' : '#fde047';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(world.turkey.hiddenInCover ? 'STEALTH HIDDEN!' : 'SPACE / CLICK: FEATHER DASH', 1010, 47);

  // Overlays for Title / Caught / Escaped
  if (world.mode === 'title') {
    ctx.fillStyle = 'rgba(17, 10, 6, 0.80)';
    ctx.fillRect(190, 115, 900, 490);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.strokeRect(190, 115, 900, 490);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText("BARNABY'S GREAT ESCAPE", 640, 195);
    ctx.fillStyle = '#fed7aa';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Outrun Farmer Jed · Dodge 450°F Roasting Ovens & Carving Knives · Escape Dinner!', 640, 238);

    drawFarmer(ctx, { x: 430, y: 365, alertLevel: 0.9, swingPhase: 0.8, barkTimer: 0, barkText: '' });
    drawTurkey(ctx, 790, 360, 1.2, true, false, 0);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '17px sans-serif';
    ctx.fillText('Move: WASD / Arrow Keys / Mouse   |   Feather Dash: SPACE or Left Click   |   Hide in Haybales & Crates!', 640, 465);

    ctx.fillStyle = '#ea580c';
    ctx.fillRect(465, 505, 350, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK TO RUN!', 640, 545);
    ctx.textAlign = 'left';
  } else if (world.mode === 'caught' || world.mode === 'escaped') {
    const won = world.mode === 'escaped';
    ctx.fillStyle = 'rgba(15, 10, 8, 0.86)';
    ctx.fillRect(250, 140, 780, 440);
    ctx.strokeStyle = won ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 4;
    ctx.strokeRect(250, 140, 780, 440);

    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#4ade80' : '#f87171';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(won ? 'FREEDOM! BARNABY ESCAPED DINNER!' : 'CAUGHT! BACK TO THE ROASTING PAN!', 640, 225);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`Final Score: ${world.score.toLocaleString()}   ·   Distance: ${Math.floor(world.distanceM)}m / ${GAME_GOAL_METERS}m`, 640, 295);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '19px sans-serif';
    ctx.fillText(`Carving Knives Dodged: ${world.knivesDodged}   ·   Corn & Sage Gathered: ${world.acornsCollected}   ·   Feathers Left: ${world.turkey.feathers}`, 640, 345);

    ctx.fillStyle = won ? '#16a34a' : '#ea580c';
    ctx.fillRect(460, 420, 360, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 23px sans-serif';
    ctx.fillText('CLICK OR PRESS R TO RUN AGAIN', 640, 460);
    ctx.textAlign = 'left';
  }

  ctx.restore();
}
