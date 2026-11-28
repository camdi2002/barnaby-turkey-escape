// Stage progressions, hazard balance, and palette config for Barnaby's Great Escape.
export const GAME_GOAL_METERS = 600;

export const STAGES = [
  {
    id: 1,
    name: 'Stage 1 · Autumn Farmyard',
    startM: 0,
    endM: 200,
    groundTop: '#5c3c1e',
    groundMain: '#784c24',
    wallColor: '#3a2212',
    accentColor: '#eab308',
    knifeRate: 1.35,
    ovenRate: 0.55,
    farmerBaseSpeed: 195,
    hideLabel: 'Haybale',
  },
  {
    id: 2,
    name: 'Stage 2 · Harvest Barn & Smokehouse',
    startM: 200,
    endM: 400,
    groundTop: '#4a2c18',
    groundMain: '#61381f',
    wallColor: '#2d180d',
    accentColor: '#f97316',
    knifeRate: 1.85,
    ovenRate: 0.85,
    farmerBaseSpeed: 222,
    hideLabel: 'Grain Barrel',
  },
  {
    id: 3,
    name: 'Stage 3 · Blazing Thanksgiving Kitchen',
    startM: 400,
    endM: 600,
    groundTop: '#473630',
    groundMain: '#59443c',
    wallColor: '#261715',
    accentColor: '#ef4444',
    knifeRate: 2.35,
    ovenRate: 1.15,
    farmerBaseSpeed: 248,
    hideLabel: 'Pantry Crate',
  },
];

export function stageForDistance(meters) {
  if (meters >= 400) return STAGES[2];
  if (meters >= 200) return STAGES[1];
  return STAGES[0];
}
