import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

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

  switch (req.method) {
    case 'GET':
      try {
        const { documents } = getDocumentsData();
        // Filter documents based on user role and unit number
        const filteredDocuments = documents.filter(doc => {
          if (user.role === 'admin') return true;
          return doc.unitNumber === user.unitNumber;
        });
        res.status(200).json(filteredDocuments);
      } catch (error) {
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
        res.status(500).json({ error: 'Error creating document' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}