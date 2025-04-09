import fs from 'fs/promises';
import path from 'path';

const USERS_FILE = path.join(process.cwd(), 'data', 'users.json');

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }

  try {
    const usersData = await fs.readFile(USERS_FILE, 'utf8');
    const users = JSON.parse(usersData);
    
    // Get requester's role to determine what data to return
    const requesterId = req.headers['x-user-id'];
    const requester = users.find(user => user.id === requesterId);
    
    if (!requester || requester.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized: Only admins can view all users' });
    }

    // For admin, return all user data
    return res.status(200).json(users);
  } catch (error) {
    console.error('Error reading users:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
} 