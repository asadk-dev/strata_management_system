import dbConnect from '../../lib/mongoose';
import AdminLevy from '../../models/AdminLevy';
import User from '../../models/User';
import Unit from '../../models/Unit';
import { getUser, isGuest } from '../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  const { method, body } = req;
  
  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  switch (method) {
    case 'GET':
      try {
        // Log to verify we're hitting this endpoint
        console.log('Fetching admin levies for user:', user.username, 'role:', user.role);
        
        // Use direct MongoDB query to ensure we're getting data
        const db = await dbConnect();
        const collection = db.connection.db.collection('adminlevies');
        const adminLeviesRaw = await collection.find({}).toArray();
        
        // Convert MongoDB documents to plain objects
        const adminLevies = adminLeviesRaw.map(doc => {
          // Remove MongoDB specific fields
          const { _id, __v, ...levy } = doc;
          return levy;
        });
        
        console.log('Found admin levies:', adminLevies.length);
        
        if (!['admin', 'secretary', 'guest'].includes(user.role)) {
          // For regular users, calculate unit count
          const userUnits = await Unit.countDocuments({ owner: user.username });
          
          const filteredLevies = adminLevies
            .filter(levy => levy.enabled)
            .map(levy => ({
              ...levy,
              userAmount: levy.amount * userUnits
            }));
            
          console.log('Sending filtered admin levies:', filteredLevies);
          return res.status(200).json({ adminLevies: filteredLevies });
        }
        
        // For admin/secretary/guest, return all levies
        console.log('Sending all admin levies to authorized role');
        
        // Make sure each levy has all required fields
        const processedLevies = adminLevies.map(levy => ({
          id: levy.id || '',
          title: levy.title || '',
          description: levy.description || '',
          amount: levy.amount || 0,
          frequency: levy.frequency || '',
          enabled: levy.enabled !== undefined ? levy.enabled : true,
          // Add any other fields that might be expected by the frontend
        }));
        
        console.log('Processed levies sample:', processedLevies[0]);
        res.status(200).json({ adminLevies: processedLevies });
      } catch (error) {
        console.error('Admin levies fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch admin levies', details: error.message });
      }
      break;

    // Restrict POST, PUT, DELETE to admin only
    case 'POST':
    case 'PUT':
    case 'DELETE':
      if (!['admin', 'secretary'].includes(user.role)) {
        return res.status(403).json({ error: 'Unauthorized' });
      }
      
      try {
        const levy = await AdminLevy.create(body);
        res.status(201).json(levy);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create admin levy' });
      }
      break;

    case 'PUT':
      try {
        const updatedLevy = await AdminLevy.findOneAndUpdate(
          { id: body.id },
          body,
          { new: true }
        );
        if (!updatedLevy) {
          return res.status(404).json({ error: 'Admin levy not found' });
        }
        res.status(200).json(updatedLevy);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update admin levy' });
      }
      break;

    case 'DELETE':
      try {
        const deletedLevy = await AdminLevy.findOneAndDelete({ id: body.id });
        if (!deletedLevy) {
          return res.status(404).json({ error: 'Admin levy not found' });
        }
        res.status(200).json({ message: 'Admin levy deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete admin levy' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}