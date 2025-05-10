import dbConnect from '../../lib/mongoose';
import Levy from '../../models/Levy';
import User from '../../models/User';

export default async function handler(req, res) {
  await dbConnect();
  const { method, headers, query } = req;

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
        let levies;
        
        if (['admin', 'secretary'].includes(user.role)) {
          // For admin/secretary, get all levies
          levies = await Levy.find({});
        } else {
          // For regular users, get their specific levies
          const userData = await User.findOne({ username: user.username });
          if (!userData) {
            return res.status(404).json({ error: 'User not found' });
          }
          
          // Get levies for the user's units
          levies = await Levy.find({
            $or: [
              { chargedTo: user.username },
              { unitNumber: { $in: userData.units || [] } }
            ]
          });
        }

        res.status(200).json({ levies });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch levies' });
      }
      break;

    // Restrict write operations to admin/treasurer
    case 'POST':
    case 'PUT':
    case 'DELETE':
      if (!['admin', 'treasurer'].includes(user.role)) {
        return res.status(403).json({ error: 'Unauthorized' });
      }
      try {
        const levy = await Levy.create({
          id: body.id,
          maintenanceId: body.maintenanceId,
          title: body.title,
          description: body.description,
          unitNumber: body.unitNumber,
          amount: body.amount,
          chargedTo: body.chargedTo,
          chargedBy: user.username,
          createdAt: new Date(),
          dueDate: body.dueDate,
          status: 'pending'
        });
        res.status(201).json(levy);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create levy' });
      }
      break;

    case 'PUT':
      try {
        const updatedLevy = await Levy.findOneAndUpdate(
          { id: body.id },
          {
            ...body,
            updatedAt: new Date()
          },
          { new: true }
        );
        if (!updatedLevy) {
          return res.status(404).json({ error: 'Levy not found' });
        }
        res.status(200).json(updatedLevy);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update levy' });
      }
      break;

    case 'DELETE':
      try {
        const deletedLevy = await Levy.findOneAndDelete({ id: body.id });
        if (!deletedLevy) {
          return res.status(404).json({ error: 'Levy not found' });
        }
        res.status(200).json({ message: 'Levy deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete levy' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
