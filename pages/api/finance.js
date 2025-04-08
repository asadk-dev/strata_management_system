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
      
      if (user.role === 'admin' || user.role === 'treasurer') {
        // Admin and treasurer see everything
        return res.status(200).json(data);
      } else {
        // Get user's units from the units data
        const unitsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'units.json'), 'utf8'));
        const userUnits = unitsData.units.filter(unit => unit.owner === user.username).map(unit => unit.unitNumber);
        
        // Get user's base balance and levies
        const userBalance = data.userBalances[user.username] || { balance: 0, levies: [] };
        
        // Get all levies for the user's units
        const leviesData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'levies.json'), 'utf8'));
        const unitLevies = leviesData.levies.filter(levy => 
          userUnits.includes(levy.unitNumber) || levy.chargedTo === user.username
        );
        
        // Get administration fees for all user's units
        const adminFees = [];
        
        // Get the admin levies config
        const adminLeviesConfig = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'admin-levies-config.json'), 'utf8'));
        const adminFeeConfig = adminLeviesConfig.adminLevies.find(levy => levy.id === 'admin');
        
        if (adminFeeConfig) {
          // For each unit owned by the user, create an administration fee
          for (const unitNumber of userUnits) {
            const unitAdminFee = data.funds.administration.fees[unitNumber];
            if (unitAdminFee) {
              adminFees.push({
                id: `admin_fee_${unitNumber}_${unitAdminFee.lastUpdated}`,
                amount: adminFeeConfig.amount,
                status: unitAdminFee.status,
                description: `Administration Fee for Unit ${unitNumber}`,
                unitNumber: unitNumber,
                dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                type: 'debit',
                date: unitAdminFee.lastUpdated,
                chargedTo: user.username
              });
            }
          }
        }
        
        // Combine user's levies with unit levies and administration fees
        const allLevies = [
          ...userBalance.levies,
          ...unitLevies.map(levy => ({
            id: levy.id,
            amount: levy.amount,
            status: levy.status,
            dueDate: levy.dueDate,
            description: levy.title,
            unitNumber: levy.unitNumber
          })),
          ...adminFees
        ];
        
        // For regular users, only return their personal data
        if (user.role === 'user') {
          return res.status(200).json({
            balance: userBalance.balance,
            levies: allLevies,
            unitCount: userUnits.length
          });
        }
        
        // For committee members and other roles, return the full data
        return res.status(200).json({
          ...userBalance,
          levies: allLevies,
          unitCount: userUnits.length,
          funds: {
            capitalWorks: {
              balance: data.funds.capitalWorks.balance,
              transactions: (user.role === 'admin' || user.role === 'treasurer') ? data.funds.capitalWorks.transactions : []
            },
            administration: {
              balance: data.funds.administration.balance,
              transactions: (user.role === 'admin' || user.role === 'treasurer') ? data.funds.administration.transactions : [],
              fees: Object.fromEntries(
                Object.entries(data.funds.administration.fees)
                  .filter(([unitNumber]) => userUnits.includes(unitNumber))
              )
            }
          }
        });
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
