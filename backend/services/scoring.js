// Saare weights aur numbers yahin ek jagah, taaki README me explain karna easy ho
const CONDITION_WEIGHTS = { dga: 0.4, oil: 0.25, test: 0.35 };
const RISK_WEIGHTS = { condition: 0.5, age: 0.3, overdue: 0.2 };
const LOADING_LIFE_FACTOR = { high: 0.75, normal: 1, low: 1.25 };
const MAINTENANCE_INTERVAL_MONTHS = 36;

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;
const MS_PER_MONTH = MS_PER_YEAR / 12;

// 0..1 ko 1..5 scale me badalta hai
const toScale = (ratio) => 1 + 4 * Math.min(Math.max(ratio, 0), 1);

export function scoreAsset(asset, now = new Date()) {
  const condition =
    CONDITION_WEIGHTS.dga * asset.dgaScore +
    CONDITION_WEIGHTS.oil * asset.oilScore +
    CONDITION_WEIGHTS.test * asset.testScore;

  const ageYears = (now - asset.installDate) / MS_PER_YEAR;
  const effectiveLife = asset.ratedLifeYears * LOADING_LIFE_FACTOR[asset.loadingLevel];
  const age = toScale(ageYears / effectiveLife);

  const monthsSince = asset.lastMaintenanceDate
    ? (now - asset.lastMaintenanceDate) / MS_PER_MONTH
    : MAINTENANCE_INTERVAL_MONTHS * 2; // kabhi maintenance nahi hui = worst case
  const overdue = toScale(monthsSince / MAINTENANCE_INTERVAL_MONTHS / 2);

  const healthRisk =
    RISK_WEIGHTS.condition * condition +
    RISK_WEIGHTS.age * age +
    RISK_WEIGHTS.overdue * overdue;

  const priority = Math.round(((healthRisk * asset.criticality) / 25) * 100);

  let action = 'Monitor';
  if (priority >= 60) action = 'Replace / urgent maintenance';
  else if (priority >= 40) action = 'Schedule maintenance';

  const r = (n) => Math.round(n * 100) / 100;
  return {
    priority,
    action,
    breakdown: {
      condition: r(condition),
      age: r(age),
      overdue: r(overdue),
      healthRisk: r(healthRisk),
      criticality: asset.criticality,
      ageYears: r(ageYears),
      monthsSinceMaintenance: Math.round(monthsSince),
    },
  };
}