import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import clothesRoutes from './routes/clothesRoutes.js';
import outfitRoutes from './routes/outfitRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';


dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

// Middleware
app.use(cors({
  origin: frontendUrl,
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/clothes', clothesRoutes);
app.use('/api/outfits', outfitRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/analytics', analyticsRoutes);



app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
