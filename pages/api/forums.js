import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const forumsFile = path.join(process.cwd(), 'data', 'forums.json');

// Helper function to read forums data
const getForumsData = () => {
  const fileContents = fs.readFileSync(forumsFile, 'utf8');
  return JSON.parse(fileContents);
};

// Helper function to write forums data
const writeForumsData = (data) => {
  fs.writeFileSync(forumsFile, JSON.stringify(data, null, 2));
};

// Helper function to get user from request
const getUser = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;

  try {
    const user = JSON.parse(atob(authHeader.split(' ')[1]));
    return user;
  } catch (error) {
    return null;
  }
};

export default async function handler(req, res) {
  const user = getUser(req);
  
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  switch (req.method) {
    case 'GET':
      try {
        const { forums } = getForumsData();
        res.status(200).json(forums);
      } catch (error) {
        res.status(500).json({ error: 'Error reading forums' });
      }
      break;

    case 'POST':
      try {
        const { title, content, category = 'General' } = req.body;
        if (!title || !content) {
          return res.status(400).json({ error: 'Title and content are required' });
        }

        const { forums } = getForumsData();
        const newForum = {
          id: uuidv4(),
          title,
          content,
          category,
          authorId: user.username,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          comments: []
        };

        forums.push(newForum);
        writeForumsData({ forums });
        res.status(201).json(newForum);
      } catch (error) {
        res.status(500).json({ error: 'Error creating forum' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}