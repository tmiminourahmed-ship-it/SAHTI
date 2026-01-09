const mongoose = require('mongoose');

const ordonnanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // optionnel en mode test (commande sans auth)
    required: false,
  },
  imageUrl: {
    type: String,
    required: true,
  },
  medicaments: [{
    type: String,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Ordonnance', ordonnanceSchema);
