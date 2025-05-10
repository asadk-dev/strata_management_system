import { Schema, model, models } from 'mongoose';

const unitSchema = new Schema({
  unitNumber: { type: String, required: true, unique: true },
  floor: { type: Number, required: true },
  owner: { type: String },
  bedrooms: { type: Number, required: true },
  bathrooms: { type: Number, required: true },
  carSpaces: { type: Number, required: true },
  size: { type: Number, required: true }
}, { collection: 'units' });

const Unit = models.units || model('units', unitSchema);
export default Unit;