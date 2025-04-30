import dbConnect from '../../../lib/mongoose';
import User from '../../../models/User';

export default async function handler(req, res) {
  await dbConnect();
  
  const user = req.headers['x-user-data'] ? JSON.parse(req.headers['x-user-data']) : null;

  if (!user) {
    res.redirect(302, '/login');
    return;
  }

  // Verify user exists in database
  try {
    const dbUser = await User.findOne({ username: user.username }).select('-password');
    if (!dbUser) {
      res.redirect(302, '/login');
      return;
    }
  } catch (error) {
    console.error('Database error in redirect:', error);
    res.redirect(302, '/login');
    return;
  }

  res.redirect(302, '/dashboard');
}