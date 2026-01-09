const mongoose = require('mongoose');
const Order = require('../models/Order');
const Ordonnance = require('../models/Ordonnance');
const Admin = require('../models/admin');
const Livreur = require('../models/Livreur');
const multer = require('multer');
const path = require('path');

exports.createOrder = async (req, res) => {
  try {
    const { ordonnanceId, pharmacyId } = req.body;

    // Vérifier ordonnance et pharmacie
    const ordonnance = await Ordonnance.findById(ordonnanceId);
    if (!ordonnance) return res.status(404).json({ message: 'Ordonnance non trouvée' });

    const pharmacy = await Admin.findById(pharmacyId);
    if (!pharmacy) return res.status(404).json({ message: 'Pharmacie non trouvée' });

    const order = await Order.create({
      userId: req.user.id,
      pharmacyId,
      ordonnanceId,
      medicaments: ordonnance.medicaments,
    });

    res.status(201).json({ message: 'Commande créée', order });
  } catch (err) {
    res.status(500).json({ message: 'Erreur création commande', error: err.message });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .populate('pharmacyId', 'pharmacieNom pharmacieAdresse pharmacieTel')
      .populate('ordonnanceId');
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Erreur récupération commandes', error: err.message });
  }
};

exports.getPharmacyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ pharmacyId: req.user.id })
      .populate('userId', 'name email phone address adresse')
      .populate('ordonnanceId');
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Erreur récupération commandes pharmacie', error: err.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name adresse email')
      .populate('pharmacyId', 'pharmacieNom pharmacieAdresse pharmacieTel')
      .populate('ordonnanceId');

    if (!order) return res.status(404).json({ message: 'Commande non trouvée' });
    res.status(200).json(order);
  } catch (err) {
    res.status(500).json({ message: 'Erreur récupération commande', error: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Commande non trouvée' });
    res.status(200).json({ message: 'Statut mis à jour', order });
  } catch (err) {
    res.status(500).json({ message: 'Erreur mise à jour statut', error: err.message });
  }
};

// Fonction de test pour créer une commande sans authentification
exports.createOrderTest = async (req, res) => {
  try {
    console.log('=== NOUVELLE COMMANDE TEST ===');
    console.log('Body:', req.body);
    console.log('File:', req.file);
    
    const { pharmacyId, pharmacyName, pharmacyAddress, contactName, contactEmail, contactPhone } = req.body;
    
    // Vérifier que la pharmacie existe
    const pharmacy = await Admin.findById(pharmacyId);
    if (!pharmacy) {
      return res.status(404).json({ message: 'Pharmacie non trouvée' });
    }
    
    // Si une image est envoyée, créer une Ordonnance d'abord
    let ordonnanceDoc = null;
    if (req.file && req.file.filename) {
      ordonnanceDoc = await Ordonnance.create({
        // test: pas d'utilisateur
        userId: undefined,
        imageUrl: req.file.filename,
        medicaments: [],
      });
    }

    // Enregistrer réellement une commande en base
    const order = await Order.create({
      pharmacyId: pharmacy._id,
      ordonnanceId: ordonnanceDoc ? ordonnanceDoc._id : undefined,
      medicaments: ordonnanceDoc?.medicaments || [],
      contactName: contactName || undefined,
      contactEmail: contactEmail || undefined,
      contactPhone: contactPhone || undefined,
      status: 'En attente',
      createdAt: new Date(),
    });

    console.log('Commande test créée (DB):', order);

    res.status(201).json({
      message: 'Commande test enregistrée en base',
      order,
      ordonnance: ordonnanceDoc,
      pharmacy: {
        id: pharmacy._id,
        nom: pharmacy.pharmacieNom,
        adresse: pharmacy.pharmacieAdresse,
      },
    });
  } catch (err) {
    console.error('Erreur création commande test:', err);
    res.status(500).json({ 
      message: 'Erreur création commande test', 
      error: err.message 
    });
  }
};

// Récupérer les commandes disponibles pour les livreurs (Validées de toutes les pharmacies)
exports.getAvailableOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 
      status: { $in: ['Validée', 'Préparée'] }
    })
      .populate('pharmacyId', 'pharmacieNom pharmacieAdresse pharmacieTel location')
      .populate('userId', 'name email phone address adresse')
      .populate('ordonnanceId')
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Erreur récupération commandes disponibles', error: err.message });
  }
};

// Accepter une commande (livreur prend en charge)
exports.acceptOrder = async (req, res) => {
  try {
    const livreurId = req.livreur.id;
    const orderId = req.params.id;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Commande non trouvée' });
    }

    if (order.status !== 'Validée' && order.status !== 'Préparée') {
      return res.status(400).json({ message: 'Cette commande ne peut pas être acceptée' });
    }

    // Mettre à jour le statut et assigner le livreur
    order.status = 'En livraison';
    order.livreurId = mongoose.Types.ObjectId.isValid(livreurId) 
      ? new mongoose.Types.ObjectId(livreurId) 
      : livreurId;
    await order.save();

    // Mettre à jour le livreur (marquer comme indisponible)
    await Livreur.findByIdAndUpdate(livreurId, { isAvailable: false });

    const updatedOrder = await Order.findById(orderId)
      .populate('pharmacyId', 'pharmacieNom pharmacieAdresse pharmacieTel')
      .populate('userId', 'name email phone address adresse')
      .populate('ordonnanceId');

    res.status(200).json({ 
      message: 'Commande acceptée avec succès', 
      order: updatedOrder 
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur acceptation commande', error: err.message });
  }
};

// Confirmer la livraison
exports.confirmDelivery = async (req, res) => {
  try {
    const livreurId = req.livreur.id;
    const orderId = req.params.id;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Commande non trouvée' });
    }

    // Vérifier que le livreur est assigné à cette commande
    const orderLivreurId = order.livreurId ? order.livreurId.toString() : null;
    const currentLivreurId = livreurId.toString();
    
    if (orderLivreurId !== currentLivreurId) {
      return res.status(403).json({ message: 'Vous n\'êtes pas assigné à cette commande' });
    }

    if (order.status !== 'En livraison') {
      return res.status(400).json({ message: 'Cette commande n\'est pas en cours de livraison' });
    }

    // Mettre à jour le statut
    order.status = 'Livrée';
    order.deliveredAt = new Date();
    await order.save();

    // Mettre à jour le livreur (marquer comme disponible et incrémenter les livraisons)
    await Livreur.findByIdAndUpdate(livreurId, { 
      isAvailable: true,
      $inc: { totalDeliveries: 1 }
    });

    const updatedOrder = await Order.findById(orderId)
      .populate('pharmacyId', 'pharmacieNom pharmacieAdresse pharmacieTel')
      .populate('userId', 'name email phone address adresse')
      .populate('ordonnanceId');

    res.status(200).json({ 
      message: 'Livraison confirmée avec succès', 
      order: updatedOrder 
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur confirmation livraison', error: err.message });
  }
};

// Récupérer les commandes du livreur
exports.getLivreurOrders = async (req, res) => {
  try {
    const livreurId = req.livreur.id;
    
    const orders = await Order.find({ livreurId })
      .populate('pharmacyId', 'pharmacieNom pharmacieAdresse pharmacieTel')
      .populate('userId', 'name email phone address adresse')
      .populate('ordonnanceId')
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Erreur récupération commandes livreur', error: err.message });
  }
};





