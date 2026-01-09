const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  dosageForm: String,       // ex : comprimé, sirop...
  strength: String,         // ex : 500 mg
  category: String,
  price: Number,
  quantityInStock: { type: Number, default: 0 },
  batchNumber: String,
  expiryDate: Date,
  supplier: String,
  pharmacyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin', // Lié à la pharmacie
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Medication', medicationSchema);
