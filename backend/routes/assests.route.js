import { Router } from 'express';
import Asset from '../models/asset.model.js';
import { scoreAsset } from '../services/scoring.js';
import MaintenanceRecord from '../models/maintenanceRecord.model.js';

const router = Router();

router.get('/ranked', async (req, res) => {
  const assets = await Asset.find().populate('substation');
  const ranked = assets
    .map((a) => ({ ...a.toObject(), ...scoreAsset(a) }))
    .sort((x, y) => y.priority - x.priority);
  res.json(ranked);
});

// Naya asset add karo
router.post('/', async (req, res) => {
  try {
    const asset = await Asset.create(req.body);
    res.status(201).json({ ...asset.toObject(), ...scoreAsset(asset) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Asset edit karo
router.put('/:id', async (req, res) => {
  try {
    const asset = await Asset.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!asset) return res.status(404).json({ error: 'Asset not found' });
    res.json({ ...asset.toObject(), ...scoreAsset(asset) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Asset delete karo (uski history bhi hatao)
router.delete('/:id', async (req, res) => {
  const asset = await Asset.findByIdAndDelete(req.params.id);
  if (!asset) return res.status(404).json({ error: 'Asset not found' });
  await MaintenanceRecord.deleteMany({ asset: asset._id });
  res.json({ deleted: true });
});

export default router;