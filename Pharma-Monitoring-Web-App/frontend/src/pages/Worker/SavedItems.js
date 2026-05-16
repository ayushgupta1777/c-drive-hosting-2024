// src/pages/Worker/SavedItemsPage.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, ShoppingCart, Trash2, AlertTriangle, Package } from 'lucide-react';
import { cartService } from '../../services/cartService';

const SavedItemsPage = () => {
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchSavedItems();
  }, []);

  const fetchSavedItems = async () => {
    try {
      setLoading(true);
      const response = await cartService.getCart();
      setSavedItems(response.cart?.savedItems || []);
      setError('');
    } catch (error) {
      console.error('Failed to fetch saved items:', error);
      setError('Failed to load saved items');
    } finally {
      setLoading(false);
    }
  };

  const handleMoveToCart = async (savedItemId) => {
    try {
      await cartService.moveToCart(savedItemId);
      // Remove from local state immediately for better UX
      setSavedItems(prev => prev.filter(item => item._id !== savedItemId));
    } catch (error) {
      console.error('Failed to move item to cart:', error);
      setError('Failed to move item to cart');
    }
  };

  const handleRemoveItem = async (savedItemId) => {
    if (window.confirm('Are you sure you want to remove this item?')) {
      try {
        await cartService.removeItem(savedItemId);
        setSavedItems(prev => prev.filter(item => item._id !== savedItemId));
      } catch (error) {
        console.error('Failed to remove item:', error);
        setError('Failed to remove item');
      }
    }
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
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back</span>
              </button>
              
              <div className="flex items-center space-x-3">
                <Heart className="h-6 w-6 text-red-500" />
                <h1 className="text-2xl font-bold text-gray-900">
                  Saved Items
                  {savedItems.length > 0 && (
                    <span className="ml-2 text-lg font-normal text-gray-600">
                      ({savedItems.length} {savedItems.length === 1 ? 'item' : 'items'})
                    </span>
                  )}
                </h1>
              </div>
            </div>

            {savedItems.length > 0 && (
              <button
                onClick={() => navigate('/worker/cart')}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>View Cart</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span className="text-red-800">{error}</span>
            </div>
            <button
              onClick={() => setError('')}
              className="text-red-600 hover:text-red-800"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {savedItems.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 bg-white rounded-lg shadow">
            <Heart className="h-24 w-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No saved items</h2>
            <p className="text-gray-600 mb-8">
              Items you save for later will appear here
            </p>
            <button
              onClick={() => navigate('/worker/dashboard')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Medicines
            </button>
          </div>
        ) : (
          /* Saved Items Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedItems.map((item) => (
              <SavedItemCard
                key={item._id}
                item={item}
                onMoveToCart={handleMoveToCart}
                onRemove={handleRemoveItem}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const SavedItemCard = ({ item, onMoveToCart, onRemove }) => {
  const isOutOfStock = item.tablet?.stock === 0;

  return (
    <div className={`bg-white rounded-lg border p-6 transition-shadow hover:shadow-lg ${
      isOutOfStock ? 'border-red-200 bg-red-50' : 'border-gray-200'
    }`}>
      {/* Medicine Info */}
      <div className="mb-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">
            {item.tablet?.name || 'Unknown Medicine'}
          </h3>
          {isOutOfStock && (
            <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-full">
              Out of Stock
            </span>
          )}
        </div>
        
        <p className="text-sm text-gray-600 mb-1">
          {item.tablet?.brand} • {item.tablet?.company}
        </p>
        
        <p className="text-xs text-gray-500">
          Strength: {item.tablet?.strength}
        </p>
      </div>

      {/* Price and Stock Info */}
      <div className="mb-4 pb-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-green-600">
              ₹{item.tablet?.price || item.priceAtTime}
            </p>
            <p className="text-xs text-gray-500">per unit</p>
          </div>
          
          {!isOutOfStock && (
            <div className="text-right">
              <div className="flex items-center space-x-1 text-gray-600">
                <Package className="h-4 w-4" />
                <span className="text-sm font-medium">{item.tablet?.stock}</span>
              </div>
              <p className="text-xs text-gray-500">in stock</p>
            </div>
          )}
        </div>
      </div>

      {/* Saved Info */}
      <div className="mb-4 text-xs text-gray-500">
        Saved on {new Date(item.addedAt).toLocaleDateString()}
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-2">
        <button
          onClick={() => onMoveToCart(item._id)}
          disabled={isOutOfStock}
          className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white py-2.5 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Move to Cart</span>
        </button>
        
        <button
          onClick={() => onRemove(item._id)}
          className="flex items-center justify-center p-2.5 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
          title="Remove from saved items"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default SavedItemsPage;