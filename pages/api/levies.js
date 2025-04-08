import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const leviesFilePath = path.join(process.cwd(), 'data', 'levies.json');
const financeFilePath = path.join(process.cwd(), 'data', 'finance.json');
const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

// Helper function to read levies data
const getLeviesData = () => {
  try {
    const fileContents = fs.readFileSync(leviesFilePath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading levies data:', error);
    return { levies: [] };
  }
};

// Helper function to write levies data
const writeLeviesData = (data) => {
  try {
    fs.writeFileSync(leviesFilePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing levies data:', error);
    throw new Error('Failed to save levies data');
  }
};

// Helper function to get user from request
const getUser = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;

  try {
    const token = authHeader.split(' ')[1];
    const user = JSON.parse(atob(token));
    return user;
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
};

export default async function handler(req, res) {
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  if (req.method === 'GET') {
    // Get levies for a specific user or all levies for admin/treasurer
    const leviesData = getLeviesData();
    
    if (user.role === 'admin' || user.role === 'treasurer') {
      // For admin and treasurer, return all levies for complete transaction history
      const sortedLevies = leviesData.levies.sort((a, b) => {
        // Sort by date, most recent first
        const dateA = a.paymentDetails?.paidAt || a.createdAt;
        const dateB = b.paymentDetails?.paidAt || b.createdAt;
        return new Date(dateB) - new Date(dateA);
      });
      return res.status(200).json(sortedLevies);
    } else {
      // For regular users, show their pending levies and transaction history
      // Get user's units from the units data
      const unitsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'units.json'), 'utf8'));
      const userUnits = unitsData.units.filter(unit => unit.owner === user.username).map(unit => unit.unitNumber);
      
      const userLevies = leviesData.levies.filter(levy => {
        const isUserLevy = levy.chargedTo === user.username || userUnits.includes(levy.unitNumber);
        // Include both pending and paid levies for the user
        return isUserLevy;
      }).sort((a, b) => {
        // Sort by date, most recent first
        const dateA = a.paymentDetails?.paidAt || a.createdAt;
        const dateB = b.paymentDetails?.paidAt || b.createdAt;
        return new Date(dateB) - new Date(dateA);
      });
      
      return res.status(200).json(userLevies);
    }
  } else if (req.method === 'POST' && user.role === 'admin') {
    // Create a new levy
    try {
      const { 
        maintenanceId, 
        title, 
        description, 
        unitNumber, 
        amount, 
        chargedTo,  // Explicitly specify who is being charged
        dueDate     // Optional custom due date
      } = req.body;
      
      const leviesData = getLeviesData();
      
      // Validate chargedTo or use unitNumber
      const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
      
      // Find the primary contact for the unit if not specified
      const primaryContact = usersData.users.find(u => 
        u.unitNumber === unitNumber && u.primaryContact
      );

      const finalChargedTo = chargedTo || 
        (primaryContact ? primaryContact.username : null) || 
        'unknown';

      const newLevy = {
        id: uuidv4(),
        maintenanceId,
        title,
        description,
        unitNumber,
        amount: parseFloat(amount),
        status: 'pending',
        chargedBy: user.username,  // Admin who created the levy
        chargedTo: finalChargedTo,
        createdAt: new Date().toISOString(),
        dueDate: dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        paymentDetails: {
          paidAt: null,
          paidBy: null
        }
      };

      leviesData.levies.push(newLevy);
      writeLeviesData(leviesData);

      res.status(201).json(newLevy);
    } catch (error) {
      console.error('Error creating levy:', error);
      res.status(500).json({ error: 'Failed to create levy' });
    }
  } else if (req.method === 'PATCH') {
    // Pay a levy
    try {
      const { levyId } = req.body;
      const leviesData = getLeviesData();
      
      // Find the levy
      const levyIndex = leviesData.levies.findIndex(levy => levy.id === levyId);
      
      if (levyIndex === -1) {
        return res.status(404).json({ error: 'Levy not found' });
      }

      // Check if the user can pay this levy
      const levy = leviesData.levies[levyIndex];
      if (
        levy.chargedTo !== user.username && 
        levy.unitNumber !== user.unitNumber
      ) {
        return res.status(403).json({ error: 'Not authorized to pay this levy' });
      }

      // Update levy status
      leviesData.levies[levyIndex].status = 'paid';
      const paidAt = new Date().toISOString();
      leviesData.levies[levyIndex].paymentDetails = {
        paidAt: paidAt,
        paidBy: user.username
      };
      
      // Update finance data
      const financeData = JSON.parse(fs.readFileSync(financeFilePath, 'utf8'));
      const userBalance = financeData.userBalances[user.username];
      
      if (userBalance && userBalance.balance >= levy.amount) {
        // Deduct from user balance
        userBalance.balance -= levy.amount;
        
        // Add to capital works fund
        financeData.funds.capitalWorks.balance += levy.amount;
        financeData.funds.capitalWorks.transactions.push({
          id: uuidv4(),
          description: `Levy payment for ${levy.title}`,
          amount: levy.amount,
          type: 'credit',
          date: paidAt,
          unitNumber: levy.unitNumber,
          chargedTo: levy.chargedTo
        });

        // If this levy is linked to a maintenance request, update the maintenance record
        if (levy.maintenanceId) {
          const maintenanceFilePath = path.join(process.cwd(), 'data', 'maintenance.json');
          try {
            const maintenanceData = JSON.parse(fs.readFileSync(maintenanceFilePath, 'utf8'));
            const maintenanceIndex = maintenanceData.requests.findIndex(req => req.id === levy.maintenanceId);
            
            if (maintenanceIndex !== -1) {
              // Update the maintenance request to mark it as paid
              maintenanceData.requests[maintenanceIndex].paid = true;
              maintenanceData.requests[maintenanceIndex].paidAt = paidAt;
              maintenanceData.requests[maintenanceIndex].paidBy = user.username;
              
              // Write the updated maintenance data
              fs.writeFileSync(maintenanceFilePath, JSON.stringify(maintenanceData, null, 2));
              console.log(`Updated maintenance record ${levy.maintenanceId} to paid status`);
            }
          } catch (error) {
            console.error('Error updating maintenance record:', error);
            // Continue with levy payment even if maintenance update fails
          }
        }

        // Write updated data
        writeLeviesData(leviesData);
        fs.writeFileSync(financeFilePath, JSON.stringify(financeData, null, 2));

        res.status(200).json({ message: 'Levy paid successfully' });
      } else {
        res.status(400).json({ error: 'Insufficient balance' });
      }
    } catch (error) {
      console.error('Error paying levy:', error);
      res.status(500).json({ error: 'Failed to pay levy' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
