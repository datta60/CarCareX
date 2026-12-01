const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Ensure environment variables are loaded
if (!process.env.MONGODB_URI) {
  dotenv.config({ path: path.join(__dirname, '../.env') });
}

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.log('MongoDB URI not provided. Skipping database connection.');
    return;
  }

  // First attempt: Primary configured URI (e.g. MongoDB Atlas)
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB connected successfully (${conn.connection.host})`);
    return;
  } catch (error) {
    console.warn('\n--- Primary MongoDB (Atlas) Connection Warning ---');
    console.warn(`Reason: ${error.message}`);
    if (error.reason && error.reason.servers) {
      console.warn('Note: If using MongoDB Atlas, check if your current external IP is whitelisted.');
    }
    console.warn('--------------------------------------------------\n');

    // Resilient Fallback: Local MongoDB instance for local development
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
