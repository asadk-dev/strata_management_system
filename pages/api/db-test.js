import dbConnect from '../../lib/mongoose';
import User from '../../models/User';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await dbConnect();
    
    // Test database connection and get collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    const usersCount = await User.countDocuments();

    res.status(200).json({
      status: 'Connected',
      collections: collections.map(c => c.name),
      usersCount,
      databaseName: mongoose.connection.db.databaseName
    });
  } catch (error) {
    console.error('Database test error:', error);
    res.status(500).json({
      status: 'Error',
      error: error.message
    });
  }
}