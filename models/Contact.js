import { Schema, model, models } from 'mongoose';

const contactSchema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  date: { type: Date, default: Date.now },
  status: { type: String, default: 'New' }
});

const Contact = models.contacts || model('contacts', contactSchema);
export default Contact;