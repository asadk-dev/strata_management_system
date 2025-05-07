import { Schema, model, models } from 'mongoose';

const transactionSchema = new Schema({
  id: { type: String, required: true },
  date: { type: Date, default: Date.now },
  type: { type: String, required: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  unitNumber: { type: String },
  category: { type: String }
});

const fundSchema = new Schema({
  balance: { type: Number, default: 0 },
  transactions: [transactionSchema]
});

const financeSchema = new Schema({
  capitalWorks: fundSchema,
  administrative: fundSchema,
  sinkingFund: fundSchema
});

const Finance = models.finances || model('finances', financeSchema);
export default Finance;