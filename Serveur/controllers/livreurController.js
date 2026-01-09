const Livreur = require('../models/Livreur');
const jwt = require('jsonwebtoken');

// Création token
const createToken = (livreurId) => {
  return jwt.sign({ livreurId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Inscription livreur
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, vehicleType, licensePlate } = req.body;
    
    const existingLivreur = await Livreur.findOne({ email });
    if (existingLivreur) {
      return res.status(400).json({ message: 'Email déjà utilisé' });
    }

    const livreur = await Livreur.create({
      name,
      email,
      password,
      phone,
      vehicleType: vehicleType || 'Moto',
      licensePlate
    });

    const token = createToken(livreur._id);

    res.status(201).json({
      message: 'Inscription réussie',
      token,
      livreur: {
        id: livreur._id,
        name: livreur.name,
        email: livreur.email,
        phone: livreur.phone,
        vehicleType: livreur.vehicleType
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Connexion livreur
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const livreur = await Livreur.findOne({ email });
    if (!livreur) {
      return res.status(404).json({ message: 'Livreur non trouvé' });
    }

    const isMatch = await livreur.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Mot de passe incorrect' });
    }

    const token = createToken(livreur._id);

    res.status(200).json({
      message: 'Connexion réussie',
      token,
      livreur: {
        id: livreur._id,
        name: livreur.name,
        email: livreur.email,
        phone: livreur.phone,
        vehicleType: livreur.vehicleType,
        isAvailable: livreur.isAvailable,
        totalDeliveries: livreur.totalDeliveries,
        rating: livreur.rating
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Mettre à jour le statut disponible/indisponible
exports.updateAvailability = async (req, res) => {
  try {
    const livreurId = req.livreur.id;
    const { isAvailable, location } = req.body;

    const updateData = {};
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable;
    if (location) {
      updateData.location = {
        type: 'Point',
        coordinates: [location.lng || location.longitude, location.lat || location.latitude]
      };
    }

    const livreur = await Livreur.findByIdAndUpdate(
      livreurId,
      updateData,
      { new: true }
    ).select('-password');

    res.status(200).json({
      message: 'Statut mis à jour',
      livreur
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Obtenir le profil du livreur
exports.getProfile = async (req, res) => {
  try {
    const livreurId = req.livreur.id;
    const livreur = await Livreur.findById(livreurId).select('-password');
    
    if (!livreur) {
      return res.status(404).json({ message: 'Livreur non trouvé' });
    }

    res.status(200).json(livreur);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

