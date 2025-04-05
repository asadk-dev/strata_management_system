import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const maintenanceFile = path.join(process.cwd(), 'data', 'maintenance.json');

// Helper function to read maintenance data
const getMaintenanceData = () => {
  try {
    if (!fs.existsSync(maintenanceFile)) {
      // Initialize with empty requests array if file doesn't exist
      const initialData = { requests: [] };
      fs.writeFileSync(maintenanceFile, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const fileContents = fs.readFileSync(maintenanceFile, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading maintenance data:', error);
    return { requests: [] };
  }
};

// Helper function to write maintenance data
const writeMaintenanceData = (data) => {
  try {
    fs.writeFileSync(maintenanceFile, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing maintenance data:', error);
    throw new Error('Failed to save maintenance data');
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

  // Ensure data directory exists
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (req.method === 'GET') {
    try {
      const { requests } = getMaintenanceData();
      
      // Filter requests based on user role and unit number
      const filteredRequests = user.role === 'admin' 
        ? requests 
        : requests.filter(req => req.unitNumber === user.unitNumber);

      res.status(200).json(filteredRequests);
    } catch (error) {
      console.error('Error in GET /api/maintenance:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance requests' });
    }
  } else if (req.method === 'POST') {
    try {
      const { title, description, priority, unitNumber, createdBy, name } = req.body;

      // Validate required fields
      if (!title || !description || !priority) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // For regular users, ensure they can only create requests for their own unit
      if (user.role === 'user' && unitNumber !== user.unitNumber) {
        return res.status(403).json({ error: 'Cannot create request for other units' });
      }

      const { requests } = getMaintenanceData();
      const newRequest = {
        id: uuidv4(),
        title,
        description,
        unitNumber: user.role === 'user' ? user.unitNumber : unitNumber,
        priority,
        status: 'open',
        createdBy,
        name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      requests.push(newRequest);
      writeMaintenanceData({ requests });
      
      res.status(201).json(newRequest);
    } catch (error) {
      console.error('Error in POST /api/maintenance:', error);
      res.status(500).json({ error: 'Failed to create maintenance request' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}