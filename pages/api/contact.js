import fs from 'fs';
import path from 'path';

const CONTACT_FILE = path.join(process.cwd(), 'data', 'contact.json');

// Helper function to read contact data
function getContactData() {
  if (!fs.existsSync(CONTACT_FILE)) {
    return { messages: [] };
  }
  const fileContent = fs.readFileSync(CONTACT_FILE, 'utf8');
  return JSON.parse(fileContent);
}

// Helper function to write contact data
function writeContactData(data) {
  fs.writeFileSync(CONTACT_FILE, JSON.stringify(data, null, 2));
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const data = getContactData();
      res.status(200).json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch contact messages' });
    }
  } else if (req.method === 'POST') {
    try {
      const { name, email, subject, message } = req.body;
      
      if (!name || !email || !subject || !message) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      const data = getContactData();
      const newMessage = {
        id: Date.now().toString(),
        name,
        email,
        subject,
        message,
        date: new Date().toISOString(),
        status: 'new'
      };

      data.messages.push(newMessage);
      writeContactData(data);

      res.status(200).json({ message: 'Your message has been received. We will get back to you soon.' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to save contact message' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
} 