const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables with absolute path
dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');

// Connect to MongoDB (if URI provided)
connectDB();

const app = express();

// Secure CORS Configuration
const isProduction = process.env.NODE_ENV === 'production';
const configuredFrontendUrl = process.env.FRONTEND_URL ? process.env.FRONTEND_URL.replace(/\/+$/, '') : null;

const devAllowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5000',
  'http://127.0.0.1:5000'
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (server-to-server, health checks) with no Origin header
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, '');

    if (isProduction) {
      // In production, allow ONLY the exact FRONTEND_URL configured in the environment
      if (configuredFrontendUrl && normalizedOrigin === configuredFrontendUrl) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy violation: Origin ${origin} is not allowed by Access-Control-Allow-Origin.`));
    } else {
      // In development, allow localhost origins and configured FRONTEND_URL
      if (devAllowedOrigins.includes(normalizedOrigin) || (configuredFrontendUrl && normalizedOrigin === configuredFrontendUrl)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy violation: Origin ${origin} is not allowed in development.`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const messageRoutes = require('./routes/messageRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const alertRoutes = require('./routes/alertRoutes');
const catalogueRoutes = require('./routes/catalogueRoutes');

// Root test route
app.get('/', (req, res) => {
  res.json({
    message: 'CarCareX API is running successfully'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/catalogue', catalogueRoutes);

// Port configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CarCareX server running on port ${PORT}`);
});
