import { Schema, model, models } from 'mongoose';

const adminLevySchema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  frequency: { type: String, required: true },
  dayOfWeek: { type: Number },
  enabled: { type: Boolean, default: true }
});

const AdminLevy = models.AdminLevy || model('AdminLevy', adminLevySchema);
export default AdminLevy;