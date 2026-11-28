import { Router } from 'express';
import Substation from '../models/substation.model.js';

const router = Router();

router.get('/', async (req, res) => res.json(await Substation.find()));

router.post('/', async (req, res) => {
  try {
    res.status(201).json(await Substation.create(req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;