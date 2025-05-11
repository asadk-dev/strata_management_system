import dbConnect from '../../lib/mongoose';
import Finance from '../../models/Finance';
import User from '../../models/User';
import Unit from '../../models/Unit';

export default async function handler(req, res) {
  await dbConnect();
  const { method, headers, body } = req;

  // Auth helper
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
    return res.status(401).json({ error: 'Unauthorized' });
  }

  switch (method) {
    case 'GET':
      try {
        // Fetch finance data
        const financeData = await Finance.findOne({}).lean();
        
        if (!financeData) {
          return res.status(404).json({ error: 'Finance data not found' });
        }

        // Extract user balance directly from the finance data structure
        // This matches how capital works data is successfully retrieved
        const userBalance = financeData.funds?.userBalances?.[user.username]?.balance || 0;
        
        // Return the complete finance data with user balance
        const responseData = {
          ...financeData,
          userBalance
        };
        
        res.status(200).json(responseData);
      } catch (error) {
        console.error('Finance fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch finance data', details: error.message });
      }
      break;

    // Add other methods (POST, PUT, DELETE) here...
    case 'PATCH':
      try {
        console.log('PATCH request body:', body);

        // 1. Update the levy status in the levies collection
        // (Assuming you have a Levy model and the levy ID is provided in body.levyId)
        if (body.action === 'payLevy') {
          // Update the levy status to 'paid'
          const Levy = require('../../models/Levy'); // Import here to avoid circular deps
          await Levy.findOneAndUpdate(
            { _id: body.levyId },
            { $set: { status: 'paid', lastUpdated: new Date() } }
          );

          // 2. Update user balance, 3. Add to capitalWorks, 4. Add transaction
          const finance = await Finance.findOne({});
          if (!finance) {
            return res.status(404).json({ error: 'Finance data not found' });
          }

          // Check user balance - FIXED PATH
          const userBalance = finance.userBalances?.[user.username]?.balance || 0;
          
          console.log('User balance check:', {
            username: user.username,
            currentBalance: userBalance,
            amountNeeded: body.amount
          });
          
          if (userBalance < body.amount) {
            return res.status(400).json({ error: 'Insufficient balance' });
          }

          // Deduct from user, add to capitalWorks, add transaction - FIXED PATHS
          const updateOps = {
            $inc: {
              [`userBalances.${user.username}.balance`]: -parseFloat(body.amount),
              'funds.capitalWorks.balance': parseFloat(body.amount)
            },
            $push: {
              'funds.capitalWorks.transactions': {
                id: `tx_${Date.now()}`,
                type: 'credit',
                amount: parseFloat(body.amount),
                description: `Levy payment for ${body.levyTitle || 'Levy'}`,
                unitNumber: body.unitNumber || user.unitNumber,
                chargedTo: user.username,
                date: new Date()
              }
            }
          };

          await Finance.findOneAndUpdate({}, updateOps);

          return res.status(200).json({ success: true });
        }
        
        // Handle maintenance payment
        if (body.action === 'payMaintenance' && body.maintenanceId) {
          // This would typically update a maintenance record
          // You might need to call another API for this
          return res.status(200).json({ success: true });
        }
        
        // Generic update as fallback
        const updatedFinance = await Finance.findOneAndUpdate(
          {}, 
          { $set: body },
          { new: true }
        );
        
        res.status(200).json(updatedFinance);
      } catch (error) {
        console.error('Finance update error:', error);
        res.status(500).json({ error: 'Failed to update finance', details: error.message });
      }
      break;

    // Add this block for deposit/withdraw
    if (body.action === 'deposit' || body.action === 'withdraw') {
      try {
        const amount = parseFloat(body.amount);
        if (isNaN(amount) || amount <= 0) {
          return res.status(400).json({ error: 'Invalid amount' });
        }

        // Fetch finance doc
        const finance = await Finance.findOne({});
        if (!finance) {
          return res.status(404).json({ error: 'Finance data not found' });
        }

        // Ensure user balance exists
        if (!finance.funds.userBalances[user.username]) {
          finance.funds.userBalances[user.username] = { balance: 0 };
        }
        const currentBalance = finance.funds.userBalances[user.username].balance || 0;

        if (body.action === 'withdraw' && currentBalance < amount) {
          return res.status(400).json({ error: 'Insufficient funds' });
        }

        // Update balance
        const newBalance = body.action === 'deposit'
          ? currentBalance + amount
          : currentBalance - amount;

        // Save new balance and transaction
        finance.funds.userBalances[user.username].balance = newBalance;
        finance.funds.transactions = finance.funds.transactions || [];
        finance.funds.transactions.push({
          id: `tx_${Date.now()}`,
          type: body.action,
          amount,
          description: body.description || (body.action === 'deposit' ? 'Deposit' : 'Withdrawal'),
          unitNumber: user.unitNumber,
          username: user.username,
          date: new Date()
        });

        await finance.save();

        return res.status(200).json({
          success: true,
          balance: newBalance
        });
      } catch (error) {
        console.error('Transaction error:', error);
        return res.status(500).json({ error: 'Failed to process transaction' });
      }
    }
      break;

    default:
      res.setHeader('Allow', ['GET', 'PATCH']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
