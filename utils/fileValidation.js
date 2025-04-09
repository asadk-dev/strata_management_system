const path = require('path');

const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png'
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function validateFile(file) {
  const errors = [];

  if (!file) {
    errors.push('No file uploaded');
    return errors;
  }

  if (!ALLOWED_FILE_TYPES.includes(file.mimetype)) {
    errors.push('Invalid file type. Allowed types: PDF, DOC, DOCX, JPG, PNG');
  }

  if (file.size > MAX_FILE_SIZE) {
    errors.push('File size exceeds 5MB limit');
  }

  const ext = path.extname(file.originalname).toLowerCase();
  if (!['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'].includes(ext)) {
    errors.push('Invalid file extension');
  }

  return errors;
}

module.exports = { validateFile };