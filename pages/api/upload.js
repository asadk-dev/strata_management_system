import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import dbConnect from '../../lib/mongoose';
import Document from '../../models/Document';
import { v4 as uuidv4 } from 'uuid';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  await dbConnect();

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  // CHANGE HERE: use formidable() instead of new formidable.IncomingForm()
  const form = formidable({
    uploadDir: path.join(process.cwd(), 'public', 'documents', 'tmp'),
    keepExtensions: true,
  });

  // Ensure upload directory exists
  fs.mkdirSync(form.uploadDir, { recursive: true });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      return res.status(500).json({ error: 'Error parsing form data' });
    }

    const { title, type, unitNumber, uploadedBy } = fields;

    // Formidable v3+ returns files as an object, but the key may not always be 'file'
    // Try to get the first file if files.file is undefined
    let file = files.file;
    if (!file) {
      // Try to get the first file in files object
      const fileKeys = Object.keys(files);
      if (fileKeys.length > 0) {
        file = files[fileKeys[0]];
      }
    }

    // Defensive: check file and originalFilename
    if (!file || !file.originalFilename) {
      return res.status(400).json({ error: 'No file uploaded or filename missing' });
    }

    if (!title || !type || !unitNumber || !uploadedBy) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Generate a unique filename
    const ext = path.extname(file.originalFilename);
    const filename = `${Date.now()}_${uuidv4()}${ext}`;
    const destDir = path.join(process.cwd(), 'public', 'documents', type);
    const destPath = path.join(destDir, filename);

    // Ensure destination directory exists
    fs.mkdirSync(destDir, { recursive: true });

    // Move file from tmp to destination
    fs.renameSync(file.filepath, destPath);

    // Save document in MongoDB
    const doc = new Document({
      id: uuidv4(),
      title,
      type,
      unitNumber,
      uploadedBy,
      uploadedAt: new Date(),
      fileName: filename,
      path: `/documents/${type}/${filename}`,
    });

    try {
      await doc.save();
      res.status(201).json({ document: doc });
    } catch (error) {
      // Clean up file if DB save fails
      if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
      res.status(500).json({ error: 'Failed to save document' });
    }
  });
}