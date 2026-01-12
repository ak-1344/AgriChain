import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wallet, CreditCard, Banknote, Download, AlertCircle, CheckCircle, Clock, Info } from 'lucide-react';
import { Wallet as WalletType, Transaction } from '../../types';
import { farmerService } from '../../services/farmerService';
import { useAuth } from '../../contexts/AuthContext';

const WalletPayments: React.FC = () => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<WalletType | null>(null);
  const [loading, setLoading] = useState(true);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const fetchWallet = async () => {
      if (user) {
        try {
          const walletData = await farmerService.getWalletBalance(user.id);
          setWallet(walletData);
        } catch (error) {
          console.error('Error fetching wallet:', error);
          // Set default wallet on error
          setWallet({ balance: 0, currency: 'INR', transactions: [] });
        } finally {
          setLoading(false);
        }
      }
    };
    fetchWallet();
  }, [user]);

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      setAlert({ type: 'error', message: 'Please enter a valid amount' });
      return;
    }

    if (wallet && parseFloat(withdrawAmount) > wallet.balance) {
      setAlert({ type: 'error', message: 'Insufficient balance' });
      return;
    }

    try {
      // Mock withdraw - in real app, call API
      await farmerService.withdrawFunds(user!.id, parseFloat(withdrawAmount));
      setAlert({ type: 'success', message: 'Withdrawal request submitted successfully' });
      setWithdrawAmount('');
      // Refresh wallet data
      if (user) {
        const updatedWallet = await farmerService.getWalletBalance(user.id);
        setWallet(updatedWallet);
      }
    } catch (error) {
      setAlert({ type: 'error', message: 'Withdrawal failed. Please try again.' });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-[#43A047]" />;
      case 'pending': return <Clock className="h-4 w-4 text-[#FFB300]" />;
      case 'failed': return <AlertCircle className="h-4 w-4 text-[#E53935]" />;
      default: return <Clock className="h-4 w-4 text-[#78909C]" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-[#43A047]';
      case 'pending': return 'text-[#FFB300]';
      case 'failed': return 'text-[#E53935]';
      default: return 'text-[#78909C]';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-[#E8F5E9]';
      case 'pending': return 'bg-[#FFF3E0]';
      case 'failed': return 'bg-[#FFEBEE]';
      default: return 'bg-[#F4F8FB]';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1565C0]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {alert && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`p-4 rounded-lg border ${
            alert.type === 'success' 
              ? 'bg-[#E8F5E9] border-[#43A047]/30' 
              : 'bg-[#FFEBEE] border-[#E53935]/30'
          }`}
        >
          <div className="flex items-center space-x-2">
            {alert.type === 'success' ? (
              <CheckCircle className="h-5 w-5 text-[#43A047]" />
            ) : (
              <AlertCircle className="h-5 w-5 text-[#E53935]" />
            )}
            <span className={`font-medium ${alert.type === 'success' ? 'text-[#43A047]' : 'text-[#E53935]'}`}>
              {alert.message}
            </span>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wallet Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="bg-[#E0F2F1] p-3 rounded-lg">
                <Wallet className="h-8 w-8 text-[#26A69A]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#263238]">Wallet Balance</h3>
                <p className="text-sm text-[#78909C]">Available funds</p>
              </div>
            </div>
          </div>
          <div className="text-4xl font-bold text-[#1565C0] mb-6">
            ₹{wallet?.balance.toLocaleString() || '0'}
          </div>
          <div className="space-y-3">
            <input
              type="number"
              placeholder="Enter amount to withdraw"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="w-full px-4 py-3 bg-[#F4F8FB] border border-[#CFD8DC] rounded-lg text-[#263238] placeholder-[#78909C] focus:border-[#1565C0] focus:outline-none focus:ring-2 focus:ring-[#1565C0]/20 transition-all"
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleWithdraw}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-[#26A69A] hover:bg-[#00897B] text-white rounded-lg transition-colors font-medium"
            >
              <Banknote className="h-4 w-4" />
              <span>Withdraw Funds</span>
            </motion.button>
          </div>
        </motion.div>

        {/* KYC Verification Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#263238]">KYC Verification</h3>
            <Info className="h-5 w-5 text-[#78909C]" title="Know Your Customer verification required for withdrawals" />
          </div>
          <div className="space-y-3 mb-4">
            <div className="flex items-center justify-between p-3 bg-[#F4F8FB] rounded-lg">
              <span className="text-sm text-[#263238] font-medium">Aadhaar Verification</span>
              <CheckCircle className="h-5 w-5 text-[#43A047]" />
            </div>
            <div className="flex items-center justify-between p-3 bg-[#F4F8FB] rounded-lg">
              <span className="text-sm text-[#263238] font-medium">Bank Account Linking</span>
              <CheckCircle className="h-5 w-5 text-[#43A047]" />
            </div>
            <div className="flex items-center justify-between p-3 bg-[#F4F8FB] rounded-lg">
              <span className="text-sm text-[#263238] font-medium">Document Verification</span>
              <Clock className="h-5 w-5 text-[#FFB300]" />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm text-[#455A64] mb-2">
              <span className="font-medium">Progress</span>
              <span className="font-semibold text-[#263238]">67%</span>
            </div>
            <div className="w-full bg-[#CFD8DC] rounded-full h-2">
              <div className="bg-[#26A69A] h-2 rounded-full transition-all" style={{ width: '67%' }}></div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Linked Bank / Aadhaar Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
      >
        <h3 className="text-lg font-semibold text-[#263238] mb-4">Linked Accounts</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-[#F4F8FB] rounded-lg border border-[#CFD8DC]">
            <div className="flex items-center space-x-2 mb-2">
              <CreditCard className="h-5 w-5 text-[#1565C0]" />
              <div className="text-sm text-[#78909C] font-medium">Bank Account</div>
            </div>
            <div className="text-[#263238] font-semibold mb-1">**** **** **** 1234</div>
            <div className="text-sm text-[#455A64]">State Bank of India</div>
          </div>
          <div className="p-4 bg-[#F4F8FB] rounded-lg border border-[#CFD8DC]">
            <div className="flex items-center space-x-2 mb-2">
              <Banknote className="h-5 w-5 text-[#26A69A]" />
              <div className="text-sm text-[#78909C] font-medium">Aadhaar Number</div>
            </div>
            <div className="text-[#263238] font-semibold mb-1">**** **** **** 5678</div>
            <div className="text-sm text-[#43A047] font-medium flex items-center space-x-1">
              <CheckCircle className="h-4 w-4" />
              <span>Verified</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Transaction History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-[#263238]">Transaction History</h3>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center space-x-2 px-4 py-2 bg-[#F4F8FB] hover:bg-[#CFD8DC] text-[#455A64] rounded-lg transition-colors font-medium"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </motion.button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#CFD8DC] bg-[#F4F8FB]">
                <th className="text-left py-3 px-4 text-[#263238] font-semibold">Date</th>
                <th className="text-left py-3 px-4 text-[#263238] font-semibold">Description</th>
                <th className="text-left py-3 px-4 text-[#263238] font-semibold">Amount</th>
                <th className="text-left py-3 px-4 text-[#263238] font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {wallet?.transactions && wallet.transactions.length > 0 ? (
                wallet.transactions.map((transaction) => (
                  <tr key={transaction.id} className="border-b border-[#CFD8DC] hover:bg-[#F4F8FB] transition-colors">
                    <td className="py-3 px-4 text-[#455A64]">{new Date(transaction.date).toLocaleDateString()}</td>
                    <td className="py-3 px-4 text-[#263238] font-medium">{transaction.description}</td>
                    <td className={`py-3 px-4 font-semibold ${
                      transaction.type === 'credit' ? 'text-[#43A047]' : 'text-[#E53935]'
                    }`}>
                      {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(transaction.status)}
                        <span className={`capitalize font-medium ${getStatusColor(transaction.status)}`}>
                          {transaction.status}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[#78909C]">
                    No transactions yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default WalletPayments;
