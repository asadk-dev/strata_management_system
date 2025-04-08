import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const leviesFilePath = path.join(process.cwd(), 'data', 'levies.json');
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

// Helper to get all units and their primary contacts
const getAllUnitsAndContacts = () => {
  try {
    const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
    const units = {};
    
    // Group users by unit number
    usersData.users.forEach(user => {
      if (user.unitNumber) {
        if (!units[user.unitNumber]) {
          units[user.unitNumber] = {
            unitNumber: user.unitNumber,
            primaryContact: null,
            allUsers: []
          };
        }
        
        units[user.unitNumber].allUsers.push(user);
        
        if (user.primaryContact) {
          units[user.unitNumber].primaryContact = user;
        }
      }
    });
    
    // If no primary contact is set, use the first user
    Object.values(units).forEach(unit => {
      if (!unit.primaryContact && unit.allUsers.length > 0) {
        unit.primaryContact = unit.allUsers[0];
      }
    });
    
    return Object.values(units);
  } catch (error) {
    console.error('Error getting units and contacts:', error);
    return [];
  }
};

// Function to generate administration levies
const generateAdminLevies = (type, amount, description, frequency, dueDate, adminUsername) => {
  const units = getAllUnitsAndContacts();
  const leviesData = getLeviesData();
  const now = new Date().toISOString();
  
  // Create a levy for each unit
  units.forEach(unit => {
    if (unit.primaryContact) {
      const newLevy = {
        id: `admin_levy_${uuidv4().slice(0, 8)}`,
        title: `${type} Charge`,
        description: description || `${type} charge for strata management`,
        unitNumber: unit.unitNumber,
        amount: parseFloat(amount),
        status: 'pending',
        chargedBy: adminUsername,
        chargedTo: unit.primaryContact.username,
        createdAt: now,
        dueDate: dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        category: 'administration',
        subCategory: type,
        frequency: frequency,
        paymentDetails: {
          paidAt: null,
          paidBy: null
        }
      };
      
      leviesData.levies.push(newLevy);
    }
  });
  
  writeLeviesData(leviesData);
  return { success: true, count: units.length };
};

export default async function handler(req, res) {
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  // Only admin can access this endpoint
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' });
  }

  if (req.method === 'POST') {
    try {
      const { type, amount, description, frequency, dueDate } = req.body;
      
      // Validate required fields
      if (!type || !amount) {
        return res.status(400).json({ error: 'Type and amount are required' });
      }
      
      // Generate the administration levies
      const result = generateAdminLevies(
        type, 
        amount, 
        description, 
        frequency || 'monthly', 
        dueDate, 
        user.username
      );
      
      res.status(201).json(result);
    } catch (error) {
      console.error('Error generating admin levies:', error);
      res.status(500).json({ error: 'Failed to generate administration levies' });
    }
  } else if (req.method === 'GET') {
    try {
      const leviesData = getLeviesData();
      
      // Filter only administration levies
      const adminLevies = leviesData.levies.filter(levy => 
        levy.category === 'administration'
      );
      
      res.status(200).json(adminLevies);
    } catch (error) {
      console.error('Error fetching admin levies:', error);
      res.status(500).json({ error: 'Failed to fetch administration levies' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
