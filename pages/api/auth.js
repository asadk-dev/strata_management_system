import dbConnect from '../../lib/mongoose';
import User from '../../models/User';

export default async function handler(req, res) {
  try {
    await dbConnect();
    console.log('Login attempt for:', req.body.username);

    const { method, body } = req;

    if (method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const user = await User.findOne({ 
      username: body.username,
      password: body.password  // Matches exactly with stored password
    }).lean(); // Use lean() for better performance

    console.log('User found:', !!user);

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    res.status(200).json({ 
      success: true, 
      user: userWithoutPassword 
    });
    
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Authentication failed', 
      error: error.message 
    });
  }
}