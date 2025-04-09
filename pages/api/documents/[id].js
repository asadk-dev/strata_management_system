import fs from 'fs';
import path from 'path';

const documentsFile = path.join(process.cwd(), 'data', 'documents.json');

// Helper function to read documents data
const getDocumentsData = () => {
  const fileContents = fs.readFileSync(documentsFile, 'utf8');
  return JSON.parse(fileContents);
};

// Helper function to write documents data
const writeDocumentsData = (data) => {
  fs.writeFileSync(documentsFile, JSON.stringify(data, null, 2));
};

// Helper function to get user from request
const getUser = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;

  try {
    const user = JSON.parse(atob(authHeader.split(' ')[1]));
    return user;
  } catch (error) {
    return null;
  }
};

export default async function handler(req, res) {
  const user = getUser(req);
  
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const { id } = req.query;
  const { documents } = getDocumentsData();
  const documentIndex = documents.findIndex(doc => doc.id === id);

  if (documentIndex === -1) {
    return res.status(404).json({ error: 'Document not found' });
  }

  // Check if user has access to this document
  // Admin, secretary, and treasurer can access any document
  // Regular users can only access documents for their unit
  if (user.role === 'user' && documents[documentIndex].unitNumber !== user.unitNumber) {
    return res.status(403).json({ error: 'Access denied' });
  }

  switch (req.method) {
    case 'GET':
      res.status(200).json(documents[documentIndex]);
      break;

    case 'DELETE':
      // Check permissions for deletion
      const document = documents[documentIndex];
      const canDelete = user.role === 'admin' || 
        (user.role === 'secretary' && document.type === 'general') ||
        (user.role === 'treasurer' && document.type === 'financial');

      if (!canDelete) {
        return res.status(403).json({ error: 'You do not have permission to delete this type of document' });
      }

      try {
        // Delete the file from the filesystem
        const filePath = path.join(process.cwd(), 'public', documents[documentIndex].path);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }

        // Remove from documents.json
        documents.splice(documentIndex, 1);
        writeDocumentsData({ documents });
        res.status(200).json({ message: 'Document deleted successfully' });
      } catch (error) {
        console.error('Error deleting document:', error);
        res.status(500).json({ error: 'Error deleting document: ' + error.message });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}