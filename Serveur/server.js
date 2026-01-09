require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Crée automatiquement le dossier uploads s'il n'existe pas
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('✅ Dossier uploads créé automatiquement.');
}
///////////////////////////////////////////////////////
const userRoutes = require('./routes/userRoutes');
const ordonnanceRoutes = require('./routes/ordonnanceRoutes');
const adminRoutes = require('./routes/adminRoutes'); 
const medRoutes = require('./routes/medicationRoutes');
const Order = require('./routes/orderRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const livreurRoutes = require('./routes/livreurRoutes');  
//////////////////////////////////////////////
const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Dossier public pour accéder aux images uploadées
app.use('/uploads', express.static(uploadDir));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/ordonnances', ordonnanceRoutes);
app.use('/api/admins', adminRoutes);
app.use('/api/medications', medRoutes);
app.use('/api/orders', Order);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/livreurs', livreurRoutes);

// Connexion à MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connexion à MongoDB réussie');
    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Erreur de connexion à MongoDB:', err.message);
  });
