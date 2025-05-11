import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import dbConnect from '../../lib/mongoose';
import Document from '../../models/Document';
import { v4 as uuidv4 } from 'uuid';
import { isGuest } from '../../utils/auth';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  await dbConnect();
  
  // Block non-GET requests for guest users
  if (req.method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const form = formidable({
    uploadDir: path.join(process.cwd(), 'public', 'documents', 'tmp'),
    keepExtensions: true,
  });

  fs.mkdirSync(form.uploadDir, { recursive: true });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      res.status(500).json({ error: 'Error parsing form data' });
      return;
    }

    // --- Always use first value if field is array ---
    function getField(field) {
      if (Array.isArray(field)) return field[0];
      return field;
    }

    const title = getField(fields.title);
    const type = getField(fields.type);
    const unitNumber = getField(fields.unitNumber);
    const uploadedBy = getField(fields.uploadedBy);

    // --- Handle formidable v3+ file array ---
    let file = files.file;
    if (Array.isArray(file)) file = file[0];
    if (!file) {
      const fileKeys = Object.keys(files);
      if (fileKeys.length > 0) {
        file = files[fileKeys[0]];
        if (Array.isArray(file)) file = file[0];
      }
    }

    if (!file || !file.originalFilename) {
      res.status(400).json({ error: 'No file uploaded or filename missing' });
      return;
    }
    if (!title || !type || !unitNumber || !uploadedBy) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const ext = path.extname(file.originalFilename);
    const filename = `${Date.now()}_${uuidv4()}${ext}`;
    const destDir = path.join(process.cwd(), 'public', 'documents', type);
    const destPath = path.join(destDir, filename);

    fs.mkdirSync(destDir, { recursive: true });

    fs.renameSync(file.filepath, destPath);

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
      if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
      res.status(500).json({ error: 'Failed to save document' });
    }
  });
}