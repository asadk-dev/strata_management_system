import dbConnect from '../../lib/mongoose';
import User from '../../models/User';

export default async function handler(req, res) {
  try {
    await dbConnect();
    console.log('Database connected successfully');
    
    const { method, body } = req;
    console.log('Login attempt for username:', body.username);

    if (method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const user = await User.findOne({ 
      username: body.username,
      password: body.password
    });
    
    console.log('User found:', !!user);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const { password, ...userWithoutPassword } = user.toObject();
    res.status(200).json(userWithoutPassword);
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Authentication failed', details: error.message });
  }
}