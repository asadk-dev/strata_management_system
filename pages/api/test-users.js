import dbConnect from '../../lib/mongoose';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  try {
    await dbConnect();
    
    const db = mongoose.connection.db;
    
    // List all collections
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    // Try to get users directly
    const users = await db.collection('users').find({}).toArray();
    
    // Get database name
    const dbName = db.databaseName;
    
    res.status(200).json({
      databaseName: dbName,
      collections: collectionNames,
      usersCount: users.length,
      sampleUser: users[0] || null,
      connectionString: process.env.MONGODB_URI ? 
        process.env.MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//****:****@') : 
        'Not found'
    });
  } catch (error) {
    console.error('Test users error:', error);
    res.status(500).json({ 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}