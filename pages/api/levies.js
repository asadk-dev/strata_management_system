import dbConnect from '../../lib/mongoose';
import Levy from '../../models/Levy';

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
  if (!user || !['admin', 'treasurer'].includes(user.role)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  switch (method) {
    case 'GET':
      try {
        const levies = await Levy.find({});
        res.status(200).json({ levies });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch levies' });
      }
      break;

    case 'POST':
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
