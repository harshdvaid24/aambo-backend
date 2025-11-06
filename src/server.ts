import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db';
import { errorHandler } from './middleware/errorHandler';

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import familyRoutes from './routes/family';
import directoryRoutes from './routes/directory';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

// Middleware
app.use(helmet());
app.use(cors({ 
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/family', familyRoutes);
app.use('/api/directory', directoryRoutes);

// Dashboard endpoint
app.get('/api/dashboard', (req, res) => {
  res.json({
    success: true,
    data: {
      tiles: [
        { id: '1', title: 'Complete Profile', action: 'navigate:profile' },
        { id: '2', title: 'Family Directory', action: 'navigate:directory' },
        { id: '3', title: 'Family Tree', action: 'navigate:familytree' },
        { id: '4', title: 'Events', action: 'navigate:events' },
        { id: '5', title: 'Messages', action: 'navigate:messages' },
        { id: '6', title: 'Gallery', action: 'navigate:gallery' },
      ],
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Error handling
app.use(errorHandler);

// Start server
const start = async (): Promise<void> => {
  try {
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📚 API Documentation: http://localhost:${PORT}/health`);
      console.log(`🔥 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('\n📍 Available endpoints:');
      console.log('   POST /api/auth/verify-otp');
      console.log('   GET  /api/users/:id');
      console.log('   PUT  /api/users/:id');
      console.log('   GET  /api/family/tree/:treeId');
      console.log('   POST /api/family/tree');
      console.log('   POST /api/family/member');
      console.log('   GET  /api/directory/surnames');
      console.log('   GET  /api/directory/surname/:surname');
      console.log('   GET  /api/dashboard');
      console.log('\n💡 Use "dev-token" as Bearer token for testing without Firebase\n');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
