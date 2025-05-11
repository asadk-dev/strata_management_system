import dbConnect from '../../lib/mongoose';
import Maintenance from '../../models/Maintenance';
import Document from '../../models/Document';
import Forum from '../../models/Forum';

export default async function handler(req, res) {
  await dbConnect();
  const { method } = req;

  if (method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const [maintenance, documents, forums] = await Promise.all([
      Maintenance.find().sort({ createdAt: -1 }).limit(5),
      Document.find().sort({ uploadedAt: -1 }).limit(5),
      Forum.find().sort({ createdAt: -1 }).limit(5)
    ]);

    res.status(200).json({
      recentMaintenance: maintenance,
      recentDocuments: documents,
      recentForums: forums
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
}