const Medication = require('../models/Medication');
const StockTransaction = require('../models/StockTransaction');

// Créer un médicament (lié à la pharmacie connectée)
exports.createMedication = async (req, res) => {
  try {
    const med = await Medication.create({
      ...req.body,
      pharmacyId: req.user.id
    });
    res.status(201).json(med);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Récupérer tous les médicaments de la pharmacie connectée
exports.getAll = async (req, res) => {
  try {
    const meds = await Medication.find({ pharmacyId: req.user.id });
    res.json(meds);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Récupérer un médicament par ID (vérifie la pharmacie)
exports.getById = async (req, res) => {
  const med = await Medication.findOne({ _id: req.params.id, pharmacyId: req.user.id });
  if (!med) return res.status(404).json({ message: 'Médicament non trouvé ou accès interdit' });
  res.json(med);
};

// Mettre à jour un médicament
exports.updateMedication = async (req, res) => {
  const med = await Medication.findOneAndUpdate(
    { _id: req.params.id, pharmacyId: req.user.id },
    req.body,
    { new: true }
  );
  if (!med) return res.status(404).json({ message: 'Médicament non trouvé ou accès interdit' });
  res.json(med);
};

// Supprimer un médicament + ses transactions
exports.deleteMedication = async (req, res) => {
  const med = await Medication.findOne({ _id: req.params.id, pharmacyId: req.user.id });
  if (!med) return res.status(404).json({ message: 'Médicament non trouvé ou accès interdit' });

  await StockTransaction.deleteMany({ medication: med._id });
  await med.deleteOne();
  res.json({ message: 'Médicament et transactions associées supprimés' });
};

// Ajouter une transaction de stock
exports.stockTransaction = async (req, res) => {
  let { type, quantity, note } = req.body;
  quantity = Number(quantity);
  if (isNaN(quantity) || quantity < 0) return res.status(400).json({ message: 'Quantité invalide' });

  const med = await Medication.findOne({ _id: req.params.id, pharmacyId: req.user.id });
  if (!med) return res.status(404).json({ message: 'Médicament non trouvé ou accès interdit' });

  if (type === 'restock') med.quantityInStock += quantity;
  else if (type === 'dispense') med.quantityInStock -= quantity;
  else if (type === 'adjust') med.quantityInStock = quantity;

  await med.save();

  const trx = await StockTransaction.create({
    medication: med._id,
    type,
    quantity,
    performedBy: req.user.id,
    note
  });

  res.json({ medication: med, transaction: trx });
};

// Récupérer toutes les transactions d’un médicament
exports.getTransactionsByMedication = async (req, res) => {
  try {
    const med = await Medication.findOne({ _id: req.params.id, pharmacyId: req.user.id });
    if (!med) return res.status(404).json({ message: 'Médicament non trouvé ou accès interdit' });

    const transactions = await StockTransaction.find({ medication: med._id }).populate('performedBy', 'name email');
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
