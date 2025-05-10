import dbConnect from '../../lib/mongoose';
import Finance from '../../models/Finance';
import User from '../../models/User';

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
        const financeData = await Finance.findOne({});
        if (!financeData) {
          return res.status(404).json({ error: 'Finance data not found' });
        }

        // Properly calculate user balance
        const userBalance = financeData.userBalances?.[user.username]?.balance || 0;

        res.status(200).json({
          ...financeData.toObject(),
          userBalance
        });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch finance data' });
      }
      break;

    // Add other methods (POST, PUT, DELETE) here...

    default:
      res.setHeader('Allow', ['GET']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
