import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import promptRoutes from './routes/prompt.routes.js';
import analyzeRoutes from './routes/analyzeRoutes.js';
import { notFoundMiddleware, errorMiddleware } from './middleware/error.middleware.js';

const app = express();

app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is healthy.' });
});

app.use('/api/v1/prompts', promptRoutes);
app.use('/api/v1/analyze', analyzeRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
