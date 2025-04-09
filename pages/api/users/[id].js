import { getUserDetails, updateUserDetails } from '../../../utils/fileOperations';

export default async function handler(req, res) {
  const { id } = req.query;
  const { method } = req;

  try {
    switch (method) {
      case 'GET':
        const user = await getUserDetails(id);
        if (!user) {
          return res.status(404).json({ error: 'User not found' });
        }
        
        // Only include password if requester is admin
        const { password: userPassword, ...userWithoutPassword } = user;
        const requesterId = req.headers['x-user-id'];
        const requester = await getUserDetails(requesterId);
        
        if (requester?.role === 'admin') {
          return res.status(200).json(user);
        }
        return res.status(200).json(userWithoutPassword);

      case 'PATCH':
        const { name, email, role, unitId, password } = req.body;
        const adminId = req.headers['x-user-id'];
        
        const updates = {};
        if (name) updates.name = name;
        if (email) updates.email = email;
        if (role) updates.role = role;
        if (unitId) updates.unitId = unitId;
        if (password) updates.password = password;

        const updatedUser = await updateUserDetails(id, updates, adminId);
        return res.status(200).json(updatedUser);

      default:
        res.setHeader('Allow', ['GET', 'PATCH']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }
  } catch (error) {
    console.error('Error in user API:', error);
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ error: error.message });
    }
    if (error.message.includes('not found')) {
      return res.status(404).json({ error: error.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
} 