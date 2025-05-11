import dbConnect from '../../lib/mongoose';
import Finance from '../../models/Finance';

export default async function handler(req, res) {
  await dbConnect();
  const { method, headers, body } = req;

  // Parse auth token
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

  // All users should be able to deposit/withdraw from their own account
  if (method === 'POST') {
    try {
      const { type, amount, description, unitNumber } = body;
      
      // Validate input
      if (!type || !['deposit', 'withdraw'].includes(type)) {
        return res.status(400).json({ error: 'Invalid transaction type' });
      }
      
      if (!amount || isNaN(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Invalid amount' });
      }

      // Get current finance data
      const finance = await Finance.findOne({});
      if (!finance) {
        return res.status(404).json({ error: 'Finance data not found' });
      }

      // Initialize user balance if it doesn't exist
      if (!finance.funds) finance.funds = {};
      if (!finance.funds.userBalances) finance.funds.userBalances = {};
      if (!finance.funds.userBalances[user.username]) {
        finance.funds.userBalances[user.username] = { balance: 0 };
      }

      // Check if user has sufficient balance for withdrawal
      const currentBalance = finance.funds.userBalances[user.username].balance || 0;
      if (type === 'withdraw' && currentBalance < amount) {
        return res.status(400).json({ error: 'Insufficient funds' });
      }

      // Update user balance
      const newBalance = type === 'deposit' 
        ? currentBalance + parseFloat(amount)
        : currentBalance - parseFloat(amount);
      
      // Update finance document
      const updatedFinance = await Finance.findOneAndUpdate(
        {},
        { 
          $inc: { [`userBalances.${user.username}.balance`]: newBalance },
          $push: { 
            ['funds.transactions']: {
              id: `tx_${Date.now()}`,
              type,
              amount: parseFloat(amount),
              description,
              unitNumber: unitNumber || user.unitNumber,
              username: user.username,
              date: new Date()
            }
          }
        },
        { new: true }
      );

      return res.status(200).json({ 
        success: true, 
        balance: newBalance,
        transaction: {
          type,
          amount: parseFloat(amount),
          date: new Date()
        }
      });
    } catch (error) {
      console.error('Transaction error:', error);
      return res.status(500).json({ error: 'Failed to process transaction' });
    }
  }

  return res.status(405).json({ error: `Method ${method} Not Allowed` });
}