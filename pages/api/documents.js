import dbConnect from '../../lib/mongoose';
import Document from '../../models/Document';

export default async function handler(req, res) {
  await dbConnect();

  try {
    const documents = await Document.find({}).lean();
    res.status(200).json({ documents }); // Return as object with documents array
  } catch (error) {
    console.error('Documents fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
}