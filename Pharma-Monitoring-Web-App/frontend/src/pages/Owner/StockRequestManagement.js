// src/components/StockRequest/AdminStockDashboard.js
import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Package, AlertTriangle, Search, Calendar, User, ChevronDown, ChevronUp, MessageCircle, Mail, Phone } from 'lucide-react';
import { useStockRequests } from '../../hooks/useStockRequests';

const AdminStockDashboard = () => {
  const {
    requests,
    vendors,
    stats,
    loading,
    error,
    fetchRequests,
    fetchVendors,
    approveRequest,
    rejectRequest,
    markAsOrdered,
    markAsReceived,
    getFilteredRequests
  } = useStockRequests('admin');

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [expandedRequest, setExpandedRequest] = useState(null);

  // Form states for approval
  const [approvalForms, setApprovalForms] = useState({});

  useEffect(() => {
    fetchRequests();
    fetchVendors();
  }, [fetchRequests, fetchVendors]);

  // Initialize approval form for a request
  const initApprovalForm = (requestId) => {
    if (!approvalForms[requestId]) {
      setApprovalForms(prev => ({
        ...prev,
        [requestId]: {
          vendorId: '',
          expectedDeliveryDate: '',
          adminNotes: ''
        }
      }));
    }
  };

  // Update approval form
  const updateApprovalForm = (requestId, field, value) => {
    setApprovalForms(prev => ({
      ...prev,
      [requestId]: {
        ...prev[requestId],
        [field]: value
      }
    }));
  };

  // Handle approve
  const handleApprove = async (requestId) => {
    const formData = approvalForms[requestId];
    
    if (!formData?.vendorId || !formData?.expectedDeliveryDate) {
      alert('Please select a vendor and expected delivery date');
      return;
    }

    try {
      await approveRequest(requestId, formData);
      setExpandedRequest(null);
      alert('Request approved successfully!');
    } catch (error) {
      alert('Failed to approve request: ' + error.message);
    }
  };

  // Handle reject
  const handleReject = async (requestId) => {
    const reason = approvalForms[requestId]?.adminNotes;
    
    if (!reason) {
      alert('Please provide a reason for rejection');
      return;
    }

    if (!window.confirm('Are you sure you want to reject this request?')) {
      return;
    }

    try {
      await rejectRequest(requestId, reason);
      setExpandedRequest(null);
      alert('Request rejected');
    } catch (error) {
      alert('Failed to reject request: ' + error.message);
    }
  };

  // Handle mark as ordered
  const handleMarkOrdered = async (requestId) => {
    const invoiceNumber = prompt('Enter invoice number:');
    const totalCost = prompt('Enter total cost:');
    
    if (invoiceNumber && totalCost) {
      try {
        await markAsOrdered(requestId, {
          invoiceNumber,
          totalCost: parseFloat(totalCost),
          orderDate: new Date()
        });
        alert('Request marked as ordered');
      } catch (error) {
        alert('Failed to mark as ordered: ' + error.message);
      }
    }
  };

  // Handle mark as received
  const handleMarkReceived = async (requestId, requestedQuantity) => {
    const receivedQuantity = prompt(`Enter received quantity (requested: ${requestedQuantity}):`);
    
    if (receivedQuantity) {
      try {
        await markAsReceived(requestId, {
          receivedQuantity: parseInt(receivedQuantity),
          actualDeliveryDate: new Date()
        });
        alert('Stock received and inventory updated!');
      } catch (error) {
        alert('Failed to mark as received: ' + error.message);
      }
    }
  };

  // Generate communication messages
  const generateWhatsAppMessage = (request, vendor) => {
    const message = `Hello ${vendor.name},

We need to place an urgent order:

📦 *Order Details:*
Medicine: ${request.tablet?.name} (${request.tablet?.brand})
Quantity: ${request.requestedQuantity}
Priority: ${request.urgencyLevel.toUpperCase()}
Reference: ${request.requestNumber}

🏥 PharmaCare Medical Store
⚡ Urgency: ${request.urgencyLevel === 'Critical' ? 'IMMEDIATE' : request.urgencyLevel}

${request.reason ? `📝 Notes: ${request.reason}` : ''}

Please confirm availability and delivery time.

Thank you!`;
    
    const encodedMessage = encodeURIComponent(message);
    const phone = vendor.phone.replace(/\D/g, '');
    window.open(`https://wa.me/${phone}?text=${encodedMessage}`, '_blank');
  };

  // Get filtered requests
  const filteredRequests = getFilteredRequests({
    status: filterStatus,
    urgencyLevel: filterPriority,
    search: searchTerm
  });

  // Status badge
  const getStatusBadge = (status) => {
    const badges = {
      Pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      Approved: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
      Rejected: { color: 'bg-red-100 text-red-800', icon: XCircle },
      Ordered: { color: 'bg-purple-100 text-purple-800', icon: Package },
      Received: { color: 'bg-green-100 text-green-800', icon: CheckCircle }
    };
    const badge = badges[status] || badges.Pending;
    const Icon = badge.icon;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${badge.color} flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {status}
      </span>
    );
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

  if (loading && requests.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-600 text-sm font-medium">Pending</p>
                <p className="text-2xl font-bold text-yellow-900">{stats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Approved</p>
                <p className="text-2xl font-bold text-blue-900">{stats.approved}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Ordered</p>
                <p className="text-2xl font-bold text-purple-900">{stats.ordered}</p>
              </div>
              <Package className="w-8 h-8 text-purple-600" />
            </div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-600 text-sm font-medium">Critical</p>
                <p className="text-2xl font-bold text-red-900">{stats.critical}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by medicine or request ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Ordered">Ordered</option>
            <option value="Received">Received</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No requests found</p>
          </div>
        ) : (
          filteredRequests.map(request => {
            const isExpanded = expandedRequest === request._id;
            const isPending = request.status === 'Pending';
            const isCritical = request.urgencyLevel === 'Critical';

            // Initialize form when expanding
            if (isExpanded && !approvalForms[request._id]) {
              initApprovalForm(request._id);
            }

            return (
              <div
                key={request._id}
                className={`bg-white rounded-lg shadow-sm border-2 p-6 transition ${
                  isCritical && isPending ? 'border-red-500' : 'border-gray-200'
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
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {request.requestedBy?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(request.createdAt).toLocaleDateString()}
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
                    <p className="text-xs text-gray-500 mb-1">Brand</p>
                    <p className="font-semibold">{request.tablet?.brand}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Quantity Needed</p>
                    <p className="font-semibold text-blue-600">{request.requestedQuantity}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Current Stock</p>
                    <p className="font-semibold text-red-600">{request.currentStock}</p>
                  </div>
                </div>

                {/* Worker's Reason */}
                {request.reason && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1 font-medium">Worker's Request Reason:</p>
                    <p className="text-sm text-gray-800">{request.reason}</p>
                  </div>
                )}

                {/* Actions Toggle */}
                {isPending && (
                  <button
                    onClick={() => setExpandedRequest(isExpanded ? null : request._id)}
                    className="w-full py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium flex items-center justify-center gap-2 transition"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    {isExpanded ? 'Hide Actions' : 'Show Actions'}
                  </button>
                )}

                {/* Expanded Actions */}
                {isExpanded && isPending && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-4">
                    {/* Vendor Selection */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Select Vendor *</label>
                      <select
                        value={approvalForms[request._id]?.vendorId || ''}
                        onChange={(e) => updateApprovalForm(request._id, 'vendorId', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Choose a vendor...</option>
                        {vendors.map(vendor => (
                          <option key={vendor._id} value={vendor._id}>
                            {vendor.name} - {vendor.company} (Rating: {vendor.performance?.qualityRating || 5}/5)
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quick Contact Vendor */}
                    {approvalForms[request._id]?.vendorId && (
                      <div>
                        <label className="block text-sm font-medium mb-2">Quick Contact</label>
                        <div className="grid grid-cols-3 gap-2">
                          {(() => {
                            const selectedVendor = vendors.find(v => v._id === approvalForms[request._id]?.vendorId);
                            return selectedVendor ? (
                              <>
                                <button
                                  onClick={() => generateWhatsAppMessage(request, selectedVendor)}
                                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center justify-center gap-2"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                  WhatsApp
                                </button>
                                <button
                                  onClick={() => window.open(`tel:${selectedVendor.phone}`)}
                                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2"
                                >
                                  <Phone className="w-4 h-4" />
                                  Call
                                </button>
                                <button
                                  onClick={() => window.open(`mailto:${selectedVendor.email}`)}
                                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center justify-center gap-2"
                                >
                                  <Mail className="w-4 h-4" />
                                  Email
                                </button>
                              </>
                            ) : null;
                          })()}
                        </div>
                      </div>
                    )}

                    {/* Expected Delivery Date */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Expected Delivery Date *</label>
                      <input
                        type="date"
                        value={approvalForms[request._id]?.expectedDeliveryDate || ''}
                        onChange={(e) => updateApprovalForm(request._id, 'expectedDeliveryDate', e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Admin Notes */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Admin Notes</label>
                      <textarea
                        value={approvalForms[request._id]?.adminNotes || ''}
                        onChange={(e) => updateApprovalForm(request._id, 'adminNotes', e.target.value)}
                        placeholder="Add notes about this request..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 h-20"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApprove(request._id)}
                        disabled={loading}
                        className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <CheckCircle className="w-5 h-5" />
                        Approve Request
                      </button>
                      <button
                        onClick={() => handleReject(request._id)}
                        disabled={loading}
                        className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <XCircle className="w-5 h-5" />
                        Reject Request
                      </button>
                    </div>
                  </div>
                )}

                {/* Status Actions for Approved/Ordered */}
                {request.status === 'Approved' && (
                  <div className="mt-4">
                    <button
                      onClick={() => handleMarkOrdered(request._id)}
                      className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium"
                    >
                      Mark as Ordered
                    </button>
                  </div>
                )}

                {request.status === 'Ordered' && (
                  <div className="mt-4">
                    <button
                      onClick={() => handleMarkReceived(request._id, request.requestedQuantity)}
                      className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
                    >
                      Mark as Received & Update Stock
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AdminStockDashboard;