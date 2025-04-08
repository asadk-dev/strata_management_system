import fs from 'fs';
import path from 'path';
import { getUser } from '../../utils/auth'; // Renamed from authenticate

const dataDir = process.env.NODE_ENV === 'production' ? '/tmp/data' : path.join(process.cwd(), 'data');
const usersFilePath = path.join(dataDir, 'users.json');

// Helper function to read users data
const getUsersData = () => {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(usersFilePath)) {
      fs.writeFileSync(usersFilePath, JSON.stringify({ users: [] }, null, 2));
    }
    const fileContents = fs.readFileSync(usersFilePath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading users data:', error);
    return { users: [] };
  }
};

// Helper function to write users data
const saveUsersData = (data) => {
  try {
    fs.writeFileSync(usersFilePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing users data:', error);
    throw new Error('Failed to save user data');
  }
};

export default async function handler(req, res) {
  const user = getUser(req); // Use getUser instead of authenticate

  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { username } = req.query; // For PUT requests targeting a specific user

  if (req.method === 'GET') {
    try {
      const { users } = getUsersData();
      // Filter out admins and regular users, return only strata committee roles
      const strataMembers = users.filter(
        u => u.role && !['admin', 'user'].includes(u.role)
      );
      // Select only necessary fields to send to the client
      const rollData = strataMembers.map(({ username, name, role, email, phone /* add other needed fields */ }) => ({
          username, name, role, email, phone
      })); 
      res.status(200).json(rollData);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch strata roll data' });
    }
  } else if (req.method === 'PUT') {
    // Only Admin or Secretary can update the strata roll
    if (!['admin', 'secretary'].includes(user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions to update strata roll' });
    }

    if (!username || typeof username !== 'string') {
        return res.status(400).json({ error: 'Username parameter is required for update' });
    }

    try {
      const usersData = getUsersData();
      const userIndex = usersData.users.findIndex(u => u.username === username);

      if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Basic validation for allowed roles
      const allowedRoles = ['treasurer', 'secretary', 'chairperson', 'committee_member'];
      if (req.body.role && !allowedRoles.includes(req.body.role)) {
          return res.status(400).json({ error: 'Invalid role specified' });
      }

      // Update only allowed fields (prevent changing username, password, etc.)
      const updatedUser = { 
        ...usersData.users[userIndex], 
        name: req.body.name ?? usersData.users[userIndex].name,
        role: req.body.role ?? usersData.users[userIndex].role,
        email: req.body.email ?? usersData.users[userIndex].email,
        phone: req.body.phone ?? usersData.users[userIndex].phone,
        // Add other updatable fields here
      };
      
      usersData.users[userIndex] = updatedUser;
      saveUsersData(usersData);

      // Return only the safe fields
      const { password, ...safeUserData } = updatedUser; 
      res.status(200).json(safeUserData);

    } catch (error) {
        console.error("Strata Roll Update Error:", error);
      res.status(500).json({ error: error.message || 'Failed to update strata roll entry' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
