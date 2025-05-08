import { Schema, model, models } from 'mongoose';

const transactionSchema = new Schema({
  id: String,
  date: Date,
  type: String,
  description: String,
  amount: Number,
  unitNumber: String,
  chargedTo: String
});

const feeSchema = new Schema({
  owner: String,
  lastUpdated: Date,
  status: String,
  amount: Number
});

const fundSchema = new Schema({
  balance: { type: Number, default: 0 },
  transactions: [transactionSchema],
  fees: { type: Map, of: feeSchema },
  levies: [{ type: Schema.Types.Mixed }]
});

const userBalanceSchema = new Schema({
  balance: { type: Number, default: 0 },
  levies: [{ type: Schema.Types.Mixed }]
});

const financeSchema = new Schema({
  funds: {
    capitalWorks: fundSchema,
    administration: fundSchema
  },
  userBalances: { type: Map, of: userBalanceSchema }
});

const Finance = models.finances || model('finances', financeSchema);
export default Finance;