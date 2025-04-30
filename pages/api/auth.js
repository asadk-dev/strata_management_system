import dbConnect from '../../lib/mongoose';
import User from '../../models/User';

export default async function handler(req, res) {
  await dbConnect();
  const { method, body } = req;

  if (method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const user = await User.findOne({ 
      username: body.username,
      password: body.password // Note: In production, use proper password hashing
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const { password, ...userWithoutPassword } = user.toObject();
    res.status(200).json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: 'Authentication failed' });
  }
}