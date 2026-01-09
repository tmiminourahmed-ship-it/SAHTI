const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/auth');

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Statistiques principales du dashboard
router.get('/stats', dashboardController.getDashboardStats);

// Données pour les graphiques
router.get('/charts', dashboardController.getDashboardCharts);

module.exports = router;

