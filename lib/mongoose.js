import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// Better error handling for missing URI
if (!MONGODB_URI) {
  console.error('Environment check:', {
    NODE_ENV: process.env.NODE_ENV,
    hasMongoURI: !!process.env.MONGODB_URI
  });
  throw new Error(
    'MongoDB URI is missing. Check .env.local for development or Vercel environment variables for production.'
  );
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

    cached.promise = mongoose.connect(MONGODB_URI, opts)
      .then((mongoose) => {
        console.log('MongoDB connected successfully to:', 
          MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//****:****@')); // Hide credentials
        return mongoose;
      })
      .catch((error) => {
        console.error('MongoDB connection error:', error);
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('Connection cache error:', e);
    throw e;
  }

  return cached.conn;
}

export default dbConnect;