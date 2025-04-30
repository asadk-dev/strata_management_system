import dbConnect from '../../../lib/mongoose';
import User from '../../../models/User';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;
  const { method, body, headers } = req;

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

  try {
    switch (method) {
      case 'GET':
        const userData = await User.findOne({ username: id }).select('-password');
        if (!userData) {
          return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(userData);
        break;

      case 'PATCH':
        const updates = {};
        if (body.name) updates.name = body.name;
        if (body.email) updates.email = body.email;
        if (body.phone) updates.phone = body.phone;
        if (body.unitNumber) updates.unitNumber = body.unitNumber;
        if (body.primaryContact !== undefined) updates.primaryContact = body.primaryContact;
        
        // Only admin can update roles and passwords
        if (user.role === 'admin') {
          if (body.role) updates.role = body.role;
          if (body.password) updates.password = body.password;
        }

        const updatedUser = await User.findOneAndUpdate(
          { username: id },
          updates,
          { new: true }
        ).select('-password');

        if (!updatedUser) {
          return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(updatedUser);
        break;

      default:
        res.setHeader('Allow', ['GET', 'PATCH']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }
  } catch (error) {
    console.error('Error in user API:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}