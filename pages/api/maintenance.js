import dbConnect from '../../lib/mongoose';
import Maintenance from '../../models/Maintenance';

export default async function handler(req, res) {
  await dbConnect();
  
  const { method, body, headers } = req;
  
  // Keep your existing auth logic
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
        const requests = await Maintenance.find({});
        res.status(200).json({ requests });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch maintenance requests' });
      }
      break;

    case 'POST':
      try {
        const request = await Maintenance.create({
          id: body.id,
          title: body.title,
          description: body.description,
          unitNumber: body.unitNumber,
          priority: body.priority,
          status: 'pending',
          createdBy: user.username,
          name: user.name,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        res.status(201).json(request);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create maintenance request' });
      }
      break;

    case 'PUT':
      try {
        const updatedRequest = await Maintenance.findOneAndUpdate(
          { id: body.id },
          {
            ...body,
            updatedAt: new Date()
          },
          { new: true }
        );
        if (!updatedRequest) {
          return res.status(404).json({ error: 'Request not found' });
        }
        res.status(200).json(updatedRequest);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update maintenance request' });
      }
      break;

    case 'DELETE':
      try {
        const deletedRequest = await Maintenance.findOneAndDelete({ id: body.id });
        if (!deletedRequest) {
          return res.status(404).json({ error: 'Request not found' });
        }
        res.status(200).json({ message: 'Request deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete maintenance request' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}