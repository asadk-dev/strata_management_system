import { Schema, model, models } from 'mongoose';

const transactionSchema = new Schema({
  id: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  unitNumber: { type: String },
  createdBy: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Transaction = models.transactions || model('transactions', transactionSchema);
export default Transaction;