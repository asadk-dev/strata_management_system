import dbConnect from '../../lib/mongoose';
import Finance from '../../models/Finance';
import User from '../../models/User';
import Unit from '../../models/Unit';

export default async function handler(req, res) {
  await dbConnect();
  const { method, headers } = req;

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

    default:
      res.setHeader('Allow', ['GET']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
