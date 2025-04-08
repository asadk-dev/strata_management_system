import fs from 'fs';
import path from 'path';

// Use /tmp directory for writable files in production
const dataDir = process.env.NODE_ENV === 'production' ? '/tmp/data' : path.join(process.cwd(), 'data');
const usersFilePath = path.join(dataDir, 'users.json');

// Helper function to read users data
const getUsersData = () => {
  try {
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // If file doesn't exist, create it with default data
    if (!fs.existsSync(usersFilePath)) {
      const defaultData = { users: [] };
      fs.writeFileSync(usersFilePath, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    
    const fileContents = fs.readFileSync(usersFilePath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading users data:', error);
    return { users: [] };
  }
};

// Helper function to write users data
const writeUsersData = (data) => {
  try {
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    fs.writeFileSync(usersFilePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing users data:', error);
    throw new Error(`Failed to save users data: ${error.message}`);
  }
};

export default async function handler(req, res) {
  // Check if user is admin
  const { method, body, headers } = req;
  
  switch (method) {
    case 'GET':
      try {
        const usersData = getUsersData();
        // Remove passwords from response
        const safeUsers = usersData.users.map(({ password, ...user }) => user);
        res.status(200).json({ users: safeUsers });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
      }
      break;

    case 'POST':
      try {
        const usersData = getUsersData();
        const newUser = {
          username: body.username,
          password: body.password, // In production, hash this password
          role: body.role || 'user',
          name: body.name,
          unitNumber: body.unitNumber || null,
          primaryContact: body.primaryContact || false
        };
        usersData.users.push(newUser);
        writeUsersData(usersData);
        const { password, ...safeUser } = newUser;
        res.status(201).json(safeUser);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create user' });
      }
      break;

    case 'PUT':
      try {
        const usersData = getUsersData();
        const userIndex = usersData.users.findIndex(u => u.username === body.username);
        if (userIndex === -1) {
          return res.status(404).json({ error: 'User not found' });
        }
        usersData.users[userIndex] = {
          ...usersData.users[userIndex],
          ...body,
          username: usersData.users[userIndex].username // Prevent username change
        };
        writeUsersData(usersData);
        const { password, ...safeUser } = usersData.users[userIndex];
        res.status(200).json(safeUser);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update user' });
      }
      break;

    case 'DELETE':
      try {
        const usersData = getUsersData();
        const filteredUsers = usersData.users.filter(u => u.username !== body.username);
        if (filteredUsers.length === usersData.users.length) {
          return res.status(404).json({ error: 'User not found' });
        }
        usersData.users = filteredUsers;
        writeUsersData(usersData);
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