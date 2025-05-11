import dbConnect from '../../lib/mongoose';
import User from '../../models/User';
import { getUser, isGuest } from '../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  
  const { method, body } = req;
  
  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  const user = getUser(req);
  if (!user || (user.role !== 'admin' && user.role !== 'secretary' && user.role !== 'guest')) {
    return res.status(403).json({ error: 'Unauthorized. Access restricted.' });
  }

  switch (method) {
    case 'GET':
      try {
        const users = await User.find({}).select('-password'); // Excludes password field
        res.status(200).json({ users });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
      }
      break;

    case 'POST':
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized. Only admins can create users.' });
      }
      try {
        const newUser = await User.create({
          username: body.username,
          password: body.password, // In production, hash this password
          role: body.role || 'user',
          name: body.name,
          email: body.email,
          phone: body.phone,
          unitNumber: body.unitNumber,
          primaryContact: body.primaryContact !== undefined ? body.primaryContact : true
        });
        const userWithoutPassword = newUser.toObject();
        delete userWithoutPassword.password;
        res.status(201).json(userWithoutPassword);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create user' });
      }
      break;

    case 'PUT':
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized. Only admins can update users.' });
      }
      try {
        const updateData = {
          name: body.name,
          email: body.email,
          phone: body.phone,
          role: body.role,
          unitNumber: body.unitNumber,
          primaryContact: body.primaryContact
        };
        if (body.password) {
          updateData.password = body.password;
        }
        
        const updatedUser = await User.findOneAndUpdate(
          { username: body.username },
          updateData,
          { new: true }
        ).select('-password');
        
        if (!updatedUser) {
          return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(updatedUser);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update user' });
      }
      break;

    case 'DELETE':
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized. Only admins can delete users.' });
      }
      try {
        const deletedUser = await User.findOneAndDelete({ username: body.username });
        if (!deletedUser) {
          return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json({ message: 'User deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete user' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}