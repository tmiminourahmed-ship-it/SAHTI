const express = require('express');
const multer = require('multer');
const path = require('path');
const ordonnanceController = require('../controllers/ordonnanceController');
const auth = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage });

router.post('/upload', auth, upload.single('image'), ordonnanceController.uploadOrdonnance);
router.get('/', auth, ordonnanceController.getOrdonnances);

module.exports = router;
