import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { getUser } from '../../utils/auth';

const documentsFile = path.join(process.cwd(), 'data', 'documents.json');
const unitsFile = path.join(process.cwd(), 'data', 'units.json');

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

// Helper function to read units data
const getUnitsData = () => {
  try {
    if (!fs.existsSync(unitsFile)) {
      // Initialize with empty units array if file doesn't exist
      const initialData = { units: [] };
      fs.writeFileSync(unitsFile, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const fileContents = fs.readFileSync(unitsFile, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading units data:', error);
    return { units: [] };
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
          console.log('All documents:', documents);
          console.log('User requesting documents:', user);
          
          // Get user's owned units
          const { units } = getUnitsData();
          const userOwnedUnits = units
            .filter(unit => unit.owner === user.username)
            .map(unit => unit.unitNumber);
          
          console.log(`User ${user.username} owns units:`, userOwnedUnits);
          
          // Filter documents based on user role and permissions
          const filteredDocuments = documents.filter(doc => {
            if (user.role === 'admin') return true; // Admin can see all documents
            
            // Check document type permissions
            const hasTypePermission = 
              (user.role === 'treasurer' && doc.type === 'financial') ||
              (user.role === 'secretary' && doc.type === 'general') ||
              (user.role === 'committee_member' && (doc.type === 'general' || doc.type === 'financial')) ||
              (user.role === 'chairperson' && doc.type === 'general') ||
              (user.role === 'user' && (doc.type === 'general' || doc.type === 'financial'));
            
            console.log(`Document ${doc.title} (type: ${doc.type}, unit: ${doc.unitNumber}): hasTypePermission = ${hasTypePermission}`);
            
            if (!hasTypePermission) return false;
            
            // For regular users, check unit number
            if (user.role === 'user') {
              // Show documents for "all" units or units owned by the user
              const docUnit = String(doc.unitNumber);
              const shouldShow = docUnit === 'all' || userOwnedUnits.includes(docUnit);
              console.log(`User ${user.username} (owns units: ${userOwnedUnits.join(', ')}): shouldShow = ${shouldShow} for document ${doc.title} (unit: ${docUnit})`);
              return shouldShow;
            }
            
            // For other roles with type permission, show all documents including "all" units
            return true;
          });
          
          console.log('Filtered documents:', filteredDocuments);
          res.status(200).json(filteredDocuments);
        } catch (error) {
          console.error('Error in GET documents:', error);
          res.status(500).json({ error: 'Error reading documents' });
        }
        break;

      case 'POST':
        try {
          // Check if user has permission to upload this type of document
          const { title, type, unitNumber, fileName } = req.body;
          if (!title || !type || !unitNumber || !fileName) {
            return res.status(400).json({ error: 'Missing required fields' });
          }

          // Check permissions based on role and document type
          const canUpload = user.role === 'admin' || 
            (user.role === 'secretary' && type === 'general') ||
            (user.role === 'treasurer' && type === 'financial');

          if (!canUpload) {
            return res.status(403).json({ error: 'You do not have permission to upload this type of document' });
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