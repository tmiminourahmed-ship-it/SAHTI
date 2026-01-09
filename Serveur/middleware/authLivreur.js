const jwt = require('jsonwebtoken');
const Livreur = require('../models/Livreur');

module.exports = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Token manquant' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const livreur = await Livreur.findById(decoded.livreurId);
    
    if (!livreur) {
      return res.status(401).json({ message: 'Livreur non trouvé' });
    }

    req.livreur = { id: livreur._id, email: livreur.email };
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token invalide' });
  }
};

