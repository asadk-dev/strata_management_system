import dbConnect from '../../../lib/mongoose';
import Forum from '../../../models/Forum';
import { v4 as uuidv4 } from 'uuid';
import { getUser, isGuest } from '../../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;
  const { method } = req;
  
  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  switch (method) {
    case 'GET':
      try {
        const forum = await Forum.findOne({ id }).lean();
        if (!forum) {
          return res.status(404).json({ error: 'Forum not found' });
        }
        res.status(200).json(forum);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch forum' });
      }
      break;

    case 'POST':
      try {
        const forum = await Forum.findOne({ id });
        if (!forum) {
          return res.status(404).json({ error: 'Forum not found' });
        }

        // Create new comment with the current user's data
        const newComment = {
          id: uuidv4(),
          content: req.body.content,
          authorId: user.username,
          createdAt: new Date()
        };

        // Add comment to forum
        forum.comments.push(newComment);
        forum.updatedAt = new Date();
        
        await forum.save();

        // Return only the new comment
        res.status(200).json({ comment: newComment });
      } catch (error) {
        console.error('Comment creation error:', error);
        res.status(500).json({ error: 'Failed to add comment' });
      }
      break;

    case 'DELETE':
      try {
        const forum = await Forum.findOne({ id });
        if (!forum) {
          return res.status(404).json({ error: 'Forum not found' });
        }

        if (forum.authorId !== user.username && user.role !== 'admin') {
          return res.status(403).json({ error: 'Not authorized' });
        }

        await Forum.deleteOne({ id });
        res.status(200).json({ message: 'Forum deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete forum' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}