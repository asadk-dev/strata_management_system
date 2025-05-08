import formidable from 'formidable';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import dbConnect from '../../lib/mongoose';
import Document from '../../models/Document';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await dbConnect();

    // Create base documents directory and type-specific subdirectories
    const baseDir = path.join(process.cwd(), 'public', 'documents');
    const generalDir = path.join(baseDir, 'general');
    const financialDir = path.join(baseDir, 'financial');
    
    [baseDir, generalDir, financialDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });

    const form = formidable({
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024,
    });

    form.parse(req, async (err, fields, files) => {
      if (err) {
        console.error('Form parsing error:', err);
        return res.status(500).json({ error: 'Failed to process upload' });
      }

      const file = files.file;
      if (!file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      try {
        const docId = uuidv4();
        const fileName = `${Date.now()}_${docId}${path.extname(file.originalFilename)}`;
        const documentType = fields.type || 'general';
        const targetDir = path.join(baseDir, documentType);
        const newPath = path.join(targetDir, fileName);

        // Move file to appropriate directory
        await fs.promises.rename(file.filepath, newPath);

        // Create document record in database
        const document = new Document({
          id: docId,
          title: fields.title,
          type: documentType,
          unitNumber: fields.unitNumber || 'all',
          uploadedBy: fields.uploadedBy,
          uploadedAt: new Date(),
          fileName: fileName,
          path: `/documents/${documentType}/${fileName}`
        });

        await document.save();

        res.status(200).json({ 
          success: true, 
          document: document.toObject()
        });
      } catch (error) {
        console.error('Document creation error:', error);
        // If there's an error, try to clean up the uploaded file
        if (fs.existsSync(newPath)) {
          fs.unlinkSync(newPath);
        }
        res.status(500).json({ error: 'Failed to save document' });
      }
    });
  } catch (error) {
    console.error('Handler error:', error);
    res.status(500).json({ error: 'Server error' });
  }
}