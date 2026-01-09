const mongoose = require('mongoose');

const stockTransactionSchema = new mongoose.Schema({
  medication: { type: mongoose.Schema.Types.ObjectId, ref: 'Medication', required: true },
  type: { type: String, enum: ['restock','dispense','adjust'], required: true },
  quantity: { type: Number, required: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
  note: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('StockTransaction', stockTransactionSchema);
