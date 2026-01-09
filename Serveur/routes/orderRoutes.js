const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const orderController = require('../controllers/orderController');
const multer = require('multer');
const path = require('path');

// Sauvegarde sur disque dans le dossier uploads/
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname || '.jpg')),
});
const upload = multer({ storage });

// Endpoint simple pour tester sans authentification
router.post('/test', upload.single('prescription'), orderController.createOrderTest);

// Créer une commande
router.post('/', auth, orderController.createOrder);

// Récupérer les commandes du patient
router.get('/user', auth, orderController.getUserOrders);

// Récupérer les commandes d'une pharmacie
router.get('/pharmacy', auth, orderController.getPharmacyOrders);

// Détails d'une commande
router.get('/:id', auth, orderController.getOrderById);

// Mettre à jour le statut d'une commande (pharmacien ou livreur)
router.patch('/:id/status', auth, orderController.updateOrderStatus);

module.exports = router;
