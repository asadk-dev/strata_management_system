import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const dataFilePath = path.join(process.cwd(), 'data', 'contact.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(process.cwd(), 'data'))) {
  try {
    fs.mkdirSync(path.join(process.cwd(), 'data'));
    console.log('Created data directory');
  } catch (error) {
    console.error('Error creating data directory:', error);
  }
}

// Ensure contact.json exists
if (!fs.existsSync(dataFilePath)) {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify({ messages: [] }));
    console.log('Created contact.json file');
  } catch (error) {
    console.error('Error creating contact.json:', error);
  }
}

const readContactData = () => {
  try {
    const fileContents = fs.readFileSync(dataFilePath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading contact data:', error);
    return { messages: [] };
  }
};

const writeContactData = (data) => {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
    console.log('Successfully wrote contact data');
  } catch (error) {
    console.error('Error writing contact data:', error);
    throw error;
  }
};

// Helper function to validate contact form data
const validateContactData = (data) => {
  const { name, email, subject, message } = data;
  
  // Validate input
  if (!name || !email || !subject || !message) {
    return { valid: false, error: 'Missing required fields' };
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }
  
  return { valid: true };
};

export default async function handler(req, res) {
  console.log('Received request:', req.method);
  
  switch (req.method) {
    case 'GET':
      try {
        console.log('Processing GET request');
        const { name, email, subject, message } = req.query;
        
        // Check if this is a form submission or a request to view messages
        if (name && email && subject && message) {
          console.log('GET request with form data:', { name, email, subject, message });
          
          // Validate the data
          const validation = validateContactData({ name, email, subject, message });
          if (!validation.valid) {
            console.log('Validation failed:', validation.error);
            return res.status(400).json({ error: validation.error });
          }
          
          // Process the form submission
          const data = readContactData();
          const newMessage = {
            id: uuidv4(),
            name,
            email,
            subject,
            message,
            date: new Date().toISOString(),
            status: 'New'
          };

          console.log('Adding new message:', newMessage);
          data.messages.push(newMessage);
          writeContactData(data);

          console.log('Successfully processed contact form via GET');
          res.status(201).json({ message: 'Contact form submitted successfully' });
        } else {
          // This is a request to view messages (admin functionality)
          // For now, we'll just return a success message
          res.status(200).json({ message: 'GET request received' });
        }
      } catch (error) {
        console.error('Error in GET handler:', error);
        res.status(500).json({ error: 'Failed to process request', details: error.message });
      }
      break;
      
    case 'POST':
      try {
        console.log('Processing POST request');
        const { name, email, subject, message } = req.body;
        console.log('Received data:', { name, email, subject, message });

        // Validate the data
        const validation = validateContactData({ name, email, subject, message });
        if (!validation.valid) {
          console.log('Validation failed:', validation.error);
          return res.status(400).json({ error: validation.error });
        }

        const data = readContactData();
        const newMessage = {
          id: uuidv4(),
          name,
          email,
          subject,
          message,
          date: new Date().toISOString(),
          status: 'New'
        };

        console.log('Adding new message:', newMessage);
        data.messages.push(newMessage);
        writeContactData(data);

        console.log('Successfully processed contact form via POST');
        res.status(201).json({ message: 'Contact form submitted successfully' });
      } catch (error) {
        console.error('Error in POST handler:', error);
        res.status(500).json({ error: 'Failed to save contact data', details: error.message });
      }
      break;

    default:
      console.log('Method not allowed:', req.method);
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
} 