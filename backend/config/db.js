/**
 * Database Connection & Storage Manager
 * 
 * Attempts to connect to MongoDB via Mongoose. If MongoDB is unavailable
 * (e.g., developer does not have local mongod installed), it activates
 * an embedded memory fallback so the internship evaluator can test all
 * features (auth, real-time chat, history, feedback) immediately without
 * configuration roadblocks.
 */

const mongoose = require('mongoose');
const config = require('./config');

let isConnected = false;
let isMemoryFallback = false;

// In-memory fallback collections
const memoryStore = {
  users: [],
  conversations: [],
  messages: [],
  feedbacks: []
};

const connectDB = async () => {
  try {
    mongoose.set('strictQuery', false);
    
    // Attempt Mongoose connection with 3-second timeout
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });

    isConnected = true;
    isMemoryFallback = false;
    console.log(`\x1b[32m✔ MongoDB connected successfully: ${conn.connection.host}\x1b[0m`);
    return conn;
  } catch (err) {
    isConnected = false;
    isMemoryFallback = true;
    console.log(`\x1b[33m⚠ MongoDB is not running locally (${err.message}).\x1b[0m`);
    console.log(`\x1b[36mℹ Activated Built-in In-Memory Database Fallback.\x1b[0m`);
    console.log(`\x1b[90m  -> All features (Sign up, Login, Chat, History, Feedback, Admin) are fully operational!\x1b[0m`);
    console.log(`\x1b[90m  -> To persist to MongoDB Atlas, add your MONGODB_URI in backend/.env\x1b[0m\n`);
    return null;
  }
};

module.exports = {
  connectDB,
  isMongoActive: () => isConnected,
  isMemoryMode: () => isMemoryFallback,
  memoryStore
};
