import fs from 'fs';
import path from 'path';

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
  } else if (req.method === 'PATCH' && user.role === 'admin') {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: 'Status is required' });
      }

      const validStatuses = ['open', 'in_progress', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      // Update the request
      const updatedRequest = {
        ...request,
        status,
        updatedAt: new Date().toISOString(),
        charge: req.body.charge // Add charge amount when completing maintenance
      };

      // If status is being changed to completed and there's a charge, create a levy
      if (status === 'completed' && req.body.charge) {
        const financeFilePath = path.join(process.cwd(), 'data', 'finance.json');
        const financeData = JSON.parse(fs.readFileSync(financeFilePath, 'utf8'));
        
        // Find the user by email (which is the username)
        const username = request.createdBy;
        const userBalance = financeData.userBalances[username];

        if (userBalance) {
          const levy = {
            id: uuidv4(),
            maintenanceId: request.id,
            amount: parseFloat(req.body.charge),
            status: 'pending',
            title: request.title,
            description: `Maintenance charge for: ${request.title}`,
            createdAt: new Date().toISOString(),
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
          };

          if (!userBalance.levies) {
            userBalance.levies = [];
          }
          userBalance.levies.push(levy);
          fs.writeFileSync(financeFilePath, JSON.stringify(financeData, null, 2));
        }
      }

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