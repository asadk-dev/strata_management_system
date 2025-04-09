import fs from 'fs';
import path from 'path';
import { getUser } from '../../utils/auth';

const unitsFile = path.join(process.cwd(), 'data', 'units.json');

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

// Helper function to write units data
const saveUnitsData = (data) => {
  fs.writeFileSync(unitsFile, JSON.stringify(data, null, 2), 'utf8');
};

// Helper function to read users data
const getUsersData = () => {
  const fileContents = fs.readFileSync(usersFilePath, 'utf8');
  return JSON.parse(fileContents);
};

export default async function handler(req, res) {
  const user = getUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // Ensure data directory exists
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (req.method === 'GET') {
    try {
      const { action } = req.query;
      const { units } = getUnitsData();
      
      if (action === 'my-units') {
        // For my-units action, only return the user's own units
        const userUnits = units.filter(unit => unit.owner === user.username);
        console.log('Returning user units:', userUnits); // Debug log
        res.status(200).json({ units: userUnits });
      } else {
        // For regular GET, return filtered units based on role
        const filteredUnits = (user.role === 'admin' || user.role === 'secretary')
          ? units
          : units.filter(unit => unit.owner === user.username);

        console.log('Returning units:', filteredUnits); // Debug log
        res.status(200).json(filteredUnits);
      }
    } catch (error) {
      console.error('Error in GET /api/units:', error);
      res.status(500).json({ error: 'Failed to fetch units' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
