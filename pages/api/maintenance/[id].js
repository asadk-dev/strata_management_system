import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const maintenanceFile = path.join(process.cwd(), 'data', 'maintenance.json');

// Helper function to read maintenance data
const getMaintenanceData = () => {
  try {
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

// Helper function to get unit's primary contact
const getUnitPrimaryContact = async (unitNumber) => {
  try {
    const usersFilePath = path.join(process.cwd(), 'data', 'users.json');
    const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
    
    // Find the primary contact for the unit
    const primaryContact = usersData.users.find(user => 
      user.unitNumber === unitNumber && user.primaryContact
    );

    return primaryContact ? primaryContact.username : null;
  } catch (error) {
    console.error('Error finding unit primary contact:', error);
    return null;
  }
};

// Helper function to sanitize username
const sanitizeUsername = (input) => {
  // Remove email domains if present
  return input.includes('@') ? input.split('@')[0] : input;
};

export default async function handler(req, res) {
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const { id } = req.query;
  const { requests } = getMaintenanceData();
  const request = requests.find(r => r.id === id);

  if (!request) {
    return res.status(404).json({ error: 'Maintenance request not found' });
  }

  // Check if user has access to this request
  if (user.role !== 'admin' && request.unitNumber !== user.unitNumber) {
    return res.status(403).json({ error: 'Not authorized to access this request' });
  }

  if (req.method === 'GET') {
    res.status(200).json(request);
  } else if (req.method === 'PATCH') {
    try {
      const { status, charge } = req.body;
      if (!status) {
        return res.status(400).json({ error: 'Status is required' });
      }

      const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      // If status is being changed to completed and charge is included
      if (status === 'completed' && charge !== undefined) {
        try {
          // Get unit number from request
          const unitNumber = request.unitNumber;
          
          if (!unitNumber) {
            throw new Error('Unit number is required for charged requests');
          }

          // Get all users for this unit
          const usersFilePath = path.join(process.cwd(), 'data', 'users.json');
          const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
          const unitUsers = usersData.users.filter(user => user.unitNumber === unitNumber);

          if (unitUsers.length === 0) {
            throw new Error(`No users found for unit ${unitNumber}`);
          }

          // Create levy for each user in the unit
          const levies = unitUsers.map(user => ({
            maintenanceId: request.id,
            title: `${request.title} Charge`,
            description: `Maintenance charge for ${request.title} repair`,
            unitNumber: unitNumber,
            amount: charge,
            chargedTo: user.username,
            chargedBy: user.username, // Use the current user as the charger
            createdAt: new Date().toISOString(),
            dueDate: new Date(new Date().getTime() + 30*24*60*60*1000).toISOString(), // 30 days from now
            status: 'pending'
          }));

          // Create levies by directly updating the levies.json file
          const leviesFilePath = path.join(process.cwd(), 'data', 'levies.json');
          let leviesData;
          try {
            leviesData = JSON.parse(fs.readFileSync(leviesFilePath, 'utf8'));
          } catch (error) {
            leviesData = { levies: [] };
          }

          // Add the new levies with unique IDs
          levies.forEach(levy => {
            leviesData.levies.unshift({
              id: `levy_${uuidv4().slice(0, 8)}`,
              ...levy
            });
          });

          // Write updated levies file
          fs.writeFileSync(leviesFilePath, JSON.stringify(leviesData, null, 2));

          console.log(`Created ${levies.length} levy entries for maintenance ${request.id}`);

          // Update the request with charge information
          const updatedRequest = {
            ...request,
            status: 'completed',
            charge: charge,
            chargeDate: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          const updatedRequests = requests.map(r => 
            r.id === id ? updatedRequest : r
          );

          writeMaintenanceData({ requests: updatedRequests });
          res.status(200).json(updatedRequest);
          return;
        } catch (error) {
          console.error('Error creating levies:', error);
          res.status(500).json({ error: error.message });
          return;
        }
      }

      // For other status changes
      const updatedRequest = {
        ...request,
        status,
        updatedAt: new Date().toISOString()
      };

      const updatedRequests = requests.map(r => 
        r.id === id ? updatedRequest : r
      );

      writeMaintenanceData({ requests: updatedRequests });
      res.status(200).json(updatedRequest);
    } catch (error) {
      console.error('Error updating maintenance request:', error);
      res.status(500).json({ error: 'Failed to update maintenance request' });
    }
  } else if (req.method === 'DELETE') {
    // Allow deletion only by admin or the request creator
    if (user.role !== 'admin' && request.createdBy !== user.email) {
      return res.status(403).json({ error: 'Not authorized to delete this request' });
    }

    try {
      const updatedRequests = requests.filter(r => r.id !== id);
      writeMaintenanceData({ requests: updatedRequests });
      res.status(200).json({ message: 'Request deleted successfully' });
    } catch (error) {
      console.error('Error deleting maintenance request:', error);
      res.status(500).json({ error: 'Failed to delete maintenance request' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}