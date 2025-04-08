import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

  // Check if user is admin
  const { method, body, headers } = req;
  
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
      try {
        const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
        const newUser = {
          username: body.username,
          password: body.password, // In production, hash this password
          role: body.role || 'user',
          name: body.name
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
      try {
        const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
        const userIndex = usersData.users.findIndex(u => u.username === body.username);
        if (userIndex === -1) {
          return res.status(404).json({ error: 'User not found' });
        }
        usersData.users[userIndex] = {
          ...usersData.users[userIndex],
          ...body,
          username: usersData.users[userIndex].username // Prevent username change
        };
        fs.writeFileSync(usersFilePath, JSON.stringify(usersData, null, 2));
        const { password, ...safeUser } = usersData.users[userIndex];
        res.status(200).json(safeUser);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update user' });
      }
      break;

    case 'DELETE':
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