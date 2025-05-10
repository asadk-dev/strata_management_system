import dbConnect from '../../lib/mongoose';
import AdminLevy from '../../models/AdminLevy';
import User from '../../models/User';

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
    return res.status(401).json({ error: 'Unauthorized' });
  }

  switch (method) {
    case 'GET':
      try {
        // Fetch all admin levies with proper projection
        const adminLevies = await AdminLevy.find({}, { _id: 0, __v: 0 }).lean();
        
        // For regular users, filter enabled levies and calculate user amounts
        if (!['admin', 'secretary'].includes(user.role)) {
          const userData = await User.findOne({ username: user.username }, { unitCount: 1 }).lean();
          if (!userData) {
            return res.status(404).json({ error: 'User not found' });
          }
          
          const filteredLevies = adminLevies
            .filter(levy => levy.enabled)
            .map(levy => ({
              ...levy,
              userAmount: levy.amount * (userData.unitCount || 1)
            }));
            
          return res.status(200).json({ adminLevies: filteredLevies });
        }
        
        // For admin/secretary, return all levies
        res.status(200).json({ adminLevies });
      } catch (error) {
        console.error('Admin levies fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch admin levies', details: error.message });
      }
      break;

    // Restrict POST, PUT, DELETE to admin only
    case 'POST':
    case 'PUT':
    case 'DELETE':
      if (!['admin', 'secretary'].includes(user.role)) {
        return res.status(403).json({ error: 'Unauthorized' });
      }
      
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