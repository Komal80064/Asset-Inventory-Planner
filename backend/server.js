import 'dotenv/config';
import assetRoutes from './routes/assests.route.js';
import maintenanceRoutes from './routes/maintenance.route.js';
import substationRoutes from './routes/substations.route.js';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';


const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/assets', assetRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/substations', substationRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`));
  })
  .catch(err => console.error('DB error:', err.message));