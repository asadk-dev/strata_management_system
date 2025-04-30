import dbConnect from '../../../lib/mongoose';
import Document from '../../../models/Document';
import path from 'path';
import fs from 'fs';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;
  
  const getUser = (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return null;
    try {
      return JSON.parse(atob(authHeader.split(' ')[1]));
    } catch (error) {
      return null;
    }
  };

  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const document = await Document.findOne({ id });
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check access permissions
    if (user.role === 'user' && document.unitNumber !== user.unitNumber) {
      return res.status(403).json({ error: 'Access denied' });
    }

    switch (req.method) {
      case 'GET':
        res.status(200).json(document);
        break;

      case 'DELETE':
        const canDelete = user.role === 'admin' || 
          (user.role === 'secretary' && document.type === 'general') ||
          (user.role === 'treasurer' && document.type === 'financial');

        if (!canDelete) {
          return res.status(403).json({ error: 'Not authorized to delete this document' });
        }

        try {
          // Delete file from filesystem
          const filePath = path.join(process.cwd(), 'public', document.path);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }

          await Document.deleteOne({ id });
          res.status(200).json({ message: 'Document deleted successfully' });
        } catch (error) {
          res.status(500).json({ error: 'Failed to delete document file' });
        }
        break;

      default:
        res.setHeader('Allow', ['GET', 'DELETE']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to process request' });
  }
}