const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Ensure environment variables are loaded
if (!process.env.MONGODB_URI) {
  dotenv.config({ path: path.join(__dirname, '../.env') });
}

const connectDB = async () => {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!process.env.MONGODB_URI) {
    if (isProduction) {
      console.error('CRITICAL: MONGODB_URI is not defined in production environment variables.');
      process.exit(1);
    }
    console.log('MongoDB URI not provided. Skipping database connection in development.');
    return;
  }

  // Primary configured URI (e.g. MongoDB Atlas)
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB connected successfully (${conn.connection.host})`);
    return;
  } catch (error) {
    // In production: Strictly fail startup with clear, safe error — NEVER fall back to localhost
    if (isProduction) {
      console.error('\n--- CRITICAL: Production MongoDB Connection Error ---');
      console.error(`Failed to connect to primary cloud database: ${error.message}`);
      console.error('Notice: Localhost fallback is disabled in production.');
      console.error('Action: Ensure Render outbound CIDRs (74.220.52.0/24, 74.220.60.0/24) are active in MongoDB Atlas Network Access.');
      console.error('-----------------------------------------------------\n');
      process.exit(1);
    }

    // In development ONLY: Resilient fallback to local MongoDB instance
    console.warn('\n--- Primary MongoDB (Atlas) Connection Warning (Development) ---');
    console.warn(`Reason: ${error.message}`);
    if (error.reason && error.reason.servers) {
      console.warn('Note: If using MongoDB Atlas, check if your current external IP is whitelisted.');
    }
    console.warn('----------------------------------------------------------------\n');

    try {
      console.log('Attempting local MongoDB connection (mongodb://127.0.0.1:27017/carcarex)...');
      const localConn = await mongoose.connect('mongodb://127.0.0.1:27017/carcarex', {
        serverSelectionTimeoutMS: 3000,
      });
      console.log(`Connected to local MongoDB database (${localConn.connection.host})`);
      return;
    } catch (localErr) {
      console.error('Local MongoDB connection also failed:', localErr.message);
    }
  }
};

module.exports = connectDB;
