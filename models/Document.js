import { Schema, model, models } from 'mongoose';

const documentSchema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  type: { type: String, required: true },
  unitNumber: { type: String, required: true },
  uploadedBy: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  fileName: { type: String, required: true },
  path: { type: String, required: true }
});

const Document = models.documents || model('documents', documentSchema);
export default Document;