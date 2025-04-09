import fs from 'fs';
import path from 'path';
import { getUser } from '../../utils/auth';

// Path to the units data file
const unitsFilePath = path.join(process.cwd(), 'data', 'units.json');
const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

// Helper function to read units data
const getUnitsData = () => {
  const fileContents = fs.readFileSync(unitsFilePath, 'utf8');
  return JSON.parse(fileContents);
};

// Helper function to write units data
const saveUnitsData = (data) => {
  fs.writeFileSync(unitsFilePath, JSON.stringify(data, null, 2), 'utf8');
};

// Helper function to read users data
const getUsersData = () => {
  const fileContents = fs.readFileSync(usersFilePath, 'utf8');
  return JSON.parse(fileContents);
};

export default async function handler(req, res) {
  // Validate user authentication
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // GET request - fetch units
  if (req.method === 'GET') {
    const { action } = req.query;
    const unitsData = getUnitsData();

    // Get all units (admin only)
    if (action === 'all') {
      // Validate admin or secretary permissions
      if (user.role !== 'admin' && user.role !== 'secretary') {
        return res.status(403).json({ error: 'Forbidden: Admin or secretary access required' });
      }
      
      // Get users data to include names with units
      const usersData = getUsersData();
      const usersMap = {};
      usersData.users.forEach(user => {
        usersMap[user.username] = {
          name: user.name,
          email: user.email
        };
      });
      
      // Enhance units data with owner information
      const enhancedUnits = unitsData.units.map(unit => {
        if (unit.owner && usersMap[unit.owner]) {
          return {
            ...unit,
            ownerName: usersMap[unit.owner].name,
            ownerEmail: usersMap[unit.owner].email
          };
        }
        return unit;
      });
      
      return res.status(200).json({ units: enhancedUnits });
    }
    
    // Get user's own units
    if (action === 'my-units') {
      const myUnits = unitsData.units.filter(unit => unit.owner === user.username);
      return res.status(200).json({ units: myUnits });
    }
    
    // Get available units (unassigned)
    if (action === 'available') {
      // Validate admin or secretary permissions for this action
      if (user.role !== 'admin' && user.role !== 'secretary') {
        return res.status(403).json({ error: 'Forbidden: Admin or secretary access required' });
      }
      
      const availableUnits = unitsData.units.filter(unit => unit.owner === null);
      return res.status(200).json({ units: availableUnits });
    }
    
    // Default: return error for unspecified action
    return res.status(400).json({ error: 'Invalid action specified' });
  }

  // POST request - update unit assignment
  if (req.method === 'POST') {
    // Validate admin or secretary permissions
    if (user.role !== 'admin' && user.role !== 'secretary') {
      return res.status(403).json({ error: 'Forbidden: Admin or secretary access required' });
    }
    
    const { action, unitNumber, username } = req.body;
    
    if (!action) {
      return res.status(400).json({ error: 'Action is required' });
    }
    
    const unitsData = getUnitsData();
    
    // Assign unit to user
    if (action === 'assign') {
      if (!unitNumber || !username) {
        return res.status(400).json({ error: 'Unit number and username are required' });
      }
      
      // Check if unit exists
      const unitIndex = unitsData.units.findIndex(unit => unit.unitNumber === unitNumber);
      if (unitIndex === -1) {
        return res.status(404).json({ error: 'Unit not found' });
      }
      
      // Check if unit is already assigned
      if (unitsData.units[unitIndex].owner !== null) {
        return res.status(400).json({ error: 'Unit is already assigned to an owner' });
      }
      
      // Check if user exists
      const usersData = getUsersData();
      const userExists = usersData.users.some(user => user.username === username);
      if (!userExists) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Assign unit to user
      unitsData.units[unitIndex].owner = username;
      saveUnitsData(unitsData);
      
      // Update levies for the unit
      const leviesFilePath = path.join(process.cwd(), 'data', 'levies.json');
      const leviesData = JSON.parse(fs.readFileSync(leviesFilePath, 'utf8'));
      
      // Update chargedTo for all pending levies for this unit
      leviesData.levies.forEach(levy => {
        if (levy.unitNumber === unitNumber && levy.status === 'pending') {
          levy.chargedTo = username;
        }
      });
      
      fs.writeFileSync(leviesFilePath, JSON.stringify(leviesData, null, 2));
      
      return res.status(200).json({ 
        success: true, 
        message: `Unit ${unitNumber} has been assigned to ${username}` 
      });
    }
    
    // Unassign unit from user
    if (action === 'unassign') {
      if (!unitNumber) {
        return res.status(400).json({ error: 'Unit number is required' });
      }
      
      // Check if unit exists
      const unitIndex = unitsData.units.findIndex(unit => unit.unitNumber === unitNumber);
      if (unitIndex === -1) {
        return res.status(404).json({ error: 'Unit not found' });
      }
      
      // Check if unit is assigned
      if (unitsData.units[unitIndex].owner === null) {
        return res.status(400).json({ error: 'Unit is not assigned to any owner' });
      }
      
      // Store the previous owner for the response message
      const previousOwner = unitsData.units[unitIndex].owner;
      
      // Unassign unit
      unitsData.units[unitIndex].owner = null;
      saveUnitsData(unitsData);
      
      // Update levies for the unit
      const leviesFilePath = path.join(process.cwd(), 'data', 'levies.json');
      const leviesData = JSON.parse(fs.readFileSync(leviesFilePath, 'utf8'));
      
      // Update chargedTo for all pending levies for this unit
      leviesData.levies.forEach(levy => {
        if (levy.unitNumber === unitNumber && levy.status === 'pending') {
          levy.chargedTo = null;
        }
      });
      
      fs.writeFileSync(leviesFilePath, JSON.stringify(leviesData, null, 2));
      
      return res.status(200).json({ 
        success: true, 
        message: `Unit ${unitNumber} has been unassigned from ${previousOwner}` 
      });
    }
    
    // Default: return error for unspecified action
    return res.status(400).json({ error: 'Invalid action specified' });
  }

  // Return 405 for unsupported methods
  return res.status(405).json({ error: 'Method not allowed' });
}
