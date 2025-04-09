import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { getUser } from '../../utils/auth';

const transactionsFile = path.join(process.cwd(), 'data', 'transactions.json');
const financeFile = path.join(process.cwd(), 'data', 'finance.json');

// Helper function to read transactions data
const getTransactionsData = () => {
  try {
    if (!fs.existsSync(transactionsFile)) {
      const initialData = { transactions: [] };
      fs.writeFileSync(transactionsFile, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const fileContents = fs.readFileSync(transactionsFile, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading transactions data:', error);
    return { transactions: [] };
  }
};

// Helper function to write transactions data
const writeTransactionsData = (data) => {
  try {
    fs.writeFileSync(transactionsFile, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing transactions data:', error);
    throw new Error('Failed to save transactions data');
  }
};

// Helper function to read finance data
const getFinanceData = () => {
  try {
    if (!fs.existsSync(financeFile)) {
      const initialData = { 
        funds: {
          capitalWorks: { balance: 0, transactions: [] },
          administration: { balance: 0, transactions: [], fees: {} }
        },
        userBalances: {}
      };
      fs.writeFileSync(financeFile, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const fileContents = fs.readFileSync(financeFile, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading finance data:', error);
    return { 
      funds: {
        capitalWorks: { balance: 0, transactions: [] },
        administration: { balance: 0, transactions: [], fees: {} }
      },
      userBalances: {}
    };
  }
};

// Helper function to write finance data
const writeFinanceData = (data) => {
  try {
    fs.writeFileSync(financeFile, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing finance data:', error);
    throw new Error('Failed to save finance data');
  }
};

export default async function handler(req, res) {
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // Ensure data directory exists
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (req.method === 'GET') {
    try {
      const { transactions } = getTransactionsData();
      res.status(200).json(transactions);
    } catch (error) {
      console.error('Error in GET /api/transactions:', error);
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  } else if (req.method === 'POST') {
    try {
      const { type, amount, description, unitNumber } = req.body;

      if (!type || !amount || isNaN(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Invalid transaction data' });
      }

      // Update user balance in finance.json
      const financeData = getFinanceData();
      
      // Initialize user balance if it doesn't exist
      if (!financeData.userBalances[user.username]) {
        financeData.userBalances[user.username] = {
          balance: 0,
          levies: []
        };
      }

      const currentBalance = financeData.userBalances[user.username].balance || 0;
      const newBalance = type === 'deposit' 
        ? currentBalance + parseFloat(amount)
        : currentBalance - parseFloat(amount);

      if (type === 'withdraw' && newBalance < 0) {
        return res.status(400).json({ error: 'Insufficient funds' });
      }

      financeData.userBalances[user.username].balance = newBalance;
      writeFinanceData(financeData);

      // Create transaction record
      const { transactions } = getTransactionsData();
      const newTransaction = {
        id: uuidv4(),
        type,
        amount: parseFloat(amount),
        description: description || `${type} transaction`,
        userId: user.username,
        unitNumber: unitNumber || user.unitNumber,
        createdAt: new Date().toISOString()
      };

      transactions.push(newTransaction);
      writeTransactionsData({ transactions });

      res.status(201).json(newTransaction);
    } catch (error) {
      console.error('Error in POST /api/transactions:', error);
      res.status(500).json({ error: 'Failed to create transaction' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
} 