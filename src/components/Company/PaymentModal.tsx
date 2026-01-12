import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, CreditCard, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { companyService } from '../../services/companyService';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  orderId?: string;
  description?: string;
  onSuccess?: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  amount,
  orderId,
  description,
  onSuccess
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load Razorpay script if not already loaded
    if (!window.Razorpay && !document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handlePayment = async () => {
    // Wait for Razorpay script to load if not already loaded
    let attempts = 0;
    while (!window.Razorpay && attempts < 10) {
      await new Promise(resolve => setTimeout(resolve, 500));
      attempts++;
    }

    if (!window.Razorpay) {
      setError('Razorpay SDK not loaded. Please refresh the page.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create order on backend
      const orderData = await companyService.createPaymentOrder(
        amount,
        orderId,
        description || 'Payment for procurement order'
      );

      if (!orderData.success || !orderData.orderId) {
        throw new Error('Failed to create payment order');
      }

      // Razorpay options
      const options = {
        key: orderData.key, // Razorpay Key ID
        amount: orderData.amount, // Amount in paise
        currency: orderData.currency,
        name: 'AgriChain',
        description: description || 'Payment for procurement order',
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            // Verify payment on backend
            const verification = await companyService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: orderId
            });

            if (verification.success) {
              onSuccess?.();
              onClose();
              alert('Payment successful!');
            } else {
              setError('Payment verification failed. Please contact support.');
            }
          } catch (verifyError: any) {
            console.error('Payment verification error:', verifyError);
            setError(
              verifyError.response?.data?.error ||
              'Payment verification failed. Please contact support.'
            );
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: orderData.companyName || 'User',
          email: '',
          contact: ''
        },
        theme: {
          color: '#1565C0'
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      
      razorpay.on('payment.failed', function (response: any) {
        setError(`Payment failed: ${response.error.description || 'Unknown error'}`);
        setLoading(false);
      });

      razorpay.open();
    } catch (error: any) {
      console.error('Payment error:', error);
      setError(
        error.response?.data?.error ||
        'Failed to initiate payment. Please try again.'
      );
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1565C0] to-[#26A69A] text-white p-6 rounded-t-xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CreditCard className="h-6 w-6" />
            <h2 className="text-2xl font-bold">Payment</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
            disabled={loading}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 bg-[#FFEBEE] border border-[#E53935]/30 rounded-lg p-4 flex items-center space-x-2"
            >
              <AlertCircle className="h-5 w-5 text-[#E53935]" />
              <span className="text-[#E53935] text-sm">{error}</span>
            </motion.div>
          )}

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-[#78909C]">Amount</label>
              <div className="mt-1 text-3xl font-bold text-[#263238]">
                ₹{amount.toLocaleString('en-IN')}
              </div>
            </div>

            {description && (
              <div>
                <label className="text-sm font-medium text-[#78909C]">Description</label>
                <p className="mt-1 text-[#263238]">{description}</p>
              </div>
            )}

            {orderId && (
              <div>
                <label className="text-sm font-medium text-[#78909C]">Order ID</label>
                <p className="mt-1 text-[#263238] font-mono text-sm">{orderId}</p>
              </div>
            )}

            <div className="bg-[#F4F8FB] border border-[#E0E0E0] rounded-lg p-4">
              <p className="text-xs text-[#455A64] mb-2">
                <strong>Payment Methods:</strong>
              </p>
              <ul className="text-xs text-[#78909C] space-y-1 list-disc list-inside">
                <li>Credit/Debit Cards</li>
                <li>Net Banking</li>
                <li>UPI</li>
                <li>Wallets</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex space-x-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              disabled={loading}
              className="flex-1 bg-[#F4F8FB] hover:bg-[#CFD8DC] text-[#263238] py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handlePayment}
              disabled={loading}
              className="flex-1 bg-[#1565C0] hover:bg-[#0D47A1] text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CreditCard className="h-5 w-5" />
                  <span>Pay Now</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentModal;

