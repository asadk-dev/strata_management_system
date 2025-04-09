import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

  // Check if user is admin
  const { method, body, headers } = req;
  
  // Get user from auth header
  const getUser = () => {
    const authHeader = headers.authorization;
    if (!authHeader) return null;

    try {
      const user = JSON.parse(atob(authHeader.split(' ')[1]));
      return user;
    } catch (error) {
      console.error('Error parsing user from auth header:', error);
      return null;
    }
  };

  const user = getUser();
  if (!user || (user.role !== 'admin' && user.role !== 'secretary')) {
    return res.status(403).json({ error: 'Unauthorized. Admin or secretary access required.' });
  }
  
  switch (method) {
    case 'GET':
      try {
        const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
        // Remove passwords from response
        const safeUsers = usersData.users.map(({ password, ...user }) => user);
        res.status(200).json({ users: safeUsers });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
      }
      break;

    case 'POST':
      // Only admins can create users
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized. Only admins can create users.' });
      }
      try {
        const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
        const newUser = {
          username: body.username,
          password: body.password, // In production, hash this password
          role: body.role || 'user',
          name: body.name,
          email: body.email,
          phone: body.phone,
          unitNumber: body.unitNumber,
          primaryContact: body.primaryContact !== undefined ? body.primaryContact : true
        };
        usersData.users.push(newUser);
        fs.writeFileSync(usersFilePath, JSON.stringify(usersData, null, 2));
        const { password, ...safeUser } = newUser;
        res.status(201).json(safeUser);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create user' });
      }
      break;

    case 'PUT':
      // Only admins can update users
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized. Only admins can update users.' });
      }
      try {
        const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
        const userIndex = usersData.users.findIndex(u => u.username === body.username);
        if (userIndex === -1) {
          return res.status(404).json({ error: 'User not found' });
        }
        
        // Create updated user object
        const updatedUser = {
          ...usersData.users[userIndex],
          name: body.name,
          email: body.email,
          phone: body.phone,
          role: body.role,
          unitNumber: body.unitNumber,
          primaryContact: body.primaryContact !== undefined ? body.primaryContact : usersData.users[userIndex].primaryContact
        };
        
        // Only update password if provided
        if (body.password) {
          updatedUser.password = body.password; // In production, hash this password
        }
        
        usersData.users[userIndex] = updatedUser;
        fs.writeFileSync(usersFilePath, JSON.stringify(usersData, null, 2));
        const { password, ...safeUser } = updatedUser;
        res.status(200).json(safeUser);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update user' });
      }
      break;

    case 'DELETE':
      // Only admins can delete users
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized. Only admins can delete users.' });
      }
      try {
        const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
        const filteredUsers = usersData.users.filter(u => u.username !== body.username);
        if (filteredUsers.length === usersData.users.length) {
          return res.status(404).json({ error: 'User not found' });
        }
        usersData.users = filteredUsers;
        fs.writeFileSync(usersFilePath, JSON.stringify(usersData, null, 2));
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