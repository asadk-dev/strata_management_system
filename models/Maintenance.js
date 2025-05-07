import { Schema, model, models } from 'mongoose';

const maintenanceSchema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  unitNumber: { type: String, required: true },
  priority: { type: String, required: true },
  status: { type: String, required: true },
  createdBy: { type: String, required: true },
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  charge: { type: Number },
  paid: { type: Boolean },
  paidAt: { type: Date }
});

const Maintenance = models.maintenances || model('maintenances', maintenanceSchema);
export default Maintenance;