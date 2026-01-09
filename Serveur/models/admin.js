const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  adresse: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  pharmacieNom: { type: String, required: true },
  pharmacieAdresse: { type: String, required: true },
  pharmacieTel: { type: String },
  pharmacieLicence: { type: String },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  image: { type: String },
  horaires: { 
    lundi: { open: String, close: String },
    mardi: { open: String, close: String },
    mercredi: { open: String, close: String },
    jeudi: { open: String, close: String },
    vendredi: { open: String, close: String },
    samedi: { open: String, close: String },
    dimanche: { open: String, close: String },
  },
  isOpen: { type: Boolean, default: false } // ← statut ouvert/fermé
}, { timestamps: true });

adminSchema.index({ location: '2dsphere' });

// Hash password
adminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password
adminSchema.methods.comparePassword = function(password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('Admin', adminSchema);
