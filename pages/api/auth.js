import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { username, password } = req.body;
  const usersFilePath = path.join(process.cwd(), 'data', 'users.json');
  
  try {
    const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
    const user = usersData.users.find(
      u => u.username === username && u.password === password
    );

    if (user) {
      // Don't send password back to client
      const { password, ...userWithoutPassword } = user;
      res.status(200).json({ success: true, user: userWithoutPassword });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
}