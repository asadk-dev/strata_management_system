import { Schema, model, models } from 'mongoose';

const levySchema = new Schema({
  id: { type: String, required: true, unique: true },
  maintenanceId: { type: String },
  title: { type: String, required: true },
  description: { type: String, required: true },
  unitNumber: { type: String, required: true },
  amount: { type: Number, required: true },
  chargedTo: { type: String, required: true },
  chargedBy: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  status: { type: String, required: true }
});

const Levy = models.levys || model('levys', levySchema);
export default Levy;