import 'dotenv/config';
import mongoose from 'mongoose';
import Substation from './models/substation.model.js';
import Asset from './models/asset.model.js';
import MaintenanceRecord from './models/maintenanceRecord.model.js';

await mongoose.connect(process.env.MONGO_URI);
console.log('Connected, seeding...');

// Pehle purana data saaf karo, taaki seed baar-baar chala sako
await Promise.all([
  Substation.deleteMany({}),
  Asset.deleteMany({}),
  MaintenanceRecord.deleteMany({}),
]);

const [s1, s2, s3] = await Substation.insertMany([
  { name: 'Haldwani 132kV', location: 'Haldwani', voltageKV: 132 },
  { name: 'Rudrapur 33kV', location: 'Rudrapur', voltageKV: 33 },
  { name: 'Kashipur 132kV', location: 'Kashipur', voltageKV: 132 },
]);

const d = (s) => new Date(s);

// [tag, type, substation, installDate, loading, dga, oil, test, criticality, lastMaintenance]
const rows = [
  ['TR-H-01', 'transformer', s1, '1988-03-10', 'high',   5, 4, 4, 5, '2023-02-15'],
  ['TR-H-02', 'transformer', s1, '2005-07-22', 'normal', 3, 3, 2, 5, '2025-06-10'],
  ['TR-H-03', 'transformer', s1, '2019-01-05', 'low',    1, 1, 1, 4, '2026-03-01'],
  ['CB-H-01', 'breaker',     s1, '1995-11-30', 'normal', 3, 2, 4, 3, '2022-09-20'],
  ['SG-H-01', 'switchgear',  s1, '2010-05-18', 'normal', 2, 2, 3, 3, '2025-01-12'],
  ['TR-R-01', 'transformer', s2, '1992-08-14', 'high',   4, 4, 3, 4, '2021-12-05'],
  ['TR-R-02', 'transformer', s2, '2015-04-02', 'normal', 2, 1, 2, 3, '2025-11-18'],
  ['CB-R-01', 'breaker',     s2, '2021-10-09', 'low',    1, 1, 1, 2, '2026-05-22'],
  ['GN-K-01', 'generator',   s3, '2000-02-27', 'high',   4, 3, 4, 5, '2024-03-30'],
  ['TR-K-01', 'transformer', s3, '2012-09-15', 'normal', 5, 4, 3, 5, '2024-08-08'], // naya par kharab
  ['SG-K-01', 'switchgear',  s3, '1985-06-01', 'low',    2, 2, 2, 2, '2020-04-14'], // purana par theek
  ['CB-K-01', 'breaker',     s3, '2008-12-12', 'normal', 3, 3, 3, 3, '2023-10-03'],
];

const assets = await Asset.insertMany(
  rows.map(([tag, type, sub, install, loading, dga, oil, test, crit, last]) => ({
    tag, type, substation: sub._id, installDate: d(install),
    loadingLevel: loading, dgaScore: dga, oilScore: oil, testScore: test,
    criticality: crit, lastMaintenanceDate: d(last),
  }))
);

// Condition history: TR-H-01 ka dheere dheere girna dikhane ke liye
const tr1 = assets.find(a => a.tag === 'TR-H-01');
const tr10 = assets.find(a => a.tag === 'TR-K-01');

await MaintenanceRecord.insertMany([
  { asset: tr1._id, date: d('2015-03-01'), kind: 'test',       conditionAfter: 2, notes: 'Routine electrical test' },
  { asset: tr1._id, date: d('2019-06-12'), kind: 'inspection', conditionAfter: 3, notes: 'Oil leak noticed at gasket' },
  { asset: tr1._id, date: d('2021-09-20'), kind: 'repair',     conditionAfter: 3, notes: 'Gasket replaced' },
  { asset: tr1._id, date: d('2023-02-15'), kind: 'test',       conditionAfter: 4, notes: 'High DGA gases, monitor closely' },
  { asset: tr10._id, date: d('2020-05-10'), kind: 'test',      conditionAfter: 2, notes: 'Healthy at commissioning check' },
  { asset: tr10._id, date: d('2024-08-08'), kind: 'test',      conditionAfter: 4, notes: 'Rapid DGA rise, overloaded in summer' },
]);

console.log(`Seeded ${assets.length} assets`);
await mongoose.disconnect();