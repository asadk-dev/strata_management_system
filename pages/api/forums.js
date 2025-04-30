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
        const forums = await Forum.find({});
        res.status(200).json({ forums });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch forums' });
      }
      break;

    case 'POST':
      try {
        const forum = await Forum.create({
          id: body.id,
          title: body.title,
          content: body.content,
          category: body.category,
          authorId: user.username,
          createdAt: new Date(),
          updatedAt: new Date(),
          comments: []
        });
        res.status(201).json(forum);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create forum post' });
      }
      break;

    case 'PUT':
      try {
        const updatedForum = await Forum.findOneAndUpdate(
          { id: body.id },
          {
            title: body.title,
            content: body.content,
            category: body.category,
            updatedAt: new Date()
          },
          { new: true }
        );
        if (!updatedForum) {
          return res.status(404).json({ error: 'Forum post not found' });
        }
        res.status(200).json(updatedForum);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update forum post' });
      }
      break;

    case 'DELETE':
      try {
        const deletedForum = await Forum.findOneAndDelete({ id: body.id });
        if (!deletedForum) {
          return res.status(404).json({ error: 'Forum post not found' });
        }
        res.status(200).json({ message: 'Forum post deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete forum post' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}