import dbConnect from '../../lib/mongoose';
import Maintenance from '../../models/Maintenance';
import { isGuest } from '../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();

  const { method } = req;

  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  switch (method) {
    case 'GET':
      try {
        const requests = await Maintenance.find({}).lean();
        console.log('Fetched maintenance requests:', requests);
        res.status(200).json({ requests }); // Return as an object with requests array
      } catch (error) {
        console.error('Maintenance fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch maintenance requests' });
      }
      break;

    case 'POST':
      try {
        const body = req.body;
        // If using Next.js API routes, you may need to parse JSON body for non-multipart requests
        // const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

        // Optionally extract user from auth header if needed
        // import { getUser } from '../../utils/auth';
        // const user = getUser(req);

        const request = await Maintenance.create({
          id: body.id,
          title: body.title,
          description: body.description,
          unitNumber: body.unitNumber,
          priority: body.priority,
          status: body.status || 'pending',
          createdBy: body.createdBy,
          name: body.name,
          createdAt: body.createdAt ? new Date(body.createdAt) : new Date(),
          updatedAt: body.updatedAt ? new Date(body.updatedAt) : new Date(),
          charge: typeof body.charge === 'number' ? body.charge : 0,
          paid: typeof body.paid === 'boolean' ? body.paid : false,
          paidAt: body.paidAt ? new Date(body.paidAt) : null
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