import dbConnect from '../../lib/mongoose';
import Finance from '../../models/Finance';
import User from '../../models/User';
import Unit from '../../models/Unit';

export default async function handler(req, res) {
  await dbConnect();
  const { method, headers } = req;
  const { body } = req; // <-- Add this line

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
        console.log('PATCH request body:', body); // Debug the incoming request
        
        // Get the finance document first
        const financeData = await Finance.findOne({}).lean();
        if (!financeData) {
          return res.status(404).json({ error: 'Finance data not found' });
        }
        
        // Handle specific payment updates
        if (body.action === 'payLevy') {
          // Update the specific levy in the fees collection
          const updatedFinance = await Finance.findOneAndUpdate(
            { 'funds.fees.unitNumber': body.unitNumber },
            { 
              $set: { 
                [`funds.fees.${body.unitNumber}.status`]: 'paid',
                [`funds.fees.${body.unitNumber}.lastUpdated`]: new Date()
              }
            },
            { new: true }
          );
          
          // Also update user balance if needed
          if (body.amount && user.username) {
            await Finance.findOneAndUpdate(
              {},
              { 
                $inc: { [`funds.userBalances.${user.username}.balance`]: -body.amount }
              },
              { new: true }
            );
          }
          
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

    default:
      res.setHeader('Allow', ['GET', 'PATCH']); // <-- Add PATCH here
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
