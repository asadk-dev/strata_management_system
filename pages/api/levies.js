import dbConnect from '../../lib/mongoose';
import Levy from '../../models/Levy';
import Finance from '../../models/Finance';
import Maintenance from '../../models/Maintenance';
import { getUser, isGuest } from '../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  const { method } = req;
  
  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  const user = getUser(req);

  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  console.log(`Levies API: ${method} request from ${user.username}`);

  switch (method) {
    case 'GET':
      try {
        const levies = await Levy.find({}).lean();
        // Filter levies based on user role and unit number
        const filteredLevies = user.role === 'admin' || user.role === 'treasurer' || user.role === 'guest'
          ? levies 
          : levies.filter(levy => levy.chargedTo === user.username || levy.unitNumber === user.unitNumber);
        
        res.status(200).json({ levies: filteredLevies });
      } catch (error) {
        console.error('Error fetching levies:', error);
        res.status(500).json({ error: 'Failed to fetch levies' });
      }
      break;

    case 'POST':
      try {
        // Only admin and treasurer can create levies
        if (user.role !== 'admin' && user.role !== 'treasurer' && user.role !== 'secretary') {
          return res.status(403).json({ error: 'Not authorized to create levies' });
        }

        const levy = await Levy.create({
          ...req.body,
          chargedBy: user.username,
          createdAt: new Date(),
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
        });

        res.status(201).json(levy);
      } catch (error) {
        console.error('Error creating levy:', error);
        res.status(500).json({ error: 'Failed to create levy' });
      }
      break;

    case 'PATCH':
      try {
        const { id, action } = req.body;
        
        if (!id) {
          return res.status(400).json({ error: 'Levy ID is required' });
        }

        console.log(`Processing PATCH for levy ${id}, action: ${action}`);

        // Find the levy
        const levy = await Levy.findOne({ id }).lean();
        if (!levy) {
          return res.status(404).json({ error: 'Levy not found' });
        }

        // Handle payment action
        if (action === 'pay') {
          // Check if user has sufficient balance
          const finance = await Finance.findOne({});
          if (!finance) {
            return res.status(404).json({ error: 'Finance data not found' });
          }

          const userBalance = finance.userBalances?.[user.username]?.balance || 0;
          
          if (userBalance < levy.amount) {
            return res.status(400).json({ error: 'Insufficient balance' });
          }

          // Update levy status
          const updatedLevy = await Levy.findOneAndUpdate(
            { id },
            { 
              status: 'paid',
              'paymentDetails.paidAt': new Date(),
              'paymentDetails.paidBy': user.username
            },
            { new: true }
          );

          // Update user balance
          await Finance.findOneAndUpdate(
            {},
            { $inc: { [`userBalances.${user.username}.balance`]: -levy.amount } }
          );

          // Add transaction to capital works fund
          await Finance.findOneAndUpdate(
            {},
            { 
              $push: { 
                'funds.capitalWorks.transactions': {
                  id: `tx_${Date.now()}`,
                  description: `Levy payment for ${levy.title}`,
                  amount: levy.amount,
                  type: 'credit',
                  date: new Date(),
                  unitNumber: levy.unitNumber,
                  chargedTo: user.username
                }
              }
            }
          );

          // If this is a maintenance levy, update the maintenance record
          if (levy.maintenanceId) {
            await Maintenance.findOneAndUpdate(
              { id: levy.maintenanceId },
              { 
                paid: true,
                paidAt: new Date(),
                paidBy: user.username
              }
            );
          }

          return res.status(200).json(updatedLevy);
        }

        // Generic update (for admin/treasurer)
        if (user.role === 'admin' || user.role === 'treasurer') {
          const updates = { ...req.body };
          delete updates.id;
          delete updates.action;

          const updatedLevy = await Levy.findOneAndUpdate(
            { id },
            updates,
            { new: true }
          );

          return res.status(200).json(updatedLevy);
        }

        return res.status(403).json({ error: 'Not authorized to update this levy' });
      } catch (error) {
        console.error('Error updating levy:', error);
        res.status(500).json({ error: 'Failed to update levy' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PATCH']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
