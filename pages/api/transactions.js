import dbConnect from '../../lib/mongoose';
import Transaction from '../../models/Transaction';

export default async function handler(req, res) {
  await dbConnect();
  const { method, body, headers } = req;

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
  if (!user || !['admin', 'treasurer'].includes(user.role)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  switch (method) {
    case 'GET':
      try {
        const transactions = await Transaction.find({});
        res.status(200).json({ transactions });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch transactions' });
      }
      break;

    case 'POST':
      try {
        const transaction = await Transaction.create({
          ...body,
          createdBy: user.username,
          createdAt: new Date()
        });
        res.status(201).json(transaction);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create transaction' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}