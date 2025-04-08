import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Use /tmp directory for writable files in production
const dataDir = process.env.NODE_ENV === 'production' ? '/tmp/data' : path.join(process.cwd(), 'data');
const leviesFilePath = path.join(dataDir, 'levies.json');
const usersFilePath = path.join(dataDir, 'users.json');
const adminLeviesConfigPath = path.join(dataDir, 'admin-levies-config.json');
const unitsFilePath = path.join(dataDir, 'units.json');

// Helper function to read levies data
const getLeviesData = () => {
  try {
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // If file doesn't exist, create it with default data
    if (!fs.existsSync(leviesFilePath)) {
      const defaultData = { levies: [] };
      fs.writeFileSync(leviesFilePath, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    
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
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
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

// Helper function to read admin levies configuration
const getAdminLeviesConfig = () => {
  try {
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // If file doesn't exist, create it with default data
    if (!fs.existsSync(adminLeviesConfigPath)) {
      const defaultConfig = { adminLevies: [] };
      fs.writeFileSync(adminLeviesConfigPath, JSON.stringify(defaultConfig, null, 2));
      return defaultConfig;
    }
    
    const fileContents = fs.readFileSync(adminLeviesConfigPath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading admin levies config:', error);
    return { adminLevies: [] };
  }
};

// Helper function to write admin levies configuration
const writeAdminLeviesConfig = (data) => {
  try {
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // Ensure the data is valid JSON
    const jsonData = JSON.stringify(data, null, 2);
    
    // Write the file
    fs.writeFileSync(adminLeviesConfigPath, jsonData);
  } catch (error) {
    console.error('Error writing admin levies config:', error);
    throw new Error(`Failed to save admin levies configuration: ${error.message}`);
  }
};

// Helper function to read units data
const getUnitsData = () => {
  try {
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // If file doesn't exist, create it with default data
    if (!fs.existsSync(unitsFilePath)) {
      const defaultData = { units: [] };
      fs.writeFileSync(unitsFilePath, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    
    const fileContents = fs.readFileSync(unitsFilePath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading units data:', error);
    return { units: [] };
  }
};

// Calculate the next due date based on frequency
const calculateNextDueDate = (levy) => {
  const now = new Date();
  let nextDueDate = new Date();
  
  switch (levy.frequency) {
    case 'weekly':
      // Set to next occurrence of the specified day of week (0 = Sunday, 6 = Saturday)
      const dayDiff = (levy.dayOfWeek - now.getDay() + 7) % 7;
      nextDueDate.setDate(now.getDate() + (dayDiff === 0 ? 7 : dayDiff));
      break;
      
    case 'monthly':
      // Set to the specified day of the current month, or next month if that day has passed
      nextDueDate.setDate(levy.dayOfMonth);
      if (nextDueDate <= now) {
        nextDueDate.setMonth(nextDueDate.getMonth() + 1);
      }
      break;
      
    case 'quarterly':
      // Set to the specified day of the next quarter month
      const currentMonth = now.getMonth();
      const quarterMonth = Math.floor(currentMonth / 3) * 3 + 3; // Next quarter start
      nextDueDate.setMonth(quarterMonth % 12);
      nextDueDate.setDate(levy.dayOfMonth);
      if (nextDueDate <= now) {
        nextDueDate.setMonth(nextDueDate.getMonth() + 3);
      }
      break;
      
    case 'biannually':
      // Set to the next occurrence of the specified months
      if (Array.isArray(levy.months) && levy.months.length > 0) {
        // Find the next month in the array that's after the current month
        const sortedMonths = [...levy.months].sort((a, b) => a - b);
        let nextMonth = sortedMonths.find(m => m - 1 > now.getMonth());
        
        if (!nextMonth) {
          // If no month is found, use the first month of next year
          nextMonth = sortedMonths[0];
          nextDueDate.setFullYear(now.getFullYear() + 1);
        }
        
        nextDueDate.setMonth(nextMonth - 1); // Months are 0-indexed in JS
        nextDueDate.setDate(levy.dayOfMonth);
      }
      break;
      
    case 'yearly':
      // Set to the specified month and day of the current year, or next year if that date has passed
      nextDueDate.setMonth(levy.month - 1); // Months are 0-indexed in JS
      nextDueDate.setDate(levy.dayOfMonth);
      if (nextDueDate <= now) {
        nextDueDate.setFullYear(nextDueDate.getFullYear() + 1);
      }
      break;
      
    default:
      // Default to 30 days from now
      nextDueDate.setDate(now.getDate() + 30);
  }
  
  // Reset time to midnight
  nextDueDate.setHours(0, 0, 0, 0);
  
  return nextDueDate.toISOString();
};

// Function to get all upcoming admin levies for a specific user or all users
const getUpcomingAdminLevies = (username = null) => {
  const config = getAdminLeviesConfig();
  const units = getAllUnitsAndContacts();
  const upcomingLevies = [];
  
  // Get the user's units if username is provided
  let userUnits = [];
  if (username) {
    try {
      const unitsData = getUnitsData();
      userUnits = unitsData.units.filter(unit => unit.owner === username).map(unit => unit.unitNumber);
    } catch (error) {
      console.error('Error getting user units:', error);
    }
  }
  
  // Process each enabled admin levy type
  config.adminLevies.filter(levy => levy.enabled).forEach(levyConfig => {
    // For each unit, calculate the next due date
    units.forEach(unit => {
      if (!unit.primaryContact) return;
      
      // Skip if we're filtering by username and this unit's primary contact doesn't match
      if (username && unit.primaryContact.username !== username) return;
      
      // Skip if the user doesn't own this unit
      if (username && !userUnits.includes(unit.unitNumber)) return;
      
      const nextDueDate = calculateNextDueDate(levyConfig);
      
      upcomingLevies.push({
        id: `upcoming_${levyConfig.id}_${unit.unitNumber}`,
        title: levyConfig.title,
        description: levyConfig.description,
        unitNumber: unit.unitNumber,
        amount: levyConfig.amount,
        status: 'upcoming', // Not yet charged
        chargedTo: unit.primaryContact.username,
        nextDueDate: nextDueDate,
        category: 'administration',
        subCategory: levyConfig.id,
        frequency: levyConfig.frequency
      });
    });
  });
  
  // Group levies by user and calculate totals
  const userLevyMap = {};
  upcomingLevies.forEach(levy => {
    if (!userLevyMap[levy.chargedTo]) {
      userLevyMap[levy.chargedTo] = {
        username: levy.chargedTo,
        unitCount: 0,
        totalAmount: 0,
        levies: []
      };
    }
    
    // Only increment unit count if this is a new unit for this user
    if (!userLevyMap[levy.chargedTo].levies.some(l => l.unitNumber === levy.unitNumber)) {
      userLevyMap[levy.chargedTo].unitCount++;
    }
    
    userLevyMap[levy.chargedTo].totalAmount += levy.amount;
    userLevyMap[levy.chargedTo].levies.push(levy);
  });
  
  // Convert to array and sort by username
  const userLevyDetails = Object.values(userLevyMap).sort((a, b) => 
    a.username.localeCompare(b.username)
  );
  
  return userLevyDetails;
};

// Function to get user admin levy details for all users
const getUserAdminLevyDetails = () => {
  const upcomingLevies = getUpcomingAdminLevies();
  return upcomingLevies;
};

// Function to generate actual admin levies for today
const generateTodayAdminLevies = (adminUsername) => {
  const config = getAdminLeviesConfig();
  const units = getAllUnitsAndContacts();
  const leviesData = getLeviesData();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const leviesGenerated = [];
  
  // Process each enabled admin levy type
  config.adminLevies.filter(levy => levy.enabled).forEach(levyConfig => {
    // Check if this levy should be generated today based on its frequency
    let shouldGenerate = false;
    
    switch (levyConfig.frequency) {
      case 'weekly':
        shouldGenerate = now.getDay() === levyConfig.dayOfWeek;
        break;
        
      case 'monthly':
        shouldGenerate = now.getDate() === levyConfig.dayOfMonth;
        break;
        
      case 'quarterly':
        shouldGenerate = now.getDate() === levyConfig.dayOfMonth && 
                        now.getMonth() % 3 === 0; // First month of quarter
        break;
        
      case 'biannually':
        shouldGenerate = levyConfig.months.includes(now.getMonth() + 1) && 
                        now.getDate() === levyConfig.dayOfMonth;
        break;
        
      case 'yearly':
        shouldGenerate = (now.getMonth() + 1) === levyConfig.month && 
                        now.getDate() === levyConfig.dayOfMonth;
        break;
    }
    
    if (shouldGenerate) {
      // Generate levy for each unit
      units.forEach(unit => {
        if (!unit.primaryContact) return;
        
        const newLevy = {
          id: `admin_levy_${uuidv4().slice(0, 8)}`,
          title: levyConfig.title,
          description: levyConfig.description,
          unitNumber: unit.unitNumber,
          amount: parseFloat(levyConfig.amount),
          status: 'pending',
          chargedBy: adminUsername || 'system',
          chargedTo: unit.primaryContact.username,
          createdAt: now.toISOString(),
          dueDate: calculateNextDueDate(levyConfig), // This will be the next occurrence
          category: 'administration',
          subCategory: levyConfig.id,
          frequency: levyConfig.frequency,
          automatic: true,
          paymentDetails: {
            paidAt: null,
            paidBy: null
          }
        };
        
        leviesData.levies.push(newLevy);
        leviesGenerated.push(newLevy);
      });
    }
  });
  
  if (leviesGenerated.length > 0) {
    writeLeviesData(leviesData);
  }
  
  return { 
    success: true, 
    generated: leviesGenerated.length, 
    levies: leviesGenerated 
  };
};

// Function to update admin levy configuration
const updateAdminLevyConfig = (levyId, updates) => {
  const config = getAdminLeviesConfig();
  const levyIndex = config.adminLevies.findIndex(levy => levy.id === levyId);
  
  if (levyIndex === -1) {
    throw new Error(`Admin levy with ID ${levyId} not found`);
  }
  
  // Update the levy configuration
  config.adminLevies[levyIndex] = {
    ...config.adminLevies[levyIndex],
    ...updates
  };
  
  writeAdminLeviesConfig(config);
  return config.adminLevies[levyIndex];
};

export default async function handler(req, res) {
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  // GET method can be accessed by all authenticated users
  if (req.method === 'GET') {
    try {
      const { action, username } = req.query;
      
      // Get upcoming admin levies
      if (action === 'upcoming') {
        // Regular users can only get their own upcoming levies
        if (user.role !== 'admin' && username && username !== user.username) {
          return res.status(403).json({ error: 'Not authorized to view other users\'s levies' });
        }
        
        // Get upcoming levies for the specified user or all users if admin
        const upcomingLevies = getUpcomingAdminLevies(
          user.role === 'admin' ? username : user.username
        );
        
        return res.status(200).json(upcomingLevies);
      }
      
      // Get user admin levy details (admin only)
      if (action === 'user-details') {
        if (user.role !== 'admin') {
          return res.status(403).json({ error: 'Not authorized to view user levy details' });
        }
        
        const userDetails = getUserAdminLevyDetails();
        return res.status(200).json({ userDetails });
      }
      
      // Get admin levy configuration (admin only)
      if (action === 'config') {
        if (user.role !== 'admin') {
          return res.status(403).json({ error: 'Not authorized' });
        }
        
        const config = getAdminLeviesConfig();
        return res.status(200).json(config);
      }
      
      // Get existing admin levies
      const leviesData = getLeviesData();
      
      // Filter only administration levies
      let adminLevies = leviesData.levies.filter(levy => 
        levy.category === 'administration'
      );
      
      // For regular users, only return their own levies
      if (user.role !== 'admin') {
        adminLevies = adminLevies.filter(levy => 
          levy.chargedTo === user.username || 
          levy.unitNumber === user.unitNumber
        );
      }
      
      res.status(200).json(adminLevies);
    } catch (error) {
      console.error('Error fetching admin levies:', error);
      res.status(500).json({ error: 'Failed to fetch administration levies' });
    }
  } 
  // All other methods require admin role
  else if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' });
  }
  // Generate today's admin levies
  else if (req.method === 'POST') {
    try {
      const { action } = req.body;
      
      // Generate today's admin levies
      if (action === 'generate-today') {
        const result = generateTodayAdminLevies(user.username);
        return res.status(201).json(result);
      }
      
      // Update admin levy configuration
      if (action === 'update-config') {
        const { levyId, updates } = req.body;
        
        if (!levyId || !updates) {
          return res.status(400).json({ error: 'Levy ID and updates are required' });
        }
        
        const updatedLevy = updateAdminLevyConfig(levyId, updates);
        return res.status(200).json(updatedLevy);
      }
      
      // Create new admin levy configuration
      if (action === 'create-config') {
        const { levy } = req.body;
        
        if (!levy || !levy.id || !levy.amount || !levy.frequency) {
          return res.status(400).json({ error: 'Levy details are incomplete' });
        }
        
        // Get current config
        const config = getAdminLeviesConfig();
        
        // Check if levy with this ID already exists
        if (config.adminLevies.some(l => l.id === levy.id)) {
          return res.status(400).json({ error: 'A levy with this ID already exists' });
        }
        
        // Add the new levy
        config.adminLevies.push(levy);
        
        // Save the updated config
        writeAdminLeviesConfig(config);
        
        return res.status(201).json({ createdLevy: levy });
      }
      
      return res.status(400).json({ error: 'Invalid action' });
    } catch (error) {
      console.error('Error processing admin levies:', error);
      res.status(500).json({ error: error.message || 'Failed to process administration levies' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
