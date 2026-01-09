const express = require('express');
const router = express.Router();
const medCtrl = require('../controllers/medicationController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware); // Toutes les routes sont protégées

router.post('/', medCtrl.createMedication);
router.get('/', medCtrl.getAll);
router.get('/:id', medCtrl.getById);
router.put('/:id', medCtrl.updateMedication);
router.delete('/:id', medCtrl.deleteMedication);
router.post('/:id/stock', medCtrl.stockTransaction);
router.get('/:id/transactions', medCtrl.getTransactionsByMedication);

module.exports = router;
