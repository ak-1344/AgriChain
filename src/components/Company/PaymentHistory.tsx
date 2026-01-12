import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, CheckCircle, XCircle, Clock, Calendar, DollarSign } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { companyService } from '../../services/companyService';

interface PaymentRecord {
  _id?: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  companyId: string;
  companyName: string;
  orderId?: string;
  amount: number;
  currency: string;
  status: string;
  description?: string;
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
}

const PaymentHistory: React.FC = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetchPayments();
    }
  }, [user?.id]);

  const fetchPayments = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await companyService.getPaymentHistory(user.id);
      setPayments(data);
    } catch (error) {
      console.error('Error fetching payment history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-[#43A047]" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-[#E53935]" />;
      default:
        return <Clock className="h-5 w-5 text-[#FFB300]" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-[#E8F5E9] text-[#43A047]';
      case 'failed':
        return 'bg-[#FFEBEE] text-[#E53935]';
      default:
        return 'bg-[#FFF3E0] text-[#FFB300]';
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#263238]">Payment History</h2>
        <p className="text-[#78909C] mt-1">View all your payment transactions</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1565C0]"></div>
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white border border-[#E0E0E0] rounded-xl p-12 text-center">
          <CreditCard className="h-16 w-16 text-[#CFD8DC] mx-auto mb-4" />
          <p className="text-[#78909C] text-lg">No payment history found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((payment) => (
            <motion.div
              key={payment._id || payment.razorpayOrderId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="bg-[#E3F2FD] p-2 rounded-lg">
                      {getStatusIcon(payment.status)}
                    </div>
                    <div>
                      <p className="font-semibold text-[#263238]">
                        {payment.description || 'Payment for order'}
                      </p>
                      <p className="text-sm text-[#78909C]">
                        Order ID: {payment.razorpayOrderId}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <div>
                      <p className="text-xs text-[#78909C] mb-1">Amount</p>
                      <p className="text-lg font-bold text-[#263238] flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        {payment.amount.toLocaleString('en-IN')} {payment.currency}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#78909C] mb-1">Status</p>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                        {payment.status.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-[#78909C] mb-1">Date</p>
                      <p className="text-sm text-[#263238] flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(payment.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>

                  {payment.razorpayPaymentId && (
                    <div className="mt-4 pt-4 border-t border-[#E0E0E0]">
                      <p className="text-xs text-[#78909C]">Payment ID: {payment.razorpayPaymentId}</p>
                      {payment.paymentMethod && (
                        <p className="text-xs text-[#78909C] mt-1">Method: {payment.paymentMethod}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PaymentHistory;

