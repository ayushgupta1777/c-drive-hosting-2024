// src/pages/Owner/Dashboard.js
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Package, 
  FileText, 
  TrendingUp, 
  DollarSign, 
  ShoppingCart,
  Activity,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalWorkers: 0,
    totalMedicines: 0,
    todaysSales: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    lowStockItems: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [topMedicines, setTopMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, activityRes, medicinesRes] = await Promise.all([
        fetch('/api/owner/stats', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/owner/recent-activity', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/owner/top-medicines', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
      ]);

      const statsData = await statsRes.json();
      const activityData = await activityRes.json();
      const medicinesData = await medicinesRes.json();

      setStats(statsData);
      setRecentActivity(activityData);
      setTopMedicines(medicinesData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.name}!
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Here's what's happening with your pharmacy today.
              </p>
            </div>
            <div className="text-sm text-gray-500">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long',
                day: 'numeric'
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Workers"
            value={stats.totalWorkers}
            icon={Users}
            color="blue"
            change="+2 this month"
          />
          <StatCard
            title="Total Medicines"
            value={stats.totalMedicines}
            icon={Package}
            color="green"
            change="+15 added"
          />
          <StatCard
            title="Today's Sales"
            value={`₹${stats.todaysSales.toLocaleString()}`}
            icon={DollarSign}
            color="yellow"
            change="+12% from yesterday"
          />
          <StatCard
            title="Total Revenue"
            value={`₹${stats.totalRevenue.toLocaleString()}`}
            icon={TrendingUp}
            color="purple"
            change="+8% this month"
          />
        </div>

        {/* Alert Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <AlertCard
            title="Pending Orders"
            count={stats.pendingOrders}
            icon={ShoppingCart}
            color="orange"
            message="Orders waiting for processing"
          />
          <AlertCard
            title="Low Stock Items"
            count={stats.lowStockItems}
            icon={Package}
            color="red"
            message="Items need restocking"
          />
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
              <Activity className="h-5 w-5 text-gray-400" />
            </div>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No recent activity</p>
              ) : (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-2 w-2 bg-blue-400 rounded-full mt-2"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{activity.description}</p>
                      <p className="text-xs text-gray-500">{activity.timestamp}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top Selling Medicines */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Top Selling Medicines</h2>
              <TrendingUp className="h-5 w-5 text-gray-400" />
            </div>
            <div className="space-y-4">
              {topMedicines.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No sales data available</p>
              ) : (
                topMedicines.map((medicine, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-blue-600">
                          #{index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{medicine.name}</p>
                        <p className="text-xs text-gray-500">{medicine.company}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">{medicine.soldCount} sold</p>
                      <p className="text-xs text-green-600">₹{medicine.revenue}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <QuickActionCard
              title="Add New Medicine"
              description="Add new medicines to inventory"
              icon={Package}
              color="blue"
              href="/owner/medicines/add"
            />
            <QuickActionCard
              title="Manage Workers"
              description="View and manage worker accounts"
              icon={Users}
              color="green"
              href="/owner/workers"
            />
            <QuickActionCard
              title="View Reports"
              description="Generate sales and inventory reports"
              icon={FileText}
              color="purple"
              href="/owner/reports"
            />
          </div>
        </div>
      </main>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, color, change }) => {
  const colorClasses = {
    blue: 'bg-blue-500 text-blue-600 bg-blue-50',
    green: 'bg-green-500 text-green-600 bg-green-50',
    yellow: 'bg-yellow-500 text-yellow-600 bg-yellow-50',
    purple: 'bg-purple-500 text-purple-600 bg-purple-50'
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color].split(' ')[2]}`}>
          <Icon className={`h-6 w-6 ${colorClasses[color].split(' ')[1]}`} />
        </div>
      </div>
      {change && (
        <div className="mt-4">
          <p className="text-xs text-gray-500">{change}</p>
        </div>
      )}
    </div>
  );
};

// Alert Card Component
const AlertCard = ({ title, count, icon: Icon, color, message }) => {
  const colorClasses = {
    orange: 'border-orange-200 bg-orange-50 text-orange-600',
    red: 'border-red-200 bg-red-50 text-red-600'
  };

  return (
    <div className={`border rounded-lg p-4 ${colorClasses[color]}`}>
      <div className="flex items-center space-x-3">
        <Icon className="h-6 w-6" />
        <div>
          <p className="font-semibold text-lg">{count}</p>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs opacity-75">{message}</p>
        </div>
      </div>
    </div>
  );
};

// Quick Action Card Component
const QuickActionCard = ({ title, description, icon: Icon, color, href }) => {
  const colorClasses = {
    blue: 'text-blue-600 bg-blue-50 hover:bg-blue-100',
    green: 'text-green-600 bg-green-50 hover:bg-green-100',
    purple: 'text-purple-600 bg-purple-50 hover:bg-purple-100'
  };

  return (
    <a
      href={href}
      className={`block p-6 rounded-lg border-2 border-transparent hover:border-gray-200 transition-all ${colorClasses[color]}`}
    >
      <div className="flex items-center space-x-3">
        <Icon className="h-8 w-8" />
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm opacity-75">{description}</p>
        </div>
      </div>
    </a>
  );
};

export default OwnerDashboard;