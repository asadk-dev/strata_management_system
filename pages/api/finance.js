import dbConnect from '../../lib/mongoose';
import Finance from '../../models/Finance';

export default async function handler(req, res) {
  await dbConnect();

  const getUser = () => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return null;
    try {
      return JSON.parse(atob(authHeader.split(' ')[1]));
    } catch (error) {
      return null;
    }
  };

  const user = getUser();
  if (!user || !['admin', 'treasurer', 'committee_member', 'user', 'secretary', 'chairperson'].includes(user.role)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  try {
    switch (req.method) {
      case 'GET':
        const financeData = await Finance.findOne({});
        if (!financeData) {
          return res.status(404).json({ error: 'Finance data not found' });
        }
        return res.status(200).json(financeData);

      // Add other methods (POST, PUT, DELETE) here...

      default:
        res.setHeader('Allow', ['GET']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
