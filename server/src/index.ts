import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { ENV } from './config/env.js';
import { connectDB } from './config/db.js';
import apiRouter from './routes/index.js';

const app = express();

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy: false, // Allow cross-origin script/style for dev flexibility
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: [ENV.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mount API routes
app.use('/api', apiRouter);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error occurred',
  });
});

// Start Server
const startServer = async () => {
  await connectDB();
  app.listen(Number(ENV.PORT), () => {
    console.log(`🚀 CareerPath AI Server running on port ${ENV.PORT} [${ENV.NODE_ENV}]`);
    console.log(`🔗 API Base URL: http://localhost:${ENV.PORT}/api`);
  });
};

startServer();
