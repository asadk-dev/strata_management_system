import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const dataFilePath = path.join(process.cwd(), 'data', 'contact.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(process.cwd(), 'data'))) {
  fs.mkdirSync(path.join(process.cwd(), 'data'));
}

// Ensure contact.json exists
if (!fs.existsSync(dataFilePath)) {
  fs.writeFileSync(dataFilePath, JSON.stringify({ messages: [] }));
}

const readContactData = () => {
  const fileContents = fs.readFileSync(dataFilePath, 'utf8');
  return JSON.parse(fileContents);
};

const writeContactData = (data) => {
  fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
};

export default async function handler(req, res) {
  switch (req.method) {
    case 'POST':
      try {
        const { name, email, subject, message } = req.body;

        // Validate input
        if (!name || !email || !subject || !message) {
          return res.status(400).json({ error: 'Missing required fields' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return res.status(400).json({ error: 'Invalid email format' });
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

        data.messages.push(newMessage);
        writeContactData(data);

        res.status(201).json({ message: 'Contact form submitted successfully' });
      } catch (error) {
        console.error('Error saving contact data:', error);
        res.status(500).json({ error: 'Failed to save contact data' });
      }
      break;

    default:
      res.setHeader('Allow', ['POST']);
      res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
} 