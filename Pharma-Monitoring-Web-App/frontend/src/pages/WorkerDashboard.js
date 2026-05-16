// src/pages/Worker/Dashboard.js (Updated with Cart Integration)
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, History, User, LogOut, Package, Bell, Search, Heart } from 'lucide-react';
import MedicineSearch from '../components/MedicineSearch';
import CartPage from '../components/Cart/CartPage';
import BillHistory from '../components/Billing/BillHistory';
import CartIcon from '../components/Cart/CartIcon';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useCart } from '../hooks/useCart';
import { cartUtils } from '../utils/cartUtils';

import StockRequestPanel from '../components/StockRequest/StockRequestPanel';
import MyRequests from '../components/StockRequest/MyRequests';
import { useStockRequests } from '../hooks/useStockRequests';

const WorkerDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const { getCartSummary, cart } = useCart();
  const [activeView, setActiveView] = useState('search');
  const [cartWarnings, setCartWarnings] = useState([]);
  const navigate = useNavigate();

   const [showStockRequest, setShowStockRequest] = useState(false);
  const { requests } = useStockRequests('worker');
    // NEW: State to store low stock medicines
  const [lowStockMedicines, setLowStockMedicines] = useState([]);
  const [allMedicines, setAllMedicines] = useState([]);

  const cartSummary = getCartSummary();

    const savedItemsCount = cart?.savedItems?.length || 0;


    // NEW: Fetch medicines and identify low stock items
  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/tablets/popular?limit=100`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          const medicines = data.medicines || data || [];
          setAllMedicines(medicines);
          
          // Filter low stock items (stock < minStockLevel)
          const lowStock = medicines.filter(med => {
            const minStock = med.minStockLevel || 10;
            return med.stock < minStock && med.isActive !== false;
          });
          
          console.log('Low stock items found:', lowStock.length);
          setLowStockMedicines(lowStock);
        }
      } catch (error) {
        console.error('Failed to fetch medicines:', error);
      }
    };

    fetchMedicines();
  }, []);


  React.useEffect(() => {
  const handleKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
      event.preventDefault();
      setActiveView('search');
      // Focus on search input if it exists
      const searchInput = document.querySelector('input[type="text"][placeholder*="search" i]');
      if (searchInput) {
        searchInput.focus();
      }
    }
  };

  document.addEventListener('keydown', handleKeyDown);
  return () => document.removeEventListener('keydown', handleKeyDown);
}, []);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/worker/login');
    }
  };

  const handleCartClick = () => {
    setActiveView('cart');
  };

    const handleSavedItemsClick = () => {
    navigate('/worker/saved-items');
  };

  // Navigation items
  const navigationItems = [
    {
      id: 'search',
      label: 'Search Medicines',
      icon: Search,
      count: null
    },
    {
      id: 'cart',
      label: 'Shopping Cart',
      icon: ShoppingCart,
      count: cartSummary.totalItems
    },
    {
      id: 'saved',
      label: 'Saved Items',
      icon: Heart,
      count: savedItemsCount,
      action: handleSavedItemsClick
    },
    {
      id: 'history',
      label: 'Bill History',
      icon: History,
      count: null
    }, {
      id: 'stock-requests',
      label: 'Stock Requests',
      icon: Package,
      count: requests.filter(r => r.status === 'Pending').length
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Logo and Title */}
            <div className="flex items-center space-x-3">
              <Package className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  PharmaCare Worker
                </h1>
                <p className="text-sm text-gray-600">
                  Medicine Management System
                </p>
              </div>
            </div>
            
            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              {/* Cart Icon */}
              <CartIcon onClick={handleCartClick} />


              {/* Saved Items Icon */}
              {savedItemsCount > 0 && (
                <button
                  onClick={handleSavedItemsClick}
                  className="relative p-2 text-red-500 hover:text-red-700 transition-colors"
                  title="Saved Items"
                >
                  <Heart className="h-6 w-6" />
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                    {savedItemsCount > 99 ? '99+' : savedItemsCount}
                  </span>
                </button>
              )}
              
              {/* Notifications */}
              {cartWarnings.length > 0 && (
                <button className="relative p-2 text-orange-600 hover:text-orange-800 transition-colors">
                  <Bell className="h-6 w-6" />
                  <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {cartWarnings.length}
                  </span>
                </button>
              )}

              {/* User Menu */}
              <div className="flex items-center space-x-3 text-sm">
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-gray-400" />
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{user?.name}</p>
                    <p className="text-gray-500">{user?.employeeId}</p>
                  </div>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            

          </div>
        </div>
      </header>

 {/* Low Stock Alert Banner */}
      {lowStockMedicines.length > 0 && activeView === 'search' && (
        <div className="bg-orange-50 border-b border-orange-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center space-x-3">
                <Bell className="h-5 w-5 text-orange-600 animate-pulse" />
                <div>
                  <p className="font-medium text-orange-900">
                    {lowStockMedicines.length} item{lowStockMedicines.length !== 1 ? 's' : ''} low on stock
                  </p>
                  <p className="text-sm text-orange-700">
                    Request stock replenishment to avoid shortages
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowStockRequest(true)}
                className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium flex items-center gap-2"
              >
                <Package className="w-4 h-4" />
                Request Stock
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Navigation Tabs */}
      <nav className="bg-white border-b sticky top-[73px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    isActive
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.count > 0 && (
                    <span className={`ml-1 px-2 py-1 text-xs rounded-full ${
                      isActive ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-700'
                    }`}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Cart Summary Bar */}
      {cartSummary.totalItems > 0 && activeView !== 'cart' && (
        <div className="bg-blue-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center space-x-4">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
                <span className="text-blue-900 font-medium">
                  {cartUtils.generateCartSummaryText({ items: [], totalItems: cartSummary.totalItems })}
                </span>
                <span className="text-blue-700">
                  Total: {cartUtils.formatCurrency(cartSummary.totalAmount)}
                </span>
              </div>
              <button
                onClick={() => setActiveView('cart')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                View Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Warnings/Alerts */}
      {cartWarnings.length > 0 && (
        <div className="bg-orange-50 border-b border-orange-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-2">
              {cartWarnings.slice(0, 2).map((warning, index) => (
                <div key={index} className="flex items-center space-x-2 text-orange-800 text-sm">
                  <Bell className="h-4 w-4" />
                  <span>{warning.message}op</span>
                </div>
              ))}
              {cartWarnings.length > 2 && (
                <button
                  onClick={() => setActiveView('cart')}
                  className="text-orange-600 hover:text-orange-800 text-sm underline"
                >
                  View all {cartWarnings.length} warnings in cart
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search View */}
        {activeView === 'search' && (
          <div className="space-y-6">
            {/* Welcome Section */}
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Search Medicines
              </h2>
              <p className="text-gray-600 mb-2">
                Find medicines quickly with our intelligent search system
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                <span>• Fuzzy search for typos</span>
                <span>• Real-time suggestions</span>
                <span>• Voice search enabled</span>
              </div>
            </div>
            
            {/* Search Component */}
            <div className="max-w-4xl mx-auto">
              <MedicineSearch />
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {cartSummary.totalItems}
                </div>
                <div className="text-gray-600">Items in Cart</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {cartUtils.formatCurrency(cartSummary.totalAmount).replace('₹', '')}
                </div>
                <div className="text-gray-600">Cart Value</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {cartSummary.uniqueItems}
                </div>
                <div className="text-gray-600">Unique Medicines</div>
              </div>

              <div className="bg-white rounded-lg shadow p-6 text-center hover:shadow-lg transition-shadow cursor-pointer" onClick={handleSavedItemsClick}>
                <div className="text-3xl font-bold text-red-500 mb-2">
                  {savedItemsCount}
                </div>
                <div className="text-gray-600">Saved Items</div>
              </div>

            </div>
          </div>
        )}

        {/* Cart View */}
        {activeView === 'cart' && <CartPage />}

        {activeView === 'stock-requests' && <MyRequests />}


        {/* History View */}
        {activeView === 'history' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold text-gray-900">Bill History</h2>
              <p className="text-gray-600">View and manage your previous bills</p>
            </div>
            <BillHistory />
          </div>
        )}
      </main>


         <button
        onClick={() => setShowStockRequest(true)}
        className="fixed bottom-20 right-4 bg-orange-600 hover:bg-orange-700 text-white rounded-full p-4 shadow-lg transition-transform hover:scale-110 z-50"
        title="Request Stock"
      >
        <Package className="w-6 h-6" />
      </button>

      {/* Floating Action Button for Cart (Mobile) */}
      {cartSummary.totalItems > 0 && activeView !== 'cart' && (
        <div className="fixed bottom-4 right-4 md:hidden">
          <button
            onClick={() => setActiveView('cart')}
            className="bg-blue-600 text-white rounded-full p-4 shadow-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <ShoppingCart className="h-6 w-6" />
            <span className="bg-white text-blue-600 rounded-full px-2 py-1 text-sm font-bold min-w-[24px]">
              {cartSummary.totalItems}
            </span>
          </button>
        </div>
      )}


   {/* Stock Request Panel Modal - WITH LOW STOCK ITEMS */}
      <StockRequestPanel
        lowStockMedicines={lowStockMedicines}
        isOpen={showStockRequest}
        onClose={() => setShowStockRequest(false)}
      />

      {/* Quick Search Shortcut (Ctrl+K) */}
      <div className="fixed bottom-4 left-4 text-xs text-gray-500 bg-white px-2 py-1 rounded shadow hidden md:block">
        Press <kbd className="bg-gray-100 px-1 rounded">Ctrl+K</kbd> to focus search
      </div>
    </div>
  );
};

// Updated search shortcut handler
// React.useEffect(() => {
//   const handleKeyDown = (event) => {
//     if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
//       event.preventDefault();
//       setActiveView('search');
//       // Focus on search input if it exists
//       const searchInput = document.querySelector('input[type="text"][placeholder*="search" i]');
//       if (searchInput) {
//         searchInput.focus();
//       }
//     }
//   };

//   document.addEventListener('keydown', handleKeyDown);
//   return () => document.removeEventListener('keydown', handleKeyDown);
// }, []);

export default WorkerDashboard;
// // // src/pages/Worker/Dashboard.js
// // import React, { useState, useContext } from 'react';
// // import { ShoppingCart, History, User, LogOut, Package } from 'lucide-react';
// // import MedicineSearch from '../components/MedicineSearch';
// // import { CartContext } from '../context/CartContext';
// // import { AuthContext } from '../context/AuthContext';

// // const WorkerDashboard = () => {
// //   const { cart, getTotalItems, getTotalAmount } = useContext(CartContext);
// //   const { user, logout } = useContext(AuthContext);
// //   const [activeView, setActiveView] = useState('search');

// //   const handleLogout = () => {
// //     logout();
// //   };

// //   return (
// //     <div className="min-h-screen bg-gray-50">
// //       {/* Header */}
// //       <header className="bg-white shadow-sm border-b">
// //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //           <div className="flex justify-between items-center py-4">
// //             <div className="flex items-center space-x-3">
// //               <Package className="h-8 w-8 text-blue-600" />
// //               <h1 className="text-2xl font-bold text-gray-900">
// //                 PharmaCare Worker
// //               </h1>
// //             </div>
            
// //             <div className="flex items-center space-x-4">
// //               <div className="text-sm text-gray-600">
// //                 Welcome, <span className="font-medium">{user?.name}</span>
// //               </div>
// //               <button
// //                 onClick={handleLogout}
// //                 className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
// //               >
// //                 <LogOut className="h-5 w-5" />
// //                 <span>Logout</span>
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       </header>

// //       {/* Navigation Tabs */}
// //       <nav className="bg-white border-b">
// //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //           <div className="flex space-x-8">
// //             <button
// //               onClick={() => setActiveView('search')}
// //               className={`py-4 px-1 border-b-2 font-medium text-sm ${
// //                 activeView === 'search'
// //                   ? 'border-blue-500 text-blue-600'
// //                   : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
// //               }`}
// //             >
// //               Search Medicines
// //             </button>
// //             <button
// //               onClick={() => setActiveView('cart')}
// //               className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
// //                 activeView === 'cart'
// //                   ? 'border-blue-500 text-blue-600'
// //                   : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
// //               }`}
// //             >
// //               <ShoppingCart className="h-4 w-4" />
// //               <span>Cart ({getTotalItems()})</span>
// //             </button>
// //             <button
// //               onClick={() => setActiveView('history')}
// //               className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
// //                 activeView === 'history'
// //                   ? 'border-blue-500 text-blue-600'
// //                   : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
// //               }`}
// //             >
// //               <History className="h-4 w-4" />
// //               <span>Bill History</span>
// //             </button>
// //           </div>
// //         </div>
// //       </nav>

// //       {/* Main Content */}
// //       <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
// //         {activeView === 'search' && (
// //           <div className="space-y-6">
// //             <div className="text-center">
// //               <h2 className="text-3xl font-bold text-gray-900 mb-2">
// //                 Search Medicines
// //               </h2>
// //               <p className="text-gray-600">
// //                 Find medicines quickly with our smart search system
// //               </p>
// //             </div>
// //             <MedicineSearch />
// //           </div>
// //         )}

// //         {activeView === 'cart' && (
// //           <div className="bg-white rounded-lg shadow p-6">
// //             <h2 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart</h2>
// //             {cart.length === 0 ? (
// //               <div className="text-center py-12">
// //                 <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
// //                 <p className="text-gray-500">Your cart is empty</p>
// //                 <button
// //                   onClick={() => setActiveView('search')}
// //                   className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
// //                 >
// //                   Start Shopping
// //                 </button>
// //               </div>
// //             ) : (
// //               <CartView />
// //             )}
// //           </div>
// //         )}

// //         {activeView === 'history' && (
// //           <div className="bg-white rounded-lg shadow p-6">
// //             <h2 className="text-2xl font-bold text-gray-900 mb-6">Bill History</h2>
// //             <BillHistory />
// //           </div>
// //         )}
// //       </main>

// //       {/* Floating Cart Badge */}
// //       {getTotalItems() > 0 && activeView !== 'cart' && (
// //         <div className="fixed bottom-4 right-4">
// //           <button
// //             onClick={() => setActiveView('cart')}
// //             className="bg-blue-600 text-white rounded-full p-4 shadow-lg hover:bg-blue-700 transition-colors"
// //           >
// //             <div className="flex items-center space-x-2">
// //               <ShoppingCart className="h-6 w-6" />
// //               <span className="font-bold">{getTotalItems()}</span>
// //             </div>
// //             <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold">
// //               {getTotalItems()}
// //             </div>
// //           </button>
// //         </div>
// //       )}
// //     </div>
// //   );
// // };

// // // Cart View Component
// // const CartView = () => {
// //   const { cart, updateQuantity, removeFromCart, getTotalAmount } = useContext(CartContext);
// //   const [isGeneratingBill, setIsGeneratingBill] = useState(false);

// //   const handleGenerateBill = async () => {
// //     setIsGeneratingBill(true);
// //     try {
// //       // API call to generate bill
// //       const response = await fetch('/api/bills/generate', {
// //         method: 'POST',
// //         headers: {
// //           'Content-Type': 'application/json',
// //           'Authorization': `Bearer ${localStorage.getItem('token')}`
// //         },
// //         body: JSON.stringify({ items: cart })
// //       });
      
// //       if (response.ok) {
// //         const blob = await response.blob();
// //         const url = window.URL.createObjectURL(blob);
// //         const a = document.createElement('a');
// //         a.href = url;
// //         a.download = `bill-${Date.now()}.pdf`;
// //         a.click();
// //         window.URL.revokeObjectURL(url);
// //       }
// //     } catch (error) {
// //       console.error('Error generating bill:', error);
// //     }
// //     setIsGeneratingBill(false);
// //   };

// //   return (
// //     <div className="space-y-4">
// //       {cart.map((item) => (
// //         <div key={item._id} className="flex items-center justify-between p-4 border rounded-lg">
// //           <div className="flex-1">
// //             <h3 className="font-semibold">{item.name}</h3>
// //             <p className="text-sm text-gray-600">{item.company} - {item.strength}</p>
// //             <p className="text-lg font-bold text-green-600">₹{item.price}</p>
// //           </div>
// //           <div className="flex items-center space-x-3">
// //             <button
// //               onClick={() => updateQuantity(item._id, item.quantity - 1)}
// //               className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
// //             >
// //               -
// //             </button>
// //             <span className="font-semibold min-w-[30px] text-center">{item.quantity}</span>
// //             <button
// //               onClick={() => updateQuantity(item._id, item.quantity + 1)}
// //               className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
// //             >
// //               +
// //             </button>
// //             <button
// //               onClick={() => removeFromCart(item._id)}
// //               className="text-red-500 hover:text-red-700 ml-4"
// //             >
// //               Remove
// //             </button>
// //           </div>
// //         </div>
// //       ))}
      
// //       <div className="border-t pt-4">
// //         <div className="flex justify-between items-center mb-4">
// //           <span className="text-xl font-bold">Total: ₹{getTotalAmount()}</span>
// //           <button
// //             onClick={handleGenerateBill}
// //             disabled={isGeneratingBill}
// //             className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
// //           >
// //             {isGeneratingBill ? 'Generating...' : 'Generate Bill'}
// //           </button>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // // Bill History Component
// // const BillHistory = () => {
// //   const [bills, setBills] = useState([]);
// //   const [loading, setLoading] = useState(true);

// //   React.useEffect(() => {
// //     fetchBillHistory();
// //   }, []);

// //   const fetchBillHistory = async () => {
// //     try {
// //       const response = await fetch('/api/bills/history', {
// //         headers: {
// //           'Authorization': `Bearer ${localStorage.getItem('token')}`
// //         }
// //       });
// //       const data = await response.json();
// //       setBills(data);
// //     } catch (error) {
// //       console.error('Error fetching bills:', error);
// //     }
// //     setLoading(false);
// //   };

// //   if (loading) {
// //     return <div className="text-center py-8">Loading bill history...</div>;
// //   }

// //   return (
// //     <div className="space-y-4">
// //       {bills.length === 0 ? (
// //         <div className="text-center py-12">
// //           <History className="h-16 w-16 text-gray-300 mx-auto mb-4" />
// //           <p className="text-gray-500">No bills generated yet</p>
// //         </div>
// //       ) : (
// //         bills.map((bill) => (
// //           <div key={bill._id} className="p-4 border rounded-lg">
// //             <div className="flex justify-between items-start">
// //               <div>
// //                 <p className="font-semibold">Bill #{bill.billNumber}</p>
// //                 <p className="text-sm text-gray-600">
// //                   {new Date(bill.createdAt).toLocaleDateString()} at{' '}
// //                   {new Date(bill.createdAt).toLocaleTimeString()}
// //                 </p>
// //                 <p className="text-sm text-gray-600">{bill.items.length} items</p>
// //               </div>
// //               <div className="text-right">
// //                 <p className="text-xl font-bold text-green-600">₹{bill.totalAmount}</p>
// //                 <button className="text-blue-600 hover:text-blue-800 text-sm">
// //                   Download PDF
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //         ))
// //       )}
// //     </div>
// //   );
// // };

// // export default WorkerDashboard;

// // src/pages/Worker/Dashboard.js      working dashboard
// import React, { useState, useContext } from 'react';
// import { ShoppingCart, History, User, LogOut, Package } from 'lucide-react';
// import MedicineSearch from '../components/MedicineSearch';




// import { CartContext } from '../context/CartContext';
// import { AuthContext } from '../context/AuthContext';

// const WorkerDashboard = () => {
//   const { cart, getTotalItems, getTotalAmount } = useContext(CartContext);
//   const { user, logout } = useContext(AuthContext);
//   const [activeView, setActiveView] = useState('search');

//   const handleLogout = () => {
//     logout();
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Header */}
//       <header className="bg-white shadow-sm border-b">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center py-4">
//             <div className="flex items-center space-x-3">
//               <Package className="h-8 w-8 text-blue-600" />
//               <h1 className="text-2xl font-bold text-gray-900">
//                 PharmaCare Worker
//               </h1>
//             </div>
            
//             <div className="flex items-center space-x-4">
//               <div className="text-sm text-gray-600">
//                 Welcome, <span className="font-medium">{user?.name}</span>
//               </div>
//               <button
//                 onClick={handleLogout}
//                 className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
//               >
//                 <LogOut className="h-5 w-5" />
//                 <span>Logout</span>
//               </button>
//             </div>
//           </div>
//         </div>
//       </header>

//       {/* Navigation Tabs */}
//       <nav className="bg-white border-b">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex space-x-8">
//             <button
//               onClick={() => setActiveView('search')}
//               className={`py-4 px-1 border-b-2 font-medium text-sm ${
//                 activeView === 'search'
//                   ? 'border-blue-500 text-blue-600'
//                   : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//               }`}
//             >
//               Search Medicines
//             </button>
//             <button
//               onClick={() => setActiveView('cart')}
//               className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
//                 activeView === 'cart'
//                   ? 'border-blue-500 text-blue-600'
//                   : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//               }`}
//             >
//               <ShoppingCart className="h-4 w-4" />
//               <span>Cart ({getTotalItems()})</span>
//             </button>
//             <button
//               onClick={() => setActiveView('history')}
//               className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
//                 activeView === 'history'
//                   ? 'border-blue-500 text-blue-600'
//                   : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//               }`}
//             >
//               <History className="h-4 w-4" />
//               <span>Bill History</span>
//             </button>
//           </div>
//         </div>
//       </nav>

//       {/* Main Content */}
//       <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {activeView === 'search' && (
//           <div className="space-y-6">
//             <div className="text-center">
//               <h2 className="text-3xl font-bold text-gray-900 mb-2">
//                 Search Medicines
//               </h2>
//               <p className="text-gray-600">
//                 Find medicines quickly with our smart search system
//               </p>
//             </div>
//             <MedicineSearch />
//           </div>
//         )}

//         {activeView === 'cart' && (
//           <div className="bg-white rounded-lg shadow p-6">
//             <h2 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart</h2>
//             {cart.length === 0 ? (
//               <div className="text-center py-12">
//                 <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
//                 <p className="text-gray-500">Your cart is empty</p>
//                 <button
//                   onClick={() => setActiveView('search')}
//                   className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
//                 >
//                   Start Shopping
//                 </button>
//               </div>
//             ) : (
//               <CartView />
//             )}
//           </div>
//         )}

//         {activeView === 'history' && (
//           <div className="bg-white rounded-lg shadow p-6">
//             <h2 className="text-2xl font-bold text-gray-900 mb-6">Bill History</h2>
//             <BillHistory />
//           </div>
//         )}
//       </main>

//       {/* Floating Cart Badge */}
//       {getTotalItems() > 0 && activeView !== 'cart' && (
//         <div className="fixed bottom-4 right-4">
//           <button
//             onClick={() => setActiveView('cart')}
//             className="bg-blue-600 text-white rounded-full p-4 shadow-lg hover:bg-blue-700 transition-colors"
//           >
//             <div className="flex items-center space-x-2">
//               <ShoppingCart className="h-6 w-6" />
//               <span className="font-bold">{getTotalItems()}</span>
//             </div>
//             <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold">
//               {getTotalItems()}
//             </div>
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// // Cart View Component
// const CartView = () => {
//   const { cart, updateQuantity, removeFromCart, getTotalAmount } = useContext(CartContext);
//   const [isGeneratingBill, setIsGeneratingBill] = useState(false);

//   const handleGenerateBill = async () => {
//     setIsGeneratingBill(true);
//     try {
//       // API call to generate bill
//       const response = await fetch('http://localhost:5000/api/bills/generate', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${localStorage.getItem('token')}`
//         },
//         body: JSON.stringify({ items: cart })
//       });
      
//       if (response.ok) {
//         const blob = await response.blob();
//         const url = window.URL.createObjectURL(blob);
//         const a = document.createElement('a');
//         a.href = url;
//         a.download = `bill-${Date.now()}.pdf`;
//         a.click();
//         window.URL.revokeObjectURL(url);
//       }
//     } catch (error) {
//       console.error('Error generating bill:', error);
//     }
//     setIsGeneratingBill(false);
//   };

//   return (
//     <div className="space-y-4">
//     {Array.isArray(cart) && cart.length > 0 ? (
//       cart.map((item) => (
//         <div key={item._id} className="flex items-center justify-between p-4 border rounded-lg">
//           <div className="flex-1">
//             <h3 className="font-semibold">{item.name}</h3>
//             <p className="text-sm text-gray-600">{item.company} - {item.strength}</p>
//             <p className="text-lg font-bold text-green-600">₹{item.price}</p>
//           </div>
//           <div className="flex items-center space-x-3">
//             <button
//               onClick={() => updateQuantity(item._id, item.quantity - 1)}
//               className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
//             >
//               -
//             </button>
//             <span className="font-semibold min-w-[30px] text-center">{item.quantity}</span>
//             <button
//               onClick={() => updateQuantity(item._id, item.quantity + 1)}
//               className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
//             >
//               +
//             </button>
//             <button
//               onClick={() => removeFromCart(item._id)}
//               className="text-red-500 hover:text-red-700 ml-4"
//             >
//               Remove
//             </button>
//           </div>
//         </div>
//       ))
//     ) : (
//       <p>Your cart is empty</p>
//     )}
      
//       <div className="border-t pt-4">
//         <div className="flex justify-between items-center mb-4">
//           <span className="text-xl font-bold">Total: ₹{getTotalAmount()}</span>
//           <button
//             onClick={handleGenerateBill}
//             disabled={isGeneratingBill}
//             className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
//           >
//             {isGeneratingBill ? 'Generating...' : 'Generate Bill'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // Bill History Component
// const BillHistory = () => {
//   const [bills, setBills] = useState([]);
//   const [loading, setLoading] = useState(true);

//   React.useEffect(() => {
//     fetchBillHistory();
//   }, []);

//   const fetchBillHistory = async () => {
//     try {
//       const response = await fetch('http://localhost:5000/api/bills/history', {
//         headers: {
//           'Authorization': `Bearer ${localStorage.getItem('token')}`
//         }
//       });
//       const data = await response.json();
//       setBills(data);
//     } catch (error) {
//       console.error('Error fetching bills:', error);
//     }
//     setLoading(false);
//   };

//   if (loading) {
//     return <div className="text-center py-8">Loading bill history...</div>;
//   }

//   return (
//     <div className="space-y-4">
// {Array.isArray(bills) && bills.length === 0 ? (
//   <div className="text-center py-12">
//     <History className="h-16 w-16 text-gray-300 mx-auto mb-4" />
//     <p className="text-gray-500">No bills generated yet</p>
//   </div>
// ) : (
//   Array.isArray(bills) && bills.map((bill) => (
//     <div key={bill._id} className="p-4 border rounded-lg">
//       <div className="flex justify-between items-start">
//         <div>
//           <p className="font-semibold">Bill #{bill.billNumber}</p>
//           <p className="text-sm text-gray-600">
//             {new Date(bill.createdAt).toLocaleDateString()} at{' '}
//             {new Date(bill.createdAt).toLocaleTimeString()}
//           </p>
//           <p className="text-sm text-gray-600">{bill.items.length} items</p>
//         </div>
//         <div className="text-right">
//           <p className="text-xl font-bold text-green-600">₹{bill.totalAmount}</p>
//           <button className="text-blue-600 hover:text-blue-800 text-sm">
//             Download PDF
//           </button>
//         </div>
//       </div>
//     </div>
//   ))
// )}

//     </div>
//   );
// };

// export default WorkerDashboard;