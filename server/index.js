import express, { json } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/jobs.js';       // ✅ ADD THIS

dotenv.config();

const app = express();

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(json());

app.get('/', (req, res) => {
  res.json({ message: 'Job Tracker API is running!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);                // ✅ ADD THIS

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.log('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});