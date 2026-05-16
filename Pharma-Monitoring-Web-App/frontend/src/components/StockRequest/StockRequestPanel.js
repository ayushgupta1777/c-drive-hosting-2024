

// src/components/StockRequest/StockRequestPanel.js
import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Send, X, AlertTriangle, Clock, CheckCircle, XCircle, Package } from 'lucide-react';
import { useStockRequests } from '../../hooks/useStockRequests';

const StockRequestPanel = ({ lowStockMedicines = [], isOpen, onClose }) => {
  const { createBulkRequests, loading } = useStockRequests('worker');
  const [requestCart, setRequestCart] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);

  // Add medicine to request cart
  const addToRequestCart = (medicine) => {
    const existing = requestCart.find(item => item.tabletId === medicine._id);
    if (existing) {
      setRequestCart(requestCart.map(item =>
        item.tabletId === medicine._id
          ? { ...item, quantity: item.quantity + 10 }
          : item
      ));
    } else {
      const suggestedQuantity = Math.max(
        medicine.minStockLevel - medicine.stock,
        10
      );

      setRequestCart([...requestCart, {
        tabletId: medicine._id,
        medicineName: medicine.name,
        brand: medicine.brand,
        company: medicine.company,
        category: medicine.category,
        currentStock: medicine.stock,
        minStock: medicine.minStockLevel,
        unit: medicine.dosageForm || 'strips',
        quantity: suggestedQuantity,
        urgencyLevel: medicine.stock === 0 ? 'Critical' : medicine.stock < 5 ? 'High' : 'Medium',
        reason: medicine.stock === 0 
          ? 'Out of stock - urgent restocking needed'
          : `Stock below minimum level (${medicine.stock}/${medicine.minStockLevel})`
      }]);
    }
  };

  // Update cart item
  const updateCartItem = (tabletId, field, value) => {
    setRequestCart(requestCart.map(item =>
      item.tabletId === tabletId ? { ...item, [field]: value } : item
    ));
  };

  // Remove from cart
  const removeFromCart = (tabletId) => {
    setRequestCart(requestCart.filter(item => item.tabletId !== tabletId));
  };

  // Submit all requests
  const handleSubmit = async () => {
    if (requestCart.length === 0) return;

    try {
      const result = await createBulkRequests(requestCart);
      
      setShowSuccess(true);
      setRequestCart([]);
      
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 2000);
    } catch (error) {
      alert('Failed to submit requests: ' + error.message);
    }
  };

  // Priority badge
  const getPriorityBadge = (priority) => {
    const colors = {
      Critical: 'bg-red-500 text-white',
      High: 'bg-orange-500 text-white',
      Medium: 'bg-yellow-500 text-white',
      Low: 'bg-green-500 text-white'
    };
    return (
      <span className={`px-2 py-1 rounded text-xs font-bold ${colors[priority]} uppercase`}>
        {priority}
      </span>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-t-lg flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <ShoppingCart className="w-6 h-6" />
              Stock Request Cart
            </h2>
            <p className="text-blue-100 text-sm mt-1">
              {requestCart.length} item(s) ready to submit
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-blue-700 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 m-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <h3 className="font-semibold text-green-900">Success!</h3>
                <p className="text-sm text-green-700">
                  Your stock requests have been submitted to admin for approval.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Body - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          {requestCart.length === 0 ? (
            <div>
              {/* Empty Cart */}
              <div className="text-center py-12">
                <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">Your request cart is empty</p>
                <p className="text-sm text-gray-400">Add medicines from low stock items below</p>
              </div>

              {/* Low Stock Items */}
              {lowStockMedicines.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                    Low Stock Medicines ({lowStockMedicines.length})
                  </h3>
                  <div className="space-y-3">
                    {lowStockMedicines.map(medicine => {
                      const isCritical = medicine.stock === 0;
                      const isLow = medicine.stock < 5;

                      return (
                        <div
                          key={medicine._id}
                          className={`border-2 rounded-lg p-4 ${
                            isCritical ? 'border-red-500 bg-red-50' : 
                            isLow ? 'border-orange-400 bg-orange-50' : 
                            'border-gray-200'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold">{medicine.name}</h4>
                                {isCritical && (
                                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded font-bold animate-pulse">
                                    OUT OF STOCK
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">
                                {medicine.brand} • {medicine.company}
                              </p>
                              <div className="mt-2 flex items-center gap-4 text-sm">
                                <span className={`font-semibold ${isCritical ? 'text-red-600' : 'text-orange-600'}`}>
                                  Current: {medicine.stock}
                                </span>
                                <span className="text-gray-500">
                                  Min Required: {medicine.minStockLevel || 10}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => addToRequestCart(medicine)}
                              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition ${
                                isCritical
                                  ? 'bg-red-600 hover:bg-red-700 text-white'
                                  : 'bg-orange-500 hover:bg-orange-600 text-white'
                              }`}
                            >
                              <Plus className="w-4 h-4" />
                              Add to Request
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {requestCart.map(item => (
                <div key={item.tabletId} className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-blue-300 transition">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold">{item.medicineName}</h3>
                        {getPriorityBadge(item.urgencyLevel)}
                      </div>
                      <p className="text-sm text-gray-600">
                        {item.brand} • {item.company} • {item.category}
                      </p>
                      <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                        <span>Current Stock: <strong className="text-red-600">{item.currentStock}</strong></span>
                        <span>Min Stock: <strong>{item.minStock}</strong></span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.tabletId)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Quantity Input */}
                  <div className="mb-3">
                    <label className="block text-sm font-medium mb-1">
                      Quantity ({item.unit})
                    </label>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateCartItem(item.tabletId, 'quantity', parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      min="1"
                    />
                  </div>

                  {/* Priority Selection */}
                  <div className="mb-3">
                    <label className="block text-sm font-medium mb-1">Priority Level</label>
                    <select
                      value={item.urgencyLevel}
                      onChange={(e) => updateCartItem(item.tabletId, 'urgencyLevel', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Critical">🔴 Critical - Urgent</option>
                      <option value="High">🟠 High Priority</option>
                      <option value="Medium">🟡 Medium Priority</option>
                      <option value="Low">🟢 Low Priority</option>
                    </select>
                  </div>

                  {/* Reason/Notes */}
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Reason for Request
                    </label>
                    <textarea
                      value={item.reason}
                      onChange={(e) => updateCartItem(item.tabletId, 'reason', e.target.value)}
                      placeholder="Explain why this stock is needed..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 h-20 text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer - Submit Button */}
        {requestCart.length > 0 && (
          <div className="border-t-2 border-gray-200 p-6 bg-gray-50">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white rounded-lg font-bold text-lg flex items-center justify-center gap-3 shadow-lg transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Submit {requestCart.length} Request{requestCart.length > 1 ? 's' : ''}
                </>
              )}
            </button>
            <p className="text-center text-sm text-gray-500 mt-2">
              Requests will be sent to admin for approval
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockRequestPanel;