import dbConnect from '../../lib/mongoose';
import Finance from '../../models/Finance';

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
        const finance = await Finance.findOne({});
        res.status(200).json(finance || { capitalWorks: { balance: 0, transactions: [] }, administrative: { balance: 0, transactions: [] }, sinkingFund: { balance: 0, transactions: [] } });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch finance data' });
      }
      break;

    case 'POST':
      try {
        const { fundType, transaction } = body;
        const finance = await Finance.findOne({});
        
        if (!finance) {
          const newFinance = await Finance.create({
            [fundType]: {
              balance: transaction.amount,
              transactions: [transaction]
            }
          });
          return res.status(201).json(newFinance);
        }

        finance[fundType].balance += transaction.amount;
        finance[fundType].transactions.push(transaction);
        await finance.save();
        
        res.status(200).json(finance);
      } catch (error) {
        res.status(500).json({ error: 'Failed to add transaction' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
