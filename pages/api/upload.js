import dbConnect from '../../lib/mongoose';
import Document from '../../models/Document';

export default async function handler(req, res) {
  await dbConnect();
  const { method, body, headers } = req;

  const getUser = () => {
    const authHeader = headers.authorization;
    if (!authHeader) return null;
    try {
      return JSON.parse(atob(authHeader.split(' ')[1]));
    } catch (error) {
      return null;
    }
  };

  const user = getUser();
  if (!user || !['admin', 'secretary'].includes(user.role)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  if (method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const document = await Document.create({
      ...body,
      uploadedBy: user.username,
      uploadedAt: new Date()
    });
    res.status(201).json(document);
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload document' });
  }
}