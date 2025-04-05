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

  const { id } = req.query;
  const { forums } = getForumsData();
  const forumIndex = forums.findIndex(forum => forum.id === id);

  if (forumIndex === -1) {
    return res.status(404).json({ error: 'Forum not found' });
  }

  switch (req.method) {
    case 'GET':
      res.status(200).json(forums[forumIndex]);
      break;

    case 'DELETE':
      // Only allow the author or admin to delete
      if (forums[forumIndex].authorId !== user.username && !user.isAdmin) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      forums.splice(forumIndex, 1);
      writeForumsData({ forums });
      res.status(200).json({ message: 'Forum deleted successfully' });
      break;

    case 'POST':
      // Handle adding comments
      const { content } = req.body;
      if (!content) {
        return res.status(400).json({ error: 'Comment content is required' });
      }

      const newComment = {
        id: uuidv4(),
        content,
        authorId: user.username,
        createdAt: new Date().toISOString()
      };

      forums[forumIndex].comments.push(newComment);
      forums[forumIndex].updatedAt = new Date().toISOString();
      writeForumsData({ forums });
      res.status(201).json(newComment);
      break;

    default:
      res.setHeader('Allow', ['GET', 'DELETE', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}