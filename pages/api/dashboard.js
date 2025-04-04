import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const usersFilePath = path.join(process.cwd(), 'data', 'users.json');
    const usersData = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));

    // In a real application, these would come from your database
    const stats = {
      totalUsers: usersData.users.length,
      pendingMaintenance: 3,
      unreadMessages: 5,
      upcomingPayments: 2,
      recentActivity: [
        {
          type: 'maintenance',
          title: 'New Maintenance Request',
          description: 'Unit 301 - Plumbing Issue',
          time: '2 hours ago'
        },
        {
          type: 'payment',
          title: 'Payment Received',
          description: 'Quarterly Levy - Unit 205',
          time: '5 hours ago'
        },
        {
          type: 'forum',
          title: 'New Forum Post',
          description: 'Building BBQ Event',
          time: '1 day ago'
        }
      ]
    };

    res.status(200).json(stats);
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
}