import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, DollarSign, Package, Search, TrendingUp, FileText, MessageSquare } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { companyService } from '../../services/companyService';
import { Bid, ProcurementOrder, SavedSearch } from '../../types';
import Marketplace from './Marketplace';
import BidsNegotiations from './BidsNegotiations';
import ProcurementOrders from './ProcurementOrders';
import SavedSearchesAlerts from './SavedSearchesAlerts';
import PaymentHistory from './PaymentHistory';

type TabType = 'marketplace' | 'bids' | 'orders' | 'saved' | 'payments';

const CompanyDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('marketplace');
  const [stats, setStats] = useState({
    activeBids: 0,
    pendingOrders: 0,
    totalSpent: 0,
    savedSearches: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      
      try {
        const [bids, orders, searches] = await Promise.all([
          companyService.getMyBids(user.id).catch(() => []),
          companyService.getMyPOs(user.id).catch(() => []),
          companyService.getSavedSearches(user.id).catch(() => [])
        ]);

        const activeBids = bids.filter(b => b.status === 'active' || b.status === 'pending').length;
        const pendingOrders = orders.filter(o => 
          ['draft', 'pending_approval', 'approved', 'sent'].includes(o.status)
        ).length;
        const totalSpent = orders
          .filter(o => ['delivered', 'completed'].includes(o.status))
          .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

        setStats({
          activeBids,
          pendingOrders,
          totalSpent,
          savedSearches: searches.length
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user?.id]);

  const tabs = [
    { id: 'marketplace' as TabType, label: 'Marketplace', icon: ShoppingBag },
    { id: 'bids' as TabType, label: 'Bids & Negotiations', icon: MessageSquare },
    { id: 'orders' as TabType, label: 'Procurement Orders', icon: FileText },
    { id: 'saved' as TabType, label: 'Saved Searches', icon: Search },
    { id: 'payments' as TabType, label: 'Payments', icon: DollarSign },
  ];

  return (
    <div className="min-h-screen bg-[#F4F8FB] p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-[#263238] mb-2">Company Dashboard</h1>
          <p className="text-[#455A64]">Welcome, {user?.name} - Manage your crop procurement</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#78909C] text-sm font-medium">Active Bids</p>
                <p className="text-2xl font-bold text-[#263238] mt-1">
                  {loading ? '--' : stats.activeBids}
                </p>
              </div>
              <div className="bg-[#E3F2FD] p-3 rounded-lg">
                <DollarSign className="h-6 w-6 text-[#1565C0]" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#78909C] text-sm font-medium">Pending Orders</p>
                <p className="text-2xl font-bold text-[#263238] mt-1">
                  {loading ? '--' : stats.pendingOrders}
                </p>
              </div>
              <div className="bg-[#FFF3E0] p-3 rounded-lg">
                <Package className="h-6 w-6 text-[#FFB300]" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#78909C] text-sm font-medium">Total Spent</p>
                <p className="text-2xl font-bold text-[#263238] mt-1">
                  {loading ? '--' : `₹${stats.totalSpent.toLocaleString()}`}
                </p>
              </div>
              <div className="bg-[#E8F5E9] p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-[#43A047]" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#78909C] text-sm font-medium">Saved Searches</p>
                <p className="text-2xl font-bold text-[#263238] mt-1">
                  {loading ? '--' : stats.savedSearches}
                </p>
              </div>
              <div className="bg-[#E0F2F1] p-3 rounded-lg">
                <Search className="h-6 w-6 text-[#26A69A]" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-[#CFD8DC] bg-white rounded-t-lg">
          <div className="flex space-x-1 px-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <motion.button
                  key={tab.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-3 flex items-center space-x-2 font-medium transition-colors relative ${
                    activeTab === tab.id
                      ? 'text-[#1565C0]'
                      : 'text-[#455A64] hover:text-[#263238]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1565C0]"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-0 bg-white rounded-b-lg shadow-sm"
        >
          <div className="p-6">
            {activeTab === 'marketplace' && <Marketplace />}
            {activeTab === 'bids' && <BidsNegotiations />}
            {activeTab === 'orders' && <ProcurementOrders />}
            {activeTab === 'saved' && <SavedSearchesAlerts />}
            {activeTab === 'payments' && <PaymentHistory />}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CompanyDashboard;

