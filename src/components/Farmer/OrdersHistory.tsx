import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, Truck, CheckCircle, Download, Eye, Calendar, MapPin, AlertTriangle } from 'lucide-react';
import { Order } from '../../types';
import { farmerService } from '../../services/farmerService';
import { useAuth } from '../../contexts/AuthContext';

const OrdersHistory: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'sold' | 'verified' | 'payment_pending' | 'shipped' | 'delivered'>('all');

  useEffect(() => {
    const fetchOrders = async () => {
      if (user) {
        try {
          const farmerOrders = await farmerService.getOrders(user.id);
          setOrders(farmerOrders);
        } catch (error) {
          console.error('Error fetching orders:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchOrders();
  }, [user]);

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sold': return <Package className="h-5 w-5 text-green-400" />;
      case 'verified': return <CheckCircle className="h-5 w-5 text-blue-400" />;
      case 'payment_pending': return <AlertTriangle className="h-5 w-5 text-yellow-400" />;
      case 'shipped': return <Truck className="h-5 w-5 text-blue-400" />;
      default: return <Package className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sold': return 'bg-green-500/20 border-green-500/30';
      case 'verified': return 'bg-blue-500/20 border-blue-500/30';
      case 'payment_pending': return 'bg-yellow-500/20 border-yellow-500/30';
      case 'shipped': return 'bg-blue-500/20 border-blue-500/30';
      default: return 'bg-gray-500/20 border-gray-500/30';
    }
  };

  const handleDownloadInvoice = (invoiceUrl: string) => {
    // Mock download - in real app, trigger download
    window.open(invoiceUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[#838F6F]">Loading orders...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#F2F1ED]">Orders History</h2>
        <div className="flex items-center space-x-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="px-3 py-2 bg-[#161616] border border-[#710014]/30 rounded-lg text-[#F2F1ED] focus:border-[#710014] focus:outline-none"
          >
            <option value="all">All Orders</option>
            <option value="sold">Sold</option>
            <option value="verified">Verified</option>
            <option value="payment_pending">Payment Pending</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-[#838F6F] mx-auto mb-4" />
          <p className="text-[#838F6F]">No orders found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-[#161616]/60 backdrop-blur-md border rounded-xl p-6 ${getStatusColor(order.status)}`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(order.status)}
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[#F2F1ED] font-semibold">{order.cropName}</span>
                      <span className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(order.status).split(' ')[0]}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="text-sm text-[#838F6F] flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-[#F2F1ED]">₹{order.price * order.quantity}</div>
                  <div className="text-sm text-[#838F6F]">{order.quantity} units @ ₹{order.price}/unit</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="text-sm text-[#838F6F]">Buyer</div>
                  <div className="text-[#F2F1ED] font-semibold">{order.buyerName}</div>
                </div>
                <div>
                  <div className="text-sm text-[#838F6F]">Delivery Location</div>
                  <div className="text-[#F2F1ED] flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>Delhi, India</span> {/* Mock location */}
                  </div>
                </div>
              </div>

              {/* Timeline for status */}
              <div className="flex items-center space-x-4 mb-4">
                <div className={`flex items-center space-x-2 ${order.status === 'sold' ? 'text-green-400' : 'text-gray-500'}`}>
                  <Package className="h-4 w-4" />
                  <span className="text-sm">Sold</span>
                </div>
                <div className={`h-px w-8 ${['verified', 'payment_pending', 'shipped', 'delivered'].includes(order.status) ? 'bg-blue-400' : 'bg-gray-500'}`} />
                <div className={`flex items-center space-x-2 ${['verified', 'payment_pending', 'shipped', 'delivered'].includes(order.status) ? 'text-blue-400' : 'text-gray-500'}`}>
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm">Verified</span>
                </div>
                <div className={`h-px w-8 ${['payment_pending', 'shipped', 'delivered'].includes(order.status) ? 'bg-yellow-400' : 'bg-gray-500'}`} />
                <div className={`flex items-center space-x-2 ${['payment_pending', 'shipped', 'delivered'].includes(order.status) ? 'text-yellow-400' : 'text-gray-500'}`}>
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm">Payment Pending</span>
                </div>
                <div className={`h-px w-8 ${['shipped', 'delivered'].includes(order.status) ? 'bg-blue-400' : 'bg-gray-500'}`} />
                <div className={`flex items-center space-x-2 ${['shipped', 'delivered'].includes(order.status) ? 'text-blue-400' : 'text-gray-500'}`}>
                  <Truck className="h-4 w-4" />
                  <span className="text-sm">Shipped</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center space-x-2 px-4 py-2 bg-[#710014]/20 text-[#F2F1ED] rounded-lg hover:bg-[#710014]/30 transition-colors"
                >
                  <Eye className="h-4 w-4" />
                  <span>View Details</span>
                </motion.button>

                {order.invoiceUrl && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleDownloadInvoice(order.invoiceUrl!)}
                    className="flex items-center space-x-2 px-4 py-2 bg-[#838F6F]/20 text-[#F2F1ED] rounded-lg hover:bg-[#838F6F]/30 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Invoice</span>
                  </motion.button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersHistory;
