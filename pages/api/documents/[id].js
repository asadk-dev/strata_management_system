import dbConnect from '../../../lib/mongoose';
import Document from '../../../models/Document';
import path from 'path';
import fs from 'fs';
import { getUser, isGuest } from '../../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;
  const { method } = req;
  
  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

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
    
    // For guests, check if the document is for all units
    if (user.role === 'guest' && document.unitNumber !== 'all') {
      return res.status(403).json({ error: 'Access denied' });
    }

    switch (method) {
      case 'GET':
        res.status(200).json(document);
        break;

      case 'DELETE':
        const canDelete = (user.role === 'admin' || 
          (user.role === 'secretary' && document.type === 'general') ||
          (user.role === 'treasurer' && document.type === 'financial')) && user.role !== 'guest';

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