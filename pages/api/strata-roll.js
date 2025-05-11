import dbConnect from '../../lib/mongoose';
import Unit from '../../models/Unit';
import User from '../../models/User';
import { getUser, isGuest } from '../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  const { method } = req;

  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  // Add this log to see if the route is hit and what method is received
  console.log('API /api/strata-roll called with method:', method);

  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (method === 'GET') {
    try {
      const users = await User.find({}).select('-password').lean();
      res.status(200).json({ users });
      return;
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch strata roll' });
      return;
    }
  }

  // Only admin/secretary can update user info
  if (method === 'PUT') {
    if (!['admin', 'secretary'].includes(user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    try {
      const { username, ...updates } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!username) {
        return res.status(400).json({ error: 'Username is required' });
      }
      const updatedUser = await User.findOneAndUpdate(
        { username },
        updates,
        { new: true, projection: { password: 0 } }
      ).lean();
      if (!updatedUser) {
        return res.status(404).json({ error: 'User not found' });
      }
      return res.status(200).json(updatedUser);
    } catch (error) {
      return res.status(500).json({ error: 'Failed to update user' });
    }
  }

  // All other methods not allowed
  res.setHeader('Allow', ['GET', 'PUT']);
  return res.status(405).json({ error: 'Method not allowed' });
}
