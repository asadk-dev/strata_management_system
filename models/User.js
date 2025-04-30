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
});

const User = models.User || model('User', userSchema);
export default User;