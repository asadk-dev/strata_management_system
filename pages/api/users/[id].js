import fs from 'fs/promises';
import path from 'path';

const USERS_FILE = path.join(process.cwd(), 'data', 'users.json');

async function getUserDetails(userId) {
  try {
    const usersData = await fs.readFile(USERS_FILE, 'utf8');
    const users = JSON.parse(usersData);
    return users.find(user => user.id === userId);
  } catch (error) {
    console.error('Error reading user details:', error);
    throw new Error('Failed to get user details');
  }
}

async function updateUserDetails(userId, updates, adminId) {
  try {
    const usersData = await fs.readFile(USERS_FILE, 'utf8');
    const users = JSON.parse(usersData);
    
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    if ((updates.role || updates.password) && adminId) {
      const admin = users.find(user => user.id === adminId);
      if (!admin || admin.role !== 'admin') {
        throw new Error('Unauthorized: Only admins can update roles and passwords');
      }
    }

    users[userIndex] = {
      ...users[userIndex],
      ...updates
    };

    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
    return users[userIndex];
  } catch (error) {
    console.error('Error updating user details:', error);
    throw error;
  }
}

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