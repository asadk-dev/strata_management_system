import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const documentsFile = path.join(process.cwd(), 'data', 'documents.json');

// Helper function to read documents data
const getDocumentsData = () => {
  try {
    if (!fs.existsSync(documentsFile)) {
      // Create the file if it doesn't exist
      const initialData = { documents: [] };
      fs.writeFileSync(documentsFile, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const fileContents = fs.readFileSync(documentsFile, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading documents file:', error);
    return { documents: [] };
  }
};

// Helper function to write documents data
const writeDocumentsData = (data) => {
  try {
    fs.writeFileSync(documentsFile, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing documents file:', error);
    throw error;
  }
};

// Helper function to get user from request
const getUser = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;

  try {
    const user = JSON.parse(atob(authHeader.split(' ')[1]));
    return user;
  } catch (error) {
    console.error('Error parsing user from auth header:', error);
    return null;
  }
};

export default async function handler(req, res) {
  try {
    const user = getUser(req);
    
    if (!user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    switch (req.method) {
      case 'GET':
        try {
          const { documents } = getDocumentsData();
          // Filter documents based on user role and permissions
          const filteredDocuments = documents.filter(doc => {
            if (user.role === 'admin') return true; // Admin can see all documents
            if (user.role === 'treasurer' && doc.type === 'financial') return true;
            if (user.role === 'secretary' && doc.type === 'general') return true;
            if (user.role === 'committee_member' && (doc.type === 'general' || doc.type === 'financial')) return true;
            if (user.role === 'chairperson' && doc.type === 'general') return true;
            if (user.role === 'user' && (doc.type === 'general' || doc.type === 'financial') && doc.unitNumber === user.unitNumber) return true;
            return false;
          });
          res.status(200).json(filteredDocuments);
        } catch (error) {
          console.error('Error in GET documents:', error);
          res.status(500).json({ error: 'Error reading documents' });
        }
        break;

      case 'POST':
        try {
          // Only admin can upload documents
          if (user.role !== 'admin') {
            return res.status(403).json({ error: 'Only admin can upload documents' });
          }

          const { title, type, unitNumber, fileName } = req.body;
          if (!title || !type || !unitNumber || !fileName) {
            return res.status(400).json({ error: 'Missing required fields' });
          }

          const newDocument = {
            id: uuidv4(),
            title,
            type,
            unitNumber,
            uploadedBy: user.username,
            uploadedAt: new Date().toISOString(),
            fileName,
            path: `/documents/${type}/${fileName}`
          };

          const data = getDocumentsData();
          data.documents.push(newDocument);
          writeDocumentsData(data);

          res.status(201).json(newDocument);
        } catch (error) {
          console.error('Error in POST documents:', error);
          res.status(500).json({ error: 'Error creating document' });
        }
        break;

      default:
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('Error in documents API:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}