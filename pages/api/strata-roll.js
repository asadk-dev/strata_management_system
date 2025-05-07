import dbConnect from '../../lib/mongoose';
import Unit from '../../models/Unit';
import User from '../../models/User';

export default async function handler(req, res) {
  await dbConnect();
  const { method, headers } = req;

  const getUser = () => {
    const authHeader = headers.authorization;
    if (!authHeader) return null;
    try {
      return JSON.parse(atob(authHeader.split(' ')[1]));
    } catch (error) {
      return null;
    }
  };

  const user = getUser();
  if (!user || !['admin', 'secretary'].includes(user.role)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  if (method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const users = await User.find({}).select('-password').lean();
    const filteredUsers = users.filter(user => user.role && !['admin', 'user'].includes(user.role));
    res.status(200).json({ users: filteredUsers }); // Return object with users array
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch strata roll' });
  }
}
