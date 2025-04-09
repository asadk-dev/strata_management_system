import fs from 'fs';
import path from 'path';
import formidable from 'formidable';

export const config = {
  api: {
    bodyParser: false,
  },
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
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = getUser(req);
  if (!user || (user.role !== 'admin' && user.role !== 'secretary' && user.role !== 'treasurer')) {
    return res.status(401).json({ error: 'Not authorized' });
  }

  try {
    // Ensure upload directories exist
    const baseDir = path.join(process.cwd(), 'public/documents');
    const tempDir = path.join(baseDir, 'temp');
    const generalDir = path.join(baseDir, 'general');
    const financialDir = path.join(baseDir, 'financial');

    [baseDir, tempDir, generalDir, financialDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });

    // Create formidable form instance with options
    const form = formidable({
      uploadDir: tempDir,
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB limit
      filename: (name, ext, part, form) => {
        return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}${ext}`;
      }
    });

    // Parse the form using Promise
    const [fields, files] = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        resolve([fields, files]);
      });
    });

    // Get the uploaded file (in v3.5.2, files.file is an array)
    const file = files.file?.[0];
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Get the document type from fields (in v3.5.2, fields values are arrays)
    const type = fields.type?.[0] || 'general';
    
    // Ensure the target directory exists
    const targetDir = path.join(baseDir, type);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    
    // Get the filename and set up target path
    const fileName = path.basename(file.filepath);
    const targetPath = path.join(targetDir, fileName);

    // Move the file to its final location
    await fs.promises.rename(file.filepath, targetPath);
    
    res.status(200).json({ fileName });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Error uploading file' });
  }
}