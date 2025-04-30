import dbConnect from '../../lib/mongoose';
import AdminLevy from '../../models/AdminLevy';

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
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  switch (method) {
    case 'GET':
      try {
        const adminLevies = await AdminLevy.find({});
        res.status(200).json({ adminLevies });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch admin levies' });
      }
      break;

    case 'POST':
      try {
        const levy = await AdminLevy.create(body);
        res.status(201).json(levy);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create admin levy' });
      }
      break;

    case 'PUT':
      try {
        const updatedLevy = await AdminLevy.findOneAndUpdate(
          { id: body.id },
          body,
          { new: true }
        );
        if (!updatedLevy) {
          return res.status(404).json({ error: 'Admin levy not found' });
        }
        res.status(200).json(updatedLevy);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update admin levy' });
      }
      break;

    case 'DELETE':
      try {
        const deletedLevy = await AdminLevy.findOneAndDelete({ id: body.id });
        if (!deletedLevy) {
          return res.status(404).json({ error: 'Admin levy not found' });
        }
        res.status(200).json({ message: 'Admin levy deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete admin levy' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}