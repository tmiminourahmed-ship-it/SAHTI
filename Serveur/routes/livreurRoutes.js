const express = require('express');
const router = express.Router();
const livreurController = require('../controllers/livreurController');
const authLivreur = require('../middleware/authLivreur');
const orderController = require('../controllers/orderController');

// Routes publiques
router.post('/register', livreurController.register);
router.post('/login', livreurController.login);

// Routes protégées
router.get('/profile', authLivreur, livreurController.getProfile);
router.patch('/availability', authLivreur, livreurController.updateAvailability);

// Routes pour les commandes
router.get('/orders/available', authLivreur, orderController.getAvailableOrders);
router.patch('/orders/:id/accept', authLivreur, orderController.acceptOrder);
router.patch('/orders/:id/deliver', authLivreur, orderController.confirmDelivery);
router.get('/orders/my-orders', authLivreur, orderController.getLivreurOrders);

module.exports = router;

