const Admin = require('../models/admin');
const jwt = require('jsonwebtoken');

// Création token
const createToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// Register
exports.register = async (req, res) => {
  try {
    let { name, adresse, email, password, pharmacieNom, pharmacieAdresse, pharmacieTel, pharmacieLicence, lng, lat, horaires, longitude, latitude } = req.body;
    // Accepte aussi longitude/latitude
    if (lng === undefined && longitude !== undefined) lng = longitude;
    if (lat === undefined && latitude !== undefined) lat = latitude;

    const parsedLng = parseFloat(lng);
    const parsedLat = parseFloat(lat);

    const isValidNumber = (v) => typeof v === 'number' && !Number.isNaN(v) && Number.isFinite(v);
    if (!isValidNumber(parsedLng) || !isValidNumber(parsedLat) || parsedLng < -180 || parsedLng > 180 || parsedLat < -90 || parsedLat > 90) {
      return res.status(400).json({
        message: 'Coordonnées géographiques invalides. Utilisez longitude [-180,180] et latitude [-90,90]. Ordre [lng, lat].',
        received: { lng, lat }
      });
    }
    const image = req.file ? req.file.filename : null;

    const admin = await Admin.create({
      name, adresse, email, password,
      pharmacieNom, pharmacieAdresse, pharmacieTel, pharmacieLicence,
      image,
      location: { type: 'Point', coordinates: [parsedLng, parsedLat] },
      horaires
    });

    res.status(201).json({ message: 'Admin créé avec succès', admin });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(401).json({ message: 'Email invalide' });

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Mot de passe invalide' });

    const token = createToken(admin._id);
    res.status(200).json({
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, image: admin.image }
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Get all admins (public)
exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().select('-password');
    res.status(200).json(admins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get admin by ID
exports.getPharmacyByIdPublic = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) return res.status(400).json({ message: "ID invalide" });

    const pharmacy = await Admin.findById(id).select('-password');
    if (!pharmacy) return res.status(404).json({ message: "Pharmacie non trouvée" });

    res.json(pharmacy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete admin
exports.deleteAdmin = async (req, res) => {
  try {
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) return res.status(404).json({ message: 'Admin non trouvé' });
    res.status(200).json({ message: 'Admin supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update horaires
exports.updateHours = async (req, res) => {
  try {
    const { id } = req.params;
    const horaires = req.body;

    const admin = await Admin.findByIdAndUpdate(id, { horaires }, { new: true });
    if (!admin) return res.status(404).json({ message: 'Admin non trouvé' });

    res.status(200).json({ message: 'Horaires mis à jour', horaires: admin.horaires });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get horaires
exports.getHours = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id).select('horaires');
    if (!admin) return res.status(404).json({ message: 'Admin non trouvé' });
    res.status(200).json(admin.horaires);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update statut Ouvert / Fermé
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isOpen } = req.body; // { isOpen: true } ou false

    const admin = await Admin.findByIdAndUpdate(id, { isOpen }, { new: true });
    if (!admin) return res.status(404).json({ message: 'Admin non trouvé' });

    res.status(200).json({ message: `Statut mis à jour: ${isOpen ? 'Ouvert' : 'Fermé'}`, isOpen: admin.isOpen });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get nearby pharmacies
exports.getNearbyAdmins = async (req, res) => {
  try {
    const { lng, lat, distance } = req.query;
    if (!lng || !lat) return res.status(400).json({ message: 'Longitude et latitude sont requis' });

    const nearbyAdmins = await Admin.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: distance ? parseInt(distance) : 5000
        }
      }
    }).select('-password');

    res.status(200).json(nearbyAdmins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
