// src/components/StockRequest/MyRequests.js
import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Package, Calendar, User, FileText, AlertCircle } from 'lucide-react';
import { useStockRequests } from '../../hooks/useStockRequests';

const MyRequests = () => {
  const { requests, loading, error, fetchRequests } = useStockRequests('worker');
  const [filter, setFilter] = useState('all'); // all, pending, approved, rejected

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Get status badge
  const getStatusBadge = (status) => {
    const badges = {
      Pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'Pending' },
      'Under Review': { color: 'bg-blue-100 text-blue-800', icon: FileText, label: 'Under Review' },
      Approved: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle, label: 'Approved' },
      Rejected: { color: 'bg-red-100 text-red-800', icon: XCircle, label: 'Rejected' },
      Ordered: { color: 'bg-purple-100 text-purple-800', icon: Package, label: 'Ordered' },
      Received: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Received' },
      Cancelled: { color: 'bg-gray-100 text-gray-800', icon: XCircle, label: 'Cancelled' }
    };
    const badge = badges[status] || badges.Pending;
    const Icon = badge.icon;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${badge.color} flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {badge.label}
      </span>
    );
  };

  // Get priority badge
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

  // Filter requests
  const filteredRequests = requests.filter(req => {
    if (filter === 'all') return true;
    if (filter === 'pending') return req.status === 'Pending' || req.status === 'Under Review';
    if (filter === 'approved') return req.status === 'Approved' || req.status === 'Ordered';
    if (filter === 'rejected') return req.status === 'Rejected' || req.status === 'Cancelled';
    return true;
  });

  // Calculate days waiting
  const getDaysWaiting = (createdAt) => {
    const now = new Date();
    const created = new Date(createdAt);
    const diffTime = Math.abs(now - created);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading && requests.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <p className="text-red-800 font-medium">{error}</p>
        <button
          onClick={fetchRequests}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold mb-4">My Stock Requests</h2>
        
        {/* Filter Tabs */}
        <div className="flex gap-2 border-b">
          {[
            { id: 'all', label: 'All Requests', count: requests.length },
            { id: 'pending', label: 'Pending', count: requests.filter(r => r.status === 'Pending' || r.status === 'Under Review').length },
            { id: 'approved', label: 'Approved', count: requests.filter(r => r.status === 'Approved' || r.status === 'Ordered').length },
            { id: 'rejected', label: 'Rejected', count: requests.filter(r => r.status === 'Rejected' || r.status === 'Cancelled').length }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 font-medium text-sm transition border-b-2 ${
                filter === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                  filter === tab.id ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-700'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No {filter !== 'all' ? filter : ''} requests found</p>
          <p className="text-gray-400 text-sm mt-2">
            {filter === 'all' 
              ? 'Start by requesting stock for low inventory items'
              : 'Try changing the filter to see more requests'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map(request => {
            const daysWaiting = getDaysWaiting(request.createdAt);
            const isUrgent = request.urgencyLevel === 'Critical' || daysWaiting > 7;

            return (
              <div
                key={request._id}
                className={`bg-white rounded-lg shadow-sm border-2 p-6 transition ${
                  isUrgent && request.status === 'Pending' 
                    ? 'border-red-500 shadow-red-100' 
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                {/* Request Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-xl">{request.tablet?.name}</h3>
                      {getPriorityBadge(request.urgencyLevel)}
                      {getStatusBadge(request.status)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>{request.tablet?.brand} • {request.tablet?.company}</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(request.createdAt).toLocaleDateString()}
                      </span>
                      <span className={`flex items-center gap-1 font-medium ${daysWaiting > 5 ? 'text-orange-600' : 'text-gray-600'}`}>
                        <Clock className="w-4 h-4" />
                        {daysWaiting} days ago
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-mono bg-gray-100 px-3 py-1 rounded">
                    {request.requestNumber}
                  </span>
                </div>

                {/* Request Details */}
                <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Current Stock</p>
                    <p className="font-semibold text-red-600">{request.currentStock}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Requested Quantity</p>
                    <p className="font-semibold text-blue-600">{request.requestedQuantity}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Category</p>
                    <p className="font-semibold">{request.tablet?.category || 'N/A'}</p>
                  </div>
                </div>

                {/* Your Reason */}
                {request.reason && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1 font-medium">Your Request Reason:</p>
                    <p className="text-sm text-gray-800">{request.reason}</p>
                  </div>
                )}

                {/* Status-specific information */}
                {request.status === 'Approved' && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm font-medium text-green-900 mb-2">✓ Request Approved</p>
                    {request.orderDetails?.vendor && (
                      <p className="text-sm text-green-700">
                        Vendor: {request.orderDetails.vendor.name}
                      </p>
                    )}
                    {request.orderDetails?.expectedDeliveryDate && (
                      <p className="text-sm text-green-700">
                        Expected Delivery: {new Date(request.orderDetails.expectedDeliveryDate).toLocaleDateString()}
                      </p>
                    )}
                    {request.adminNotes && (
                      <p className="text-sm text-green-700 mt-1">
                        Note: {request.adminNotes}
                      </p>
                    )}
                  </div>
                )}

                {request.status === 'Rejected' && request.adminNotes && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm font-medium text-red-900 mb-1">✗ Request Rejected</p>
                    <p className="text-sm text-red-700">Reason: {request.adminNotes}</p>
                  </div>
                )}

                {request.status === 'Ordered' && (
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <p className="text-sm font-medium text-purple-900 mb-2">📦 Order Placed</p>
                    {request.orderDetails?.expectedDeliveryDate && (
                      <p className="text-sm text-purple-700">
                        Expected Delivery: {new Date(request.orderDetails.expectedDeliveryDate).toLocaleDateString()}
                      </p>
                    )}
                    {request.orderDetails?.invoiceNumber && (
                      <p className="text-sm text-purple-700">
                        Invoice: {request.orderDetails.invoiceNumber}
                      </p>
                    )}
                  </div>
                )}

                {request.status === 'Received' && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm font-medium text-green-900 mb-2">✓ Stock Received</p>
                    {request.orderDetails?.receivedQuantity && (
                      <p className="text-sm text-green-700">
                        Received Quantity: {request.orderDetails.receivedQuantity}
                      </p>
                    )}
                    {request.orderDetails?.actualDeliveryDate && (
                      <p className="text-sm text-green-700">
                        Delivered: {new Date(request.orderDetails.actualDeliveryDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                )}

                {/* Pending Warning */}
                {request.status === 'Pending' && daysWaiting > 5 && (
                  <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-orange-900">
                        Request pending for {daysWaiting} days
                      </p>
                      <p className="text-xs text-orange-700">
                        Contact admin if this is urgent
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRequests;