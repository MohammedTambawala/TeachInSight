import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Routes
import authRoutes from './backend/routes/auth';
import teacherRoutes from './backend/routes/teachers';
import reviewRoutes from './backend/routes/reviews';
import aiRoutes from './backend/routes/ai';
import adminRoutes from './backend/routes/admin';
import { seedDatabase } from './seed';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

async function startServer() {
  console.log('--- Starting TeachInsight Server ---');

  // Database Connection Debugging
  const mongoUri = process.env.MONGODB_URI;
  console.log(`🔍 DEBUG: MONGODB_URI is ${mongoUri ? '[PRESENT]' : '[MISSING]'}`);
  if (mongoUri) {
    console.log(`🔍 DEBUG: Connection String starts with: ${mongoUri.substring(0, 15)}...`);
  }

  if (mongoUri) {
    console.log(`Attempting to connect to MongoDB at: ${mongoUri.replace(/:([^@]+)@/, ':****@')}`);
    try {
      await mongoose.connect(mongoUri);
      console.log('✅ Connected to MongoDB');
    } catch (err) {
      console.error('❌ Failed to connect to MongoDB:', err);
      process.exit(1);
    }
  } else {
    console.log('ℹ️ MONGODB_URI not found in .env file.');
    console.log('🚀 Starting MongoMemoryServer (Data will be temporary and reset on restart)...');
    try {
      const mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log('✅ Connected to MongoDB Memory Server');
      console.log('⚠️ Note: All data will be lost when the server stops.');
    } catch (err) {
      console.error('❌ Failed to start MongoMemoryServer:', err);
      process.exit(1);
    }
  }

  // Seed Database
  await seedDatabase();

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      usingMemoryServer: !process.env.MONGODB_URI,
      aiConfigured: !!process.env.OPENAI_API_KEY
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/teachers', teacherRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/admin', adminRoutes);

  // Vite Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Server failed to start:', err);
});
