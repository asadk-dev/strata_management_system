import dbConnect from '../../lib/mongoose';
import Finance from '../../models/Finance';

export default async function handler(req, res) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      try {
        const finance = await Finance.find({}).lean();
        res.status(200).json({ 
          success: true,
          finance: {
            funds: {
              capitalWorks: {
                balance: 0,
                transactions: [],
                levies: []
              },
              administration: {
                balance: 0,
                transactions: [],
                fees: {}
              }
            },
            userBalances: {},
            ...finance[0] // Spread the first finance document if it exists
          }
        });
      } catch (error) {
        console.error('Finance fetch error:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to fetch finance data' 
        });
      }
      break;

    case 'POST':
      try {
        const { fundType, transaction } = req.body;
        const finance = await Finance.findOne({});
        
        if (!finance) {
          const newFinance = await Finance.create({
            funds: {
              [fundType]: {
                balance: transaction.amount,
                transactions: [transaction]
              }
            }
          });
          return res.status(201).json({ 
            success: true, 
            finance: newFinance 
          });
        }

        finance.funds[fundType].balance += transaction.amount;
        finance.funds[fundType].transactions.push(transaction);
        await finance.save();
        
        res.status(200).json({ 
          success: true, 
          finance 
        });
      } catch (error) {
        res.status(500).json({ 
          success: false, 
          error: 'Failed to add transaction' 
        });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ 
        success: false, 
        error: `Method ${req.method} Not Allowed` 
      });
  }
}
