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

  const user = getUser();
  if (!user) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  switch (method) {
    case 'GET':
      try {
        const forums = await Forum.find({}).lean();
        res.status(200).json({ forums });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch forums' });
      }
      break;

    case 'POST':
      try {
        // Create new forum with proper structure
        const newForum = new Forum({
          id: body.id,
          title: body.title,
          content: body.content,
          category: body.category,
          authorId: user.username,
          createdAt: new Date(),
          updatedAt: new Date(),
          comments: []
        });

        await newForum.save();
        res.status(201).json({ forum: newForum.toObject() });
      } catch (error) {
        console.error('Forum creation error:', error);
        res.status(500).json({ error: 'Failed to create forum' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ error: `Method ${method} Not Allowed` });
  }
}