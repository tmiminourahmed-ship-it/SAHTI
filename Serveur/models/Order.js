const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // Optional in test flow (no auth)
    required: false,
  },
  pharmacyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin', // Admin = pharmacie
    required: true,
  },
  ordonnanceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ordonnance',
    // Optional in test flow
    required: false,
  },
  livreurId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Livreur',
    required: false,
  },
  medicaments: [{
    type: String,
    // Optional in test flow
    required: false,
  }],
  // Coordonnées de contact côté client (si pas d'utilisateur authentifié)
  contactName: { type: String, required: false },
  contactEmail: { type: String, required: false },
  contactPhone: { type: String, required: false },
  status: {
    type: String,
    enum: ['En attente', 'Validée', 'Préparée', 'En livraison', 'Livrée'],
    default: 'En attente',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  deliveredAt: {
    type: Date,
    required: false,
  },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
