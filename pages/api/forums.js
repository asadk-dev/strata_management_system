import dbConnect from '../../lib/mongoose';
import Forum from '../../models/Forum';

export default async function handler(req, res) {
  await dbConnect();
  const { method, body, headers } = req;
  
  const getUser = () => {
    const authHeader = headers.authorization;
    if (!authHeader) return null;
    try {
      return JSON.parse(atob(authHeader.split(' ')[1]));
    } catch (error) {
      return null;
    }
  };

  switch (method) {
    case 'GET':
      try {
        const forums = await Forum.find({}).sort({ createdAt: -1 });
        res.status(200).json({ forums });
      } catch (error) {
        console.error('Failed to fetch forums:', error);
        res.status(500).json({ error: 'Failed to fetch forums' });
      }
      break;

    case 'POST':
      try {
        const user = getUser();
        if (!user) return res.status(401).json({ error: 'Unauthorized' });

        if (!body.title || !body.content || !body.category) {
          return res.status(400).json({ error: 'Missing required fields' });
        }

        const newForum = new Forum({
          title: body.title,
          content: body.content,
          category: body.category,
          authorId: user.username
        });

        const savedForum = await newForum.save();
        res.status(201).json({ 
          forum: savedForum // Now savedForum.id will be the UUID string
        });
      } catch (error) {
        console.error('Forum creation error:', error);
        res.status(500).json({ error: error.message || 'Failed to create forum' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ error: `Method ${method} Not Allowed` });
  }
}