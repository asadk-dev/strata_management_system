import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';

// Load environment variables from .env.local
dotenv.config();

const result = dotenv.config({ path: '.env.local' });
console.log('dotenv result:', result);

async function setupDatabase() {
    // MongoDB connection string
    const uri = process.env.MONGODB_URI;

    // Check if the environment variable is loaded properly
    if (!uri) {
        console.error('MONGODB_URI is not defined. Please add it to your .env.local file.');
        process.exit(1); // Exit the script
    }

    const client = new MongoClient(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });

    try {
        // Connect to the database
        await client.connect();
        const db = client.db('my_app_database'); // Replace with your database name

        // Create collections
        await db.createCollection('User');
        await db.createCollection('Maintenance');
        await db.createCollection('Document');
        await db.createCollection('Forum');
        await db.createCollection('Contact');
        await db.createCollection('Finance');
        await db.createCollection('Unit');
        console.log('Collections created successfully!');
    } catch (error) {
        console.error('Error setting up database:', error);
    } finally {
        // Close the database connection
        await client.close();
        console.log('Database connection closed.');
    }
}

// Debugging: Log the MongoDB URI to ensure it’s loaded correctly
console.log('MONGODB_URI:', process.env.MONGODB_URI);

// Run the setup script
setupDatabase();
