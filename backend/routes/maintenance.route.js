import { Router } from 'express';
import Asset from '../models/asset.model.js';
import MaintenanceRecord from '../models/maintenanceRecord.model.js';

const router = Router();

// Asset ki history dekho
router.get('/:assetId', async (req, res) => {
  const records = await MaintenanceRecord.find({ asset: req.params.assetId }).sort({ date: 1 });
  res.json(records);
});

// Naya record add karo
router.post('/:assetId', async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.assetId);
    if (!asset) return res.status(404).json({ error: 'Asset not found' });

    const record = await MaintenanceRecord.create({ ...req.body, asset: asset._id });

    // Sabse nayi date rakho
    if (!asset.lastMaintenanceDate || record.date > asset.lastMaintenanceDate) {
      asset.lastMaintenanceDate = record.date;
      await asset.save();
    }
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;