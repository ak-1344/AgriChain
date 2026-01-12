import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, FileText, CheckCircle, XCircle, Clock, Package, MapPin, Calendar, Truck, CreditCard } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { companyService } from '../../services/companyService';
import { ProcurementOrder, Crop } from '../../types';
import PaymentModal from './PaymentModal';

const ProcurementOrders: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<ProcurementOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ProcurementOrder | null>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [poData, setPoData] = useState({
    cropId: '',
    farmerId: '',
    quantity: '',
    unitPrice: '',
    deliveryAddress: '',
    deliveryDate: '',
    notes: ''
  });
  const [approvalComments, setApprovalComments] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState<ProcurementOrder | null>(null);

  useEffect(() => {
    if (user?.id) {
      fetchOrders();
      fetchAvailableCrops();
    }
  }, [user?.id]);

  const fetchOrders = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await companyService.getMyPOs(user.id);
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableCrops = async () => {
    try {
      const data = await companyService.getAllCrops();
      setCrops(data.filter(c => c.status === 'available'));
    } catch (error) {
      console.error('Error fetching crops:', error);
    }
  };

  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    try {
      await companyService.createPO({
        companyId: user.id,
        cropId: poData.cropId,
        farmerId: poData.farmerId,
        quantity: parseFloat(poData.quantity),
        unitPrice: parseFloat(poData.unitPrice),
        totalPrice: parseFloat(poData.quantity) * parseFloat(poData.unitPrice),
        deliveryAddress: poData.deliveryAddress,
        deliveryDate: poData.deliveryDate,
        notes: poData.notes || undefined,
        createdBy: user.id
      });
      setShowCreateModal(false);
      setPoData({
        cropId: '',
        farmerId: '',
        quantity: '',
        unitPrice: '',
        deliveryAddress: '',
        deliveryDate: '',
        notes: ''
      });
      fetchOrders();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create PO');
    }
  };

  const handleApprove = async (poId: string, level: number) => {
    try {
      await companyService.approvePO(poId, level, approvalComments);
      setSelectedOrder(null);
      setApprovalComments('');
      fetchOrders();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to approve PO');
    }
  };

  const handleReject = async (poId: string, level: number) => {
    if (!approvalComments.trim()) {
      alert('Please provide comments for rejection');
      return;
    }
    try {
      await companyService.rejectPO(poId, level, approvalComments);
      setSelectedOrder(null);
      setApprovalComments('');
      fetchOrders();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to reject PO');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'delivered':
        return 'bg-[#E8F5E9] text-[#43A047]';
      case 'approved':
      case 'acknowledged':
      case 'in_transit':
        return 'bg-[#E3F2FD] text-[#1565C0]';
      case 'rejected':
      case 'cancelled':
        return 'bg-[#FFEBEE] text-[#E53935]';
      case 'pending_approval':
      case 'draft':
        return 'bg-[#FFF3E0] text-[#FFB300]';
      default:
        return 'bg-[#F4F8FB] text-[#455A64]';
    }
  };

  const selectedCrop = crops.find(c => c._id === poData.cropId);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-[#263238]">Procurement Orders</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateModal(true)}
          className="bg-[#1565C0] hover:bg-[#0D47A1] text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>Create PO</span>
        </motion.button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1565C0]"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[#455A64] text-lg">No procurement orders found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <motion.div
              key={order._id || order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-[#263238]">
                    PO #{order.poNumber}
                  </h3>
                  <p className="text-sm text-[#78909C]">{order.cropName}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                  {order.status.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center space-x-2">
                  <Package className="h-5 w-5 text-[#1565C0]" />
                  <div>
                    <p className="text-sm text-[#78909C]">Quantity</p>
                    <p className="text-lg font-semibold text-[#263238]">{order.quantity}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-[#1565C0]" />
                  <div>
                    <p className="text-sm text-[#78909C]">Total Price</p>
                    <p className="text-lg font-semibold text-[#263238]">
                      ₹{order.totalPrice.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-[#1565C0]" />
                  <div>
                    <p className="text-sm text-[#78909C]">Delivery Date</p>
                    <p className="text-lg font-semibold text-[#263238]">
                      {new Date(order.deliveryDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {order.trackingNumber && (
                <div className="mb-4 flex items-center space-x-2">
                  <Truck className="h-5 w-5 text-[#1565C0]" />
                  <div>
                    <p className="text-sm text-[#78909C]">Tracking Number</p>
                    <p className="text-[#263238] font-semibold">{order.trackingNumber}</p>
                  </div>
                </div>
              )}

              {/* Approval Workflow */}
              {order.approvalWorkflow && order.approvalWorkflow.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-[#263238] mb-2">Approval Workflow</p>
                  <div className="space-y-2">
                    {order.approvalWorkflow.map((step, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border ${
                          step.status === 'approved'
                            ? 'bg-[#E8F5E9] border-[#43A047]/30'
                            : step.status === 'rejected'
                            ? 'bg-[#FFEBEE] border-[#E53935]/30'
                            : 'bg-[#F4F8FB] border-[#CFD8DC]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-[#263238] font-medium">
                              Level {step.level}: {step.approverName}
                            </p>
                            {step.comments && (
                              <p className="text-xs text-[#455A64] mt-1">{step.comments}</p>
                            )}
                          </div>
                          {step.status === 'approved' && (
                            <CheckCircle className="h-5 w-5 text-[#43A047]" />
                          )}
                          {step.status === 'rejected' && (
                            <XCircle className="h-5 w-5 text-[#E53935]" />
                          )}
                          {step.status === 'pending' && (
                            <Clock className="h-5 w-5 text-[#FFB300]" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2">
                {(order.paymentStatus !== 'paid' && order.status === 'approved' && order.totalPrice) && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectedOrderForPayment(order);
                      setShowPaymentModal(true);
                    }}
                    className="px-4 py-2 bg-[#43A047] hover:bg-[#388E3C] text-white rounded-lg text-sm transition-colors flex items-center space-x-1"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Pay Now</span>
                  </motion.button>
                )}
                {order.paymentStatus === 'paid' && (
                  <div className="px-4 py-2 bg-[#E8F5E9] text-[#43A047] rounded-lg text-sm flex items-center space-x-1">
                    <CheckCircle className="h-4 w-4" />
                    <span>Paid</span>
                  </div>
                )}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedOrder(order)}
                  className="px-4 py-2 bg-[#26A69A] hover:bg-[#00897B] text-white rounded-lg text-sm transition-colors"
                >
                  View Details
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create PO Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-[#E0E0E0] w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-xl font-semibold text-[#263238] mb-4">Create Purchase Order</h3>
            <form onSubmit={handleCreatePO} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Select Crop
                </label>
                <select
                  value={poData.cropId}
                  onChange={(e) => {
                    const crop = crops.find(c => c._id === e.target.value);
                    setPoData({
                      ...poData,
                      cropId: e.target.value,
                      farmerId: crop?.farmerId || '',
                      unitPrice: crop?.pricePerUnit.toString() || ''
                    });
                  }}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  required
                >
                  <option value="">Select a crop</option>
                  {crops.map((crop) => (
                    <option key={crop._id} value={crop._id}>
                      {crop.name} - ₹{crop.pricePerUnit}/{crop.unit} (Available: {crop.quantity} {crop.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#263238] mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={poData.quantity}
                    onChange={(e) => setPoData({ ...poData, quantity: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                    required
                    min={1}
                    max={selectedCrop?.quantity}
                    step="0.01"
                  />
                  {selectedCrop && (
                    <p className="text-xs text-[#78909C] mt-1">
                      Max available: {selectedCrop.quantity} {selectedCrop.unit}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#263238] mb-1">
                    Unit Price (₹)
                  </label>
                  <input
                    type="number"
                    value={poData.unitPrice}
                    onChange={(e) => setPoData({ ...poData, unitPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                    required
                    min={0}
                    step="0.01"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Delivery Address
                </label>
                <textarea
                  value={poData.deliveryAddress}
                  onChange={(e) => setPoData({ ...poData, deliveryAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Delivery Date
                </label>
                <input
                  type="date"
                  value={poData.deliveryDate}
                  onChange={(e) => setPoData({ ...poData, deliveryDate: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  value={poData.notes}
                  onChange={(e) => setPoData({ ...poData, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  rows={2}
                />
              </div>

              {poData.quantity && poData.unitPrice && (
                <div className="p-4 bg-[#E3F2FD] rounded-lg">
                  <p className="text-sm text-[#78909C]">Total Price</p>
                  <p className="text-2xl font-bold text-[#1565C0]">
                    ₹{(parseFloat(poData.quantity) * parseFloat(poData.unitPrice)).toLocaleString()}
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-[#F4F8FB] hover:bg-[#CFD8DC] text-[#455A64] rounded-md transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-[#1565C0] hover:bg-[#0D47A1] text-white rounded-md transition-colors"
                >
                  Create PO
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-[#E0E0E0] w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold text-[#263238]">
                  PO #{selectedOrder.poNumber}
                </h3>
                <p className="text-sm text-[#78909C]">{selectedOrder.cropName}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-[#78909C] hover:text-[#263238]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-[#78909C]">Delivery Address</p>
                <p className="text-[#263238]">{selectedOrder.deliveryAddress}</p>
              </div>

              {selectedOrder.notes && (
                <div>
                  <p className="text-sm text-[#78909C]">Notes</p>
                  <p className="text-[#263238]">{selectedOrder.notes}</p>
                </div>
              )}

              {/* Approval actions if pending */}
              {selectedOrder.status === 'pending_approval' &&
                selectedOrder.approvalWorkflow &&
                selectedOrder.currentApprovalLevel !== undefined && (
                  <div className="pt-4 border-t border-[#CFD8DC]">
                    <p className="text-sm font-semibold text-[#263238] mb-2">
                      Approval Comments
                    </p>
                    <textarea
                      value={approvalComments}
                      onChange={(e) => setApprovalComments(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20 mb-3"
                      rows={3}
                      placeholder="Enter approval comments..."
                    />
                    <div className="flex space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          handleReject(
                            selectedOrder._id || selectedOrder.id || '',
                            selectedOrder.currentApprovalLevel || 0
                          )
                        }
                        className="px-4 py-2 bg-[#FFEBEE] hover:bg-[#FFCDD2] text-[#E53935] rounded-md transition-colors"
                      >
                        Reject
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          handleApprove(
                            selectedOrder._id || selectedOrder.id || '',
                            selectedOrder.currentApprovalLevel || 0
                          )
                        }
                        className="px-4 py-2 bg-[#E8F5E9] hover:bg-[#C8E6C9] text-[#43A047] rounded-md transition-colors"
                      >
                        Approve
                      </motion.button>
                    </div>
                  </div>
                )}
            </div>
          </motion.div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedOrderForPayment && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedOrderForPayment(null);
          }}
          amount={selectedOrderForPayment.totalPrice || 0}
          orderId={selectedOrderForPayment._id || selectedOrderForPayment.id}
          description={`Payment for PO ${selectedOrderForPayment.poNumber || selectedOrderForPayment._id || selectedOrderForPayment.id} - ${selectedOrderForPayment.cropName || 'Order'}`}
          onSuccess={() => {
            fetchOrders(); // Refresh orders after successful payment
          }}
        />
      )}
    </div>
  );
};

export default ProcurementOrders;

