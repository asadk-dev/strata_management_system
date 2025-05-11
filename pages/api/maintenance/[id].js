import dbConnect from '../../../lib/mongoose';
import Maintenance from '../../../models/Maintenance';
import Levy from '../../../models/Levy';
import User from '../../../models/User';
import { getUser, isGuest } from '../../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;
  const { method } = req;

  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  switch (method) {
    case 'GET':
      try {
        const request = await Maintenance.findOne({ id });
        if (!request) {
          return res.status(404).json({ error: 'Maintenance request not found' });
        }
        res.status(200).json(request);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch maintenance request' });
      }
      break;

    case 'PATCH':
      try {
        // Verify admin permissions
        if (!['admin', 'secretary'].includes(user.role)) {
          return res.status(403).json({ error: 'Not authorized to complete requests' });
        }

        const { status, charge, paid, chargeDate } = req.body;
        const updateData = {
          status: status || 'completed',
          ...(charge !== undefined && { charge }),
          ...(paid !== undefined && { paid }),
          ...(chargeDate !== undefined && { chargeDate }),
          updatedAt: new Date()
        };

        const updatedRequest = await Maintenance.findOneAndUpdate(
          { id },
          updateData,
          { new: true }
        );

        if (!updatedRequest) {
          return res.status(404).json({ error: 'Maintenance request not found' });
        }

        // Create levy if status is completed and charge exists
        if (status === 'completed' && charge) {
          await Levy.create({
            id: `levy_${Math.random().toString(36).substr(2, 9)}`,
            maintenanceId: id,
            title: `Charge for ${updatedRequest.title}`,
            description: `Maintenance charge for ${updatedRequest.description}`,
            unitNumber: updatedRequest.unitNumber,
            amount: charge,
            chargedTo: updatedRequest.createdBy,
            chargedBy: user.username,
            createdAt: new Date(),
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            status: 'pending'
          });
        }

        res.status(200).json(updatedRequest);
      } catch (error) {
        console.error('PATCH error:', error);
        res.status(500).json({ error: 'Failed to complete maintenance request' });
      }
      break;

    case 'PUT':
      try {
        const { status, charge, paid, chargeDate } = req.body;
        const updateData = {
          status,
          ...(charge !== undefined && { charge }),
          ...(paid !== undefined && { paid }),
          ...(chargeDate !== undefined && { chargeDate }),
          updatedAt: new Date()
        };

        const updatedRequest = await Maintenance.findOneAndUpdate(
          { id },
          updateData,
          { new: true }
        );

        if (!updatedRequest) {
          return res.status(404).json({ error: 'Maintenance request not found' });
        }

        res.status(200).json(updatedRequest);
      } catch (error) {
        console.error('PATCH error:', error);
        res.status(500).json({ error: 'Failed to update maintenance request' });
      }
      break;

    case 'DELETE':
      try {
        const request = await Maintenance.findOne({ id });
        if (!request) {
          return res.status(404).json({ error: 'Maintenance request not found' });
        }

        if (request.createdBy !== user.username && !['admin', 'secretary'].includes(user.role)) {
          return res.status(403).json({ error: 'Not authorized' });
        }

        await Maintenance.deleteOne({ id });
        res.status(200).json({ message: 'Maintenance request deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete maintenance request' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'PATCH', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}