import dbConnect from '../../lib/mongoose';
import Unit from '../../models/Unit';
import { getUser, isGuest } from '../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  const { method, body, query } = req;

  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  switch (method) {
    case 'GET':
      try {
        if (query.action === 'my-units') {
          // For regular users, return only their units
          const units = await Unit.find({ owner: user.username });
          return res.status(200).json({ units });
        }
        
        // For admin/secretary, return all units
        if (['admin', 'secretary', 'guest'].includes(user.role)) {
          const units = await Unit.find({});
          return res.status(200).json({ units });
        }
        
        return res.status(403).json({ error: 'Unauthorized' });
      } catch (error) {
        console.error('Error fetching units:', error);
        res.status(500).json({ error: 'Failed to fetch units' });
      }
      break;

    case 'POST':
      try {
        if (body.action === 'assign') {
          // Assign the unit to the user
          const updatedUnit = await Unit.findOneAndUpdate(
            { unitNumber: body.unitNumber },
            { owner: body.username },
            { new: true }
          );
          if (!updatedUnit) {
            return res.status(404).json({ error: 'Unit not found' });
          }
          return res.status(200).json({ message: 'Unit assigned successfully', unit: updatedUnit });
        }
        const unit = await Unit.create(body);
        res.status(201).json(unit);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create unit' });
      }
      break;

    case 'PUT':
      try {
        if (body.action === 'unassign') {
          // Unassign the unit by setting owner to null
          const updatedUnit = await Unit.findOneAndUpdate(
            { unitNumber: body.unitNumber },
            { owner: null },
            { new: true }
          );
          if (!updatedUnit) {
            return res.status(404).json({ error: 'Unit not found' });
          }
          return res.status(200).json({ message: 'Unit unassigned successfully', unit: updatedUnit });
        }
        res.status(200).json(updatedUnit);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update unit' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
