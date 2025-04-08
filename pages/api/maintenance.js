import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { getUser } from '../../utils/auth';

const maintenanceFile = path.join(process.cwd(), 'data', 'maintenance.json');
const leviesFile = path.join(process.cwd(), 'data', 'levies.json');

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

// Helper function to read levies data
const getLeviesData = () => {
  try {
    if (!fs.existsSync(leviesFile)) {
      const initialData = { levies: [] };
      fs.writeFileSync(leviesFile, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const fileContents = fs.readFileSync(leviesFile, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading levies data:', error);
    return { levies: [] };
  }
};

// Helper function to write levies data
const writeLeviesData = (data) => {
  try {
    fs.writeFileSync(leviesFile, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing levies data:', error);
    throw new Error('Failed to save levies data');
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
      
      // Get user's units from the units data
      const unitsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'units.json'), 'utf8'));
      const userUnits = unitsData.units.filter(unit => unit.owner === user.username).map(unit => unit.unitNumber);
      
      // Filter requests based on user role and unit numbers
      const filteredRequests = (user.role === 'admin' || user.role === 'secretary')
        ? requests 
        : requests.filter(req => userUnits.includes(req.unitNumber));

      // Sort requests by creation date, newest first
      const sortedRequests = filteredRequests.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );

      // Ensure all requests have required fields and format dates
      const formattedRequests = sortedRequests.map(request => ({
        id: request.id,
        title: request.title,
        description: request.description,
        unitNumber: request.unitNumber,
        priority: request.priority,
        status: request.status,
        createdBy: request.createdBy,
        name: request.name,
        createdAt: request.createdAt,
        updatedAt: request.updatedAt,
        charge: request.charge || null,
        chargeDate: request.chargeDate || null,
        paid: request.paid || false,
        // Add any additional fields needed by the frontend
        canEdit: user.role === 'admin' || user.role === 'secretary' || request.createdBy === user.username,
        canDelete: user.role === 'admin' || user.role === 'secretary' || request.createdBy === user.username
      }));

      console.log('Returning formatted requests:', formattedRequests); // Debug log
      res.status(200).json(formattedRequests);
    } catch (error) {
      console.error('Error in GET /api/maintenance:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance requests' });
    }
  } else if (req.method === 'POST') {
    try {
      const { title, description, priority, unitNumber } = req.body;

      // Validate required fields
      if (!title || !description || !priority || !unitNumber) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // For regular users, ensure they can only create requests for their own units
      if (user.role === 'user') {
        const unitsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'units.json'), 'utf8'));
        const userUnits = unitsData.units.filter(unit => unit.owner === user.username).map(unit => unit.unitNumber);
        
        if (!userUnits.includes(unitNumber)) {
          return res.status(403).json({ error: 'Cannot create request for units you do not own' });
        }
      }

      // For admins and secretaries, ensure the unit exists
      if (user.role === 'admin' || user.role === 'secretary') {
        const unitsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'units.json'), 'utf8'));
        const unitExists = unitsData.units.some(unit => unit.unitNumber === unitNumber);
        if (!unitExists) {
          return res.status(400).json({ error: 'Invalid unit number' });
        }
      }

      const { requests } = getMaintenanceData();
      const newRequest = {
        id: uuidv4(),
        title,
        description,
        unitNumber,
        priority,
        status: 'pending',
        createdBy: user.username,
        name: user.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        charge: null,
        chargeDate: null,
        paid: false,
        // Add any additional fields needed by the frontend
        canEdit: true,
        canDelete: true
      };
      
      requests.push(newRequest);
      writeMaintenanceData({ requests });
      
      console.log('Created new request:', newRequest); // Debug log
      res.status(201).json(newRequest);
    } catch (error) {
      console.error('Error in POST /api/maintenance:', error);
      res.status(500).json({ error: 'Failed to create maintenance request' });
    }
  } else if (req.method === 'PATCH') {
    try {
      const { id } = req.query;
      const { status, charge, chargeDate, paid } = req.body;

      if (!id) {
        return res.status(400).json({ error: 'Request ID is required' });
      }

      const { requests } = getMaintenanceData();
      const requestIndex = requests.findIndex(req => req.id === id);

      if (requestIndex === -1) {
        return res.status(404).json({ error: 'Request not found' });
      }

      // Check if user has permission to update this request
      const request = requests[requestIndex];
      if (user.role !== 'admin' && user.role !== 'secretary' && request.createdBy !== user.username) {
        return res.status(403).json({ error: 'Not authorized to update this request' });
      }

      // Update request fields
      if (status) request.status = status;
      if (charge !== undefined) request.charge = charge;
      if (chargeDate) request.chargeDate = chargeDate;
      if (paid !== undefined) request.paid = paid;
      request.updatedAt = new Date().toISOString();

      // If request is completed and has a charge, create a levy
      if (status === 'completed' && charge > 0) {
        const { levies } = getLeviesData();
        // Get the unit owner from units.json
        const unitsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'units.json'), 'utf8'));
        const unit = unitsData.units.find(u => u.unitNumber === request.unitNumber);
        if (!unit) {
          throw new Error('Unit not found');
        }

        const newLevy = {
          id: `levy_${uuidv4().slice(0, 8)}`,
          maintenanceId: id,
          title: `${request.title} Charge`,
          description: `Maintenance charge for ${request.title}`,
          unitNumber: request.unitNumber,
          amount: charge,
          status: 'pending',
          chargedBy: user.username,
          chargedTo: unit.owner, // Use the unit owner instead of request creator
          createdAt: new Date().toISOString(),
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
        };
        levies.push(newLevy);
        writeLeviesData({ levies });
      }

      writeMaintenanceData({ requests });
      res.status(200).json(request);
    } catch (error) {
      console.error('Error in PATCH /api/maintenance:', error);
      res.status(500).json({ error: 'Failed to update maintenance request' });
    }
  } else if (req.method === 'DELETE') {
    try {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ error: 'Request ID is required' });
      }

      const { requests } = getMaintenanceData();
      const requestIndex = requests.findIndex(req => req.id === id);

      if (requestIndex === -1) {
        return res.status(404).json({ error: 'Request not found' });
      }

      // Check if user has permission to delete this request
      const request = requests[requestIndex];
      if (user.role !== 'admin' && user.role !== 'secretary' && request.createdBy !== user.username) {
        return res.status(403).json({ error: 'Not authorized to delete this request' });
      }

      // Remove the request
      requests.splice(requestIndex, 1);
      writeMaintenanceData({ requests });
      res.status(200).json({ message: 'Request deleted successfully' });
    } catch (error) {
      console.error('Error in DELETE /api/maintenance:', error);
      res.status(500).json({ error: 'Failed to delete maintenance request' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}