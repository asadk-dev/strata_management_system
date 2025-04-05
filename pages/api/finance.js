import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { getUser } from '../../utils/auth';

const FINANCE_FILE = path.join(process.cwd(), 'data', 'finance.json');

// Helper function to read finance data
function getFinanceData() {
  const fileContent = fs.readFileSync(FINANCE_FILE, 'utf8');
  return JSON.parse(fileContent);
}

// Helper function to write finance data
function writeFinanceData(data) {
  fs.writeFileSync(FINANCE_FILE, JSON.stringify(data, null, 2));
}

export default async function handler(req, res) {
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // GET request - fetch user balance and levies or all fund details
  if (req.method === 'GET') {
    try {
      const data = getFinanceData();
      
      if (user.role === 'admin') {
        // Admin sees everything
        return res.status(200).json(data);
      } else {
        // Users only see their own balance and levies
        const userBalance = data.userBalances[user.username] || { balance: 0, levies: [] };
        return res.status(200).json(userBalance);
      }
    } catch (error) {
      console.error('Error in GET /api/finance:', error);
      return res.status(500).json({ error: 'Failed to fetch finance data' });
    }
  }

  // POST request - add funds to user balance (deposit/withdraw)
  else if (req.method === 'POST') {
    try {
      const { amount, type } = req.body;
      
      if (!amount || !type || !['deposit', 'withdraw'].includes(type)) {
        return res.status(400).json({ error: 'Invalid request' });
      }

      const data = getFinanceData();
      const userBalance = data.userBalances[user.username];

      if (type === 'withdraw' && userBalance.balance < amount) {
        return res.status(400).json({ error: 'Insufficient funds' });
      }

      // Update balance
      userBalance.balance = type === 'deposit' 
        ? userBalance.balance + amount 
        : userBalance.balance - amount;

      // Save changes
      writeFinanceData(data);
      return res.status(200).json(userBalance);
    } catch (error) {
      console.error('Error in POST /api/finance:', error);
      return res.status(500).json({ error: 'Failed to update balance' });
    }
  }

  // Invalid method
  return res.status(405).json({ error: 'Method not allowed' });
}
