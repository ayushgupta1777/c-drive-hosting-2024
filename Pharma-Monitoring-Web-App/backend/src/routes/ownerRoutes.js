// backend/src/routes/ownerRoutes.js
const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');
const Tablet = require('../models/Tablet');
const Worker = require('../models/Worker');
const authMiddleware = require('../middleware/authMiddleware');
const { requireOwner } = require('../middleware/authMiddleware');

// 📊 GET DASHBOARD STATS
router.get('/stats', authMiddleware, requireOwner, async (req, res) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    // Get basic counts
    const [totalWorkers, totalMedicines, todaysBills, lowStockItems] = await Promise.all([
      Worker.countDocuments({ isActive: true }),
      Tablet.countDocuments({ isActive: true }),
      Bill.countDocuments({ 
        createdAt: { $gte: startOfToday },
        status: 'Completed'
      }),
      Tablet.countDocuments({ 
        stock: { $lt: 10 },
        isActive: true 
      })
    ]);

    // Get today's sales amount
    const todaysSalesResult = await Bill.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfToday },
          status: 'Completed'
        }
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$totalAmount' }
        }
      }
    ]);

    const todaysSales = todaysSalesResult[0]?.totalSales || 0;

    // Get total revenue
    const totalRevenueResult = await Bill.aggregate([
      {
        $match: { status: 'Completed' }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' }
        }
      }
    ]);

    const totalRevenue = totalRevenueResult[0]?.totalRevenue || 0;

    res.json({
      success: true,
      stats: {
        totalWorkers,
        totalMedicines,
        todaysSales: Math.round(todaysSales),
        totalRevenue: Math.round(totalRevenue),
        pendingOrders: 0, // Can be implemented later
        lowStockItems
      }
    });

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stats'
    });
  }
});

// 📈 GET RECENT ACTIVITY
router.get('/recent-activity', authMiddleware, requireOwner, async (req, res) => {
  try {
    const recentBills = await Bill.find({ status: 'Completed' })
      .populate('worker', 'name')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const activities = recentBills.map(bill => ({
      description: `${bill.worker?.name || 'Worker'} generated bill #${bill.billNumber} - ₹${bill.totalAmount.toFixed(2)}`,
      timestamp: new Date(bill.createdAt).toLocaleString('en-IN')
    }));

    res.json({
      success: true,
      activities
    });

  } catch (error) {
    console.error('Recent activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent activity'
    });
  }
});

// 🏆 GET TOP MEDICINES
router.get('/top-medicines', authMiddleware, requireOwner, async (req, res) => {
  try {
    const topMedicines = await Bill.aggregate([
      { $match: { status: 'Completed' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.tablet',
          name: { $first: '$items.name' },
          brand: { $first: '$items.brand' },
          company: { $first: '$items.brand' },
          soldCount: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.totalPrice' }
        }
      },
      { $sort: { soldCount: -1 } },
      { $limit: 10 }
    ]);

    const medicines = topMedicines.map(med => ({
      name: med.name,
      brand: med.brand,
      company: med.company,
      soldCount: med.soldCount,
      revenue: Math.round(med.revenue)
    }));

    res.json({
      success: true,
      medicines
    });

  } catch (error) {
    console.error('Top medicines error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch top medicines'
    });
  }
});

module.exports = router;
