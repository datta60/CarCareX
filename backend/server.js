const path = require('path');
const express = require('express');
const compression = require('compression');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables with absolute path
dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const { bootstrapDesignatedAdmin } = require('./config/adminConfig');

// Connect to MongoDB (if URI provided) and bootstrap designated Admin if configured
if (process.env.NODE_ENV !== 'test') {
  Promise.resolve(connectDB())
    .then(() => bootstrapDesignatedAdmin())
    .catch((err) => console.error('Startup initialization note:', err.message));
}

const app = express();
app.use(compression());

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

const isVercelOrigin = (origin) => {
  return /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/i.test(origin);
};

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (server-to-server, health checks, monitoring) with no Origin header
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, '');

    // 1. Allow configured FRONTEND_URL if set in environment
    if (configuredFrontendUrl && normalizedOrigin === configuredFrontendUrl) {
      return callback(null, true);
    }

    // 2. Allow all production and preview Vercel domains for CarCareX
    if (isVercelOrigin(normalizedOrigin)) {
      return callback(null, true);
    }

    // 3. Allow local development origins
    if (devAllowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    // Reject unpermitted origins safely without throwing an unhandled 500 server error
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '6mb' }));

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const messageRoutes = require('./routes/messageRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const alertRoutes = require('./routes/alertRoutes');
const catalogueRoutes = require('./routes/catalogueRoutes');
const emailMonitoringRoutes = require('./routes/emailMonitoringRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');

// Root and Health test routes
app.get(['/', '/api/health'], (req, res) => {
  res.json({
    status: 'ok',
    message: 'Speed Auto Care API is running successfully',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/catalogue', catalogueRoutes);
app.use('/api/admin/email-monitoring', emailMonitoringRoutes);
app.use('/api/invoices', invoiceRoutes);

// Port configuration
const PORT = process.env.PORT || 5000;

let server;
if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, () => {
    console.log(`Speed Auto Care server running on port ${PORT}`);
  });
}

module.exports = app;
