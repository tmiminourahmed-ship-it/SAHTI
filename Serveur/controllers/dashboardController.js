const mongoose = require('mongoose');
const Order = require('../models/Order');
const Medication = require('../models/Medication');
const Admin = require('../models/admin');

// Statistiques du dashboard pour une pharmacie
exports.getDashboardStats = async (req, res) => {
  try {
    const pharmacyId = req.user.id;

    // Statistiques des commandes
    const totalOrders = await Order.countDocuments({ pharmacyId });
    const pendingOrders = await Order.countDocuments({ 
      pharmacyId, 
      status: 'En attente' 
    });
    const validatedOrders = await Order.countDocuments({ 
      pharmacyId, 
      status: 'Validée' 
    });
    const deliveredOrders = await Order.countDocuments({ 
      pharmacyId, 
      status: 'Livrée' 
    });

    // Commandes du mois actuel
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);
    
    const ordersThisMonth = await Order.countDocuments({
      pharmacyId,
      createdAt: { $gte: currentMonth }
    });

    // Commandes du mois précédent
    const lastMonth = new Date(currentMonth);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const ordersLastMonth = await Order.countDocuments({
      pharmacyId,
      createdAt: { 
        $gte: lastMonth,
        $lt: currentMonth 
      }
    });

    // Calcul du pourcentage d'évolution
    const growthPercentage = ordersLastMonth > 0 
      ? ((ordersThisMonth - ordersLastMonth) / ordersLastMonth * 100).toFixed(1)
      : ordersThisMonth > 0 ? 100 : 0;

    // Statistiques des médicaments
    const totalMedications = await Medication.countDocuments({ pharmacyId });
    const lowStockMedications = await Medication.countDocuments({ 
      pharmacyId, 
      quantityInStock: { $lt: 10 } 
    });
    const outOfStockMedications = await Medication.countDocuments({ 
      pharmacyId, 
      quantityInStock: { $lte: 0 } 
    });

    // Patients uniques (clients ayant passé commande)
    const uniquePatients = await Order.distinct('userId', { pharmacyId });

    // Commandes récentes (7 derniers jours)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentOrders = await Order.countDocuments({
      pharmacyId,
      createdAt: { $gte: sevenDaysAgo }
    });

    // Revenus estimés (basé sur les commandes validées/livrées)
    // Note: Vous pouvez améliorer cela en ajoutant un champ "total" dans Order
    const revenueOrders = await Order.countDocuments({
      pharmacyId,
      status: { $in: ['Validée', 'Livrée'] }
    });

    res.status(200).json({
      orders: {
        total: totalOrders,
        pending: pendingOrders,
        validated: validatedOrders,
        delivered: deliveredOrders,
        thisMonth: ordersThisMonth,
        lastMonth: ordersLastMonth,
        growthPercentage: parseFloat(growthPercentage),
        recent: recentOrders
      },
      medications: {
        total: totalMedications,
        lowStock: lowStockMedications,
        outOfStock: outOfStockMedications
      },
      patients: {
        unique: uniquePatients.length
      },
      revenue: {
        estimatedOrders: revenueOrders
      }
    });
  } catch (err) {
    res.status(500).json({ 
      message: 'Erreur récupération statistiques', 
      error: err.message 
    });
  }
};

// Statistiques détaillées pour les graphiques
exports.getDashboardCharts = async (req, res) => {
  try {
    const pharmacyId = req.user.id;
    
    // Convertir en ObjectId si nécessaire
    const pharmacyObjectId = mongoose.Types.ObjectId.isValid(pharmacyId) 
      ? new mongoose.Types.ObjectId(pharmacyId) 
      : pharmacyId;

    // Commandes par statut
    const ordersByStatus = await Order.aggregate([
      { $match: { pharmacyId: pharmacyObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Commandes par jour (7 derniers jours)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const ordersByDay = await Order.aggregate([
      { 
        $match: { 
          pharmacyId: pharmacyObjectId,
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // S'assurer qu'on a des données pour tous les jours (même si 0)
    const allDays = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dateStr = date.toISOString().split('T')[0];
      const existing = ordersByDay.find(d => d._id === dateStr);
      allDays.push({
        _id: dateStr,
        count: existing ? existing.count : 0
      });
    }

    res.status(200).json({
      ordersByStatus: ordersByStatus.length > 0 ? ordersByStatus : [
        { _id: 'En attente', count: 0 },
        { _id: 'Validée', count: 0 },
        { _id: 'Livrée', count: 0 }
      ],
      ordersByDay: allDays
    });
  } catch (err) {
    console.error('Erreur getDashboardCharts:', err);
    res.status(500).json({ 
      message: 'Erreur récupération graphiques', 
      error: err.message 
    });
  }
};

