import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { getUser } from '../../../utils/auth';

const FINANCE_FILE = path.join(process.cwd(), 'data', 'finance.json');

function getFinanceData() {
  const fileContent = fs.readFileSync(FINANCE_FILE, 'utf8');
  return JSON.parse(fileContent);
}

function writeFinanceData(data) {
  fs.writeFileSync(FINANCE_FILE, JSON.stringify(data, null, 2));
}

export default async function handler(req, res) {
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // POST request - create new levy
  if (req.method === 'POST') {
    // Only admin can create levies
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    try {
      const { maintenanceId, amount, unitNumber, description } = req.body;
      
      if (!maintenanceId || !amount || !unitNumber || !description) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const data = getFinanceData();
      
      // Find the user by unit number
      const targetUser = Object.entries(data.userBalances).find(([_, userData]) => 
        userData.unitNumber === unitNumber
      );

      if (!targetUser) {
        return res.status(404).json({ error: 'User not found for this unit' });
      }

      const [username, userData] = targetUser;

      // Create new levy
      const levy = {
        id: uuidv4(),
        maintenanceId,
        amount,
        status: 'pending',
        description,
        createdAt: new Date().toISOString(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
      };

      // Add levy to user's levies
      data.userBalances[username].levies.push(levy);
      
      // Save changes
      writeFinanceData(data);
      return res.status(200).json(levy);
    } catch (error) {
      console.error('Error in POST /api/finance/levy:', error);
      return res.status(500).json({ error: 'Failed to create levy' });
    }
  }

  // Handle PATCH request (pay levy)
  if (req.method === 'PATCH') {
    try {
      const { levyId } = req.body;
      if (!levyId) {
        return res.status(400).json({ error: 'Levy ID is required' });
      }

      const data = getFinanceData();
      const userBalance = data.userBalances[user.username];
      
      // Find the levy
      const levy = userBalance.levies.find(l => l.id === levyId);
      if (!levy) {
        return res.status(404).json({ error: 'Levy not found' });
      }

      if (levy.status !== 'pending') {
        return res.status(400).json({ error: 'Levy already processed' });
      }

      // Check if user has enough balance
      if (userBalance.balance < levy.amount) {
        return res.status(400).json({ error: 'Insufficient funds' });
      }

      // Process payment
      userBalance.balance -= levy.amount;
      levy.status = 'paid';
      levy.paidAt = new Date().toISOString();

      // Add amount to capital works fund
      data.funds.capitalWorks.balance += levy.amount;
      data.funds.capitalWorks.transactions.push({
        id: uuidv4(),
        type: 'credit',
        amount: levy.amount,
        description: `Levy payment from ${user.username} for ${levy.description}`,
        date: new Date().toISOString()
      });

      writeFinanceData(data);
      return res.status(200).json({ message: 'Levy paid successfully' });
      data.funds.capitalWorks.transactions.push({
        id: uuidv4(),
        type: 'credit',
        amount: levy.amount,
        description: `Payment for maintenance: ${levy.description}`,
        date: new Date().toISOString()
      });

      // Save changes
      writeFinanceData(data);
      return res.status(200).json({ levy, balance: userBalance.balance });
    } catch (error) {
      console.error('Error in PATCH /api/finance/levy:', error);
      return res.status(500).json({ error: 'Failed to process levy payment' });
    }
  }

  // Invalid method
  return res.status(405).json({ error: 'Method not allowed' });
}
