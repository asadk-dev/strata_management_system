import { Schema, model, models } from 'mongoose';

const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  unitNumber: { type: String },
  primaryContact: { type: Boolean, default: true }
}, { strict: false }); // Add this option to allow additional fields that might exist in your data
const User = models.users || model('users', userSchema);
export default User;
