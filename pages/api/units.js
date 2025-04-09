import fs from 'fs';
import path from 'path';
import { getUser } from '../../utils/auth';

const unitsFile = path.join(process.cwd(), 'data', 'units.json');
const usersFile = path.join(process.cwd(), 'data', 'users.json');

// Helper function to read units data
const getUnitsData = () => {
  try {
    if (!fs.existsSync(unitsFile)) {
      // Initialize with empty units array if file doesn't exist
      const initialData = { units: [] };
      fs.writeFileSync(unitsFile, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const fileContents = fs.readFileSync(unitsFile, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading units data:', error);
    return { units: [] };
  }
};

// Helper function to write units data
const saveUnitsData = (data) => {
  fs.writeFileSync(unitsFile, JSON.stringify(data, null, 2), 'utf8');
};

// Helper function to read users data
const getUsersData = () => {
  try {
    if (!fs.existsSync(usersFile)) {
      return { users: [] };
    }
    const fileContents = fs.readFileSync(usersFile, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading users data:', error);
    return { users: [] };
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

  // Check if user has permission for unit management
  const hasUnitManagementPermission = user.role === 'admin' || user.role === 'secretary';
  
  if (req.method === 'GET') {
    try {
      const { action } = req.query;
      const { units } = getUnitsData();
      
      if (action === 'my-units') {
        // For my-units action, only return the user's own units
        const userUnits = units.filter(unit => unit.owner === user.username);
        console.log('Returning user units:', userUnits); // Debug log
        res.status(200).json({ units: userUnits });
      } else if (action === 'all') {
        // For all action, return all units if user has permission
        if (!hasUnitManagementPermission) {
          return res.status(403).json({ error: 'Unauthorized. Admin or secretary access required.' });
        }
        res.status(200).json({ units });
      } else {
        // For regular GET, return filtered units based on role
        const filteredUnits = (user.role === 'admin' || user.role === 'secretary' || user.role === 'treasurer')
          ? units
          : units.filter(unit => unit.owner === user.username);

        console.log('Returning units:', filteredUnits); // Debug log
        res.status(200).json({ units: filteredUnits });
      }
    } catch (error) {
      console.error('Error in GET /api/units:', error);
      res.status(500).json({ error: 'Failed to fetch units' });
    }
  } else if (req.method === 'POST') {
    // Only admins and secretaries can assign units
    if (!hasUnitManagementPermission) {
      return res.status(403).json({ error: 'Unauthorized. Admin or secretary access required.' });
    }
    
    try {
      const { action, unitNumber, username } = req.body;
      
      if (action === 'assign') {
        if (!unitNumber || !username) {
          return res.status(400).json({ error: 'Unit number and username are required' });
        }
        
        const { units } = getUnitsData();
        const { users } = getUsersData();
        
        // Check if unit exists
        const unitIndex = units.findIndex(u => u.unitNumber === unitNumber);
        if (unitIndex === -1) {
          return res.status(404).json({ error: 'Unit not found' });
        }
        
        // Check if user exists
        const userExists = users.some(u => u.username === username);
        if (!userExists) {
          return res.status(404).json({ error: 'User not found' });
        }
        
        // Check if unit is already assigned
        if (units[unitIndex].owner) {
          return res.status(400).json({ error: 'Unit is already assigned' });
        }
        
        // Assign unit to user
        units[unitIndex].owner = username;
        saveUnitsData({ units });
        
        // Update user's unit number
        const userIndex = users.findIndex(u => u.username === username);
        if (userIndex !== -1) {
          users[userIndex].unitNumber = unitNumber;
          fs.writeFileSync(usersFile, JSON.stringify({ users }, null, 2));
        }
        
        res.status(200).json({ message: 'Unit assigned successfully', unit: units[unitIndex] });
      } else {
        res.status(400).json({ error: 'Invalid action' });
      }
    } catch (error) {
      console.error('Error in POST /api/units:', error);
      res.status(500).json({ error: 'Failed to assign unit' });
    }
  } else if (req.method === 'PUT') {
    // Only admins and secretaries can update units
    if (!hasUnitManagementPermission) {
      return res.status(403).json({ error: 'Unauthorized. Admin or secretary access required.' });
    }
    
    try {
      const { action, unitNumber, username } = req.body;
      
      if (action === 'unassign') {
        if (!unitNumber) {
          return res.status(400).json({ error: 'Unit number is required' });
        }
        
        const { units } = getUnitsData();
        const { users } = getUsersData();
        
        // Check if unit exists
        const unitIndex = units.findIndex(u => u.unitNumber === unitNumber);
        if (unitIndex === -1) {
          return res.status(404).json({ error: 'Unit not found' });
        }
        
        // Check if unit is assigned
        if (!units[unitIndex].owner) {
          return res.status(400).json({ error: 'Unit is not assigned' });
        }
        
        // Get the current owner
        const currentOwner = units[unitIndex].owner;
        
        // Unassign unit
        units[unitIndex].owner = null;
        saveUnitsData({ units });
        
        // Update user's unit number if it matches
        const userIndex = users.findIndex(u => u.username === currentOwner && u.unitNumber === unitNumber);
        if (userIndex !== -1) {
          users[userIndex].unitNumber = '';
          fs.writeFileSync(usersFile, JSON.stringify({ users }, null, 2));
        }
        
        res.status(200).json({ message: 'Unit unassigned successfully', unit: units[unitIndex] });
      } else {
        res.status(400).json({ error: 'Invalid action' });
      }
    } catch (error) {
      console.error('Error in PUT /api/units:', error);
      res.status(500).json({ error: 'Failed to update unit' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
