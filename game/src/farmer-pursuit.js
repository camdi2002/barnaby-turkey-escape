// Farmer Jed pursuit AI: tracks Barnaby, lunges when spotted, and searches when Barnaby hides in cover.
export function createFarmerState() {
  return {
    x: 135,
    y: 410,
    vy: 0,
    alertLevel: 0.65, // 0..1 (1 = SPOTTED!)
    lungeCooldown: 2.2,
    lungeTimer: 0,
    swingPhase: 0,
    barkText: 'GET IN THE ROASTER!',
    barkTimer: 2.4,
  };
}

export function updateFarmerAI(farmer, turkey, stage, dt) {
  farmer.swingPhase += dt * 7.5;
  if (farmer.barkTimer > 0) farmer.barkTimer -= dt;

  if (turkey.hiddenInCover) {
    farmer.alertLevel = Math.max(0.12, farmer.alertLevel - dt * 0.55);
    // Farmer wanders vertically searching while turkey hides
    const wanderY = 390 + Math.sin(farmer.swingPhase * 0.45) * 145;
    farmer.y += (wanderY - farmer.y) * Math.min(1, dt * 2.4);
    const targetX = 95;
    farmer.x += (targetX - farmer.x) * Math.min(1, dt * 2.5);
    if (farmer.barkTimer <= 0) {
      farmer.barkText = 'WHERE DID THAT BIRD HIDE?!';
      farmer.barkTimer = 2.0;
    }
    return;
  }

  farmer.alertLevel = Math.min(1, farmer.alertLevel + dt * 0.42);
  farmer.lungeCooldown -= dt;

  if (farmer.lungeCooldown <= 0 && farmer.alertLevel > 0.72) {
    farmer.lungeTimer = 0.65;
    farmer.lungeCooldown = Math.max(2.0, 3.6 - stage.id * 0.45);
    farmer.barkText = stage.id === 3 ? 'OVEN IS PREHEATED TO 425°F!' : 'COME BACK HERE, DINNER!';
    farmer.barkTimer = 1.9;
  }

  const lungeBoost = farmer.lungeTimer > 0 ? 115 : 0;
  if (farmer.lungeTimer > 0) farmer.lungeTimer -= dt;

  const desiredX = Math.min(turkey.x - 42, 125 + farmer.alertLevel * 95 + lungeBoost);
  farmer.x += (desiredX - farmer.x) * Math.min(1, dt * 3.8);

  const dy = turkey.y - farmer.y;
  const maxStep = (stage.farmerBaseSpeed + lungeBoost * 0.6) * dt;
  if (Math.abs(dy) <= maxStep) farmer.y = turkey.y;
  else farmer.y += Math.sign(dy) * maxStep;
  farmer.y = Math.max(215, Math.min(655, farmer.y));
}
