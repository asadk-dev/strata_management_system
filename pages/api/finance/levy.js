import dbConnect from '../../../lib/mongoose';
import Finance from '../../../models/Finance';
import User from '../../../models/User';
import { getUser } from '../../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  if (req.method === 'POST') {
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    try {
      const { maintenanceId, amount, unitNumber, description } = req.body;
      
      if (!maintenanceId || !amount || !unitNumber || !description) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const targetUser = await User.findOne({ unitNumber });
      if (!targetUser) {
        return res.status(404).json({ error: 'User not found for this unit' });
      }

      const finance = await Finance.findOne({}) || new Finance({
        funds: {
          capitalWorks: { balance: 0, transactions: [] }
        }
      });

      const levy = {
        id: maintenanceId,
        amount,
        status: 'pending',
        description,
        createdAt: new Date(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      };

      finance.funds.capitalWorks.levies = finance.funds.capitalWorks.levies || [];
      finance.funds.capitalWorks.levies.push(levy);
      await finance.save();

      return res.status(200).json(levy);
    } catch (error) {
      console.error('Error in POST /api/finance/levy:', error);
      return res.status(500).json({ error: 'Failed to create levy' });
    }
  }

  if (req.method === 'PATCH') {
    try {
      const { levyId } = req.body;
      if (!levyId) {
        return res.status(400).json({ error: 'Levy ID is required' });
      }

      const finance = await Finance.findOne({});
      if (!finance) {
        return res.status(404).json({ error: 'Finance data not found' });
      }

      const levy = finance.funds.capitalWorks.levies?.find(l => l.id === levyId);
      if (!levy) {
        return res.status(404).json({ error: 'Levy not found' });
      }

      if (levy.status !== 'pending') {
        return res.status(400).json({ error: 'Levy already processed' });
      }

      levy.status = 'paid';
      levy.paidAt = new Date();

      finance.funds.capitalWorks.balance += levy.amount;
      finance.funds.capitalWorks.transactions.push({
        id: levyId,
        type: 'credit',
        amount: levy.amount,
        description: `Levy payment from ${user.username} for ${levy.description}`,
        date: new Date()
      });

      await finance.save();
      return res.status(200).json({ message: 'Levy paid successfully' });
    } catch (error) {
      console.error('Error in PATCH /api/finance/levy:', error);
      return res.status(500).json({ error: 'Failed to process levy payment' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
