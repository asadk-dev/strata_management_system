import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Environment check:', {
    NODE_ENV: process.env.NODE_ENV,
    MONGODB_URI: 'Not found'
  });
  throw new Error('Please define the MONGODB_URI environment variable');
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    try {
      // Ensure the URI is properly formatted
      const uri = MONGODB_URI.trim();
      console.log('Connecting to MongoDB...', uri.replace(/\/\/[^:]+:[^@]+@/, '//****:****@'));
      
      cached.promise = mongoose.connect(uri, opts);
    } catch (error) {
      console.error('MongoDB connection error:', error);
      throw error;
    }
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default dbConnect;