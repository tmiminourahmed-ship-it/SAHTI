const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/nearby', adminController.getNearbyAdmins);

// Register avec image
router.post('/register', upload.single('image'), adminController.register);

// Login
router.post('/login', adminController.login);

// Get all admins (public)
router.get('/public', adminController.getAllAdmins);

// Get admin by ID (public)
router.get('/public/:id', adminController.getPharmacyByIdPublic);

// Delete admin (auth)
router.delete('/:id', authMiddleware, adminController.deleteAdmin);

// Update horaires (auth)
router.patch('/:id/hours', authMiddleware, adminController.updateHours);

// Get horaires (auth)
router.get('/:id/hours', authMiddleware, adminController.getHours);

// Update statut Ouvert/Fermé (auth)
router.patch('/:id/status', authMiddleware, adminController.updateStatus);

module.exports = router;
