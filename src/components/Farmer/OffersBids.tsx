import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Check, X, Clock, Shield, TrendingUp } from 'lucide-react';
import { Bid } from '../../types';
import { farmerService } from '../../services/farmerService';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const OffersBids: React.FC = () => {
  const { user } = useAuth();
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBids = async () => {
      if (user) {
        try {
          const farmerBids = await farmerService.getBids(user.id);
          setBids(farmerBids);
        } catch (error) {
          console.error('Error fetching bids:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchBids();
  }, [user]);

  const handleAccept = async (bidId: string) => {
    try {
      // Update bid status to accepted via API
      const response = await axios.put(
        `${API_URL}/bids/${bidId}`,
        { status: 'accepted' },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('agricchain_token')}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Update local state
      setBids(bids.map(bid =>
        bid.id === bidId ? { ...bid, status: 'accepted' } : bid
      ));
      alert('Bid accepted successfully!');
    } catch (error: any) {
      console.error('Error accepting bid:', error);
      alert(error.response?.data?.message || 'Failed to accept bid');
    }
  };

  const handleReject = async (bidId: string) => {
    try {
      // Update bid status to rejected via API
      await axios.put(
        `${API_URL}/bids/${bidId}`,
        { status: 'rejected' },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('agricchain_token')}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      setBids(bids.map(bid =>
        bid.id === bidId ? { ...bid, status: 'rejected' } : bid
      ));
      alert('Bid rejected');
    } catch (error: any) {
      console.error('Error rejecting bid:', error);
      alert(error.response?.data?.message || 'Failed to reject bid');
    }
  };

  const handleChat = (companyName: string) => {
    // WhatsApp chat link
    const message = `Hi ${companyName}, regarding my crop listing...`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const formatTimeRemaining = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#263238]">Offers & Bids</h2>
        <div className="text-sm text-[#455A64] font-medium">
          {bids.filter(b => b.status === 'active' || b.status === 'pending').length} active offers
        </div>
      </div>

      {bids.length === 0 ? (
        <div className="text-center py-12 bg-white border border-[#CFD8DC] rounded-xl">
          <TrendingUp className="h-12 w-12 text-[#78909C] mx-auto mb-4" />
          <p className="text-[#263238] font-medium">No offers yet</p>
          <p className="text-sm text-[#455A64] mt-1">Offers will appear here when companies bid on your listings</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bids.map((bid) => (
            <motion.div
              key={bid.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                {/* Company Info */}
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-[#E3F2FD] rounded-full flex items-center justify-center">
                    <span className="text-[#1565C0] font-bold">{bid.companyName?.[0] || 'C'}</span>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[#263238] font-semibold">{bid.companyName || 'Unknown Company'}</span>
                      <Shield className="h-4 w-4 text-[#43A047]" /> {/* Verified badge */}
                    </div>
                    <div className="text-sm text-[#455A64]">Verified Company</div>
                  </div>
                </div>

                {/* Time Remaining */}
                {bid.expiryDate && (
                  <div className="flex items-center space-x-2 bg-[#FFF3E0] px-3 py-1 rounded-full">
                    <Clock className="h-4 w-4 text-[#FFB300]" />
                    <span className="text-sm text-[#263238] font-medium">{formatTimeRemaining(bid.timeRemaining || 0)}</span>
                  </div>
                )}
              </div>

              {/* Crop Info */}
              {bid.cropName && (
                <div className="mb-4 pb-4 border-b border-[#CFD8DC]">
                  <div className="text-sm text-[#78909C]">Crop</div>
                  <div className="text-lg font-semibold text-[#263238]">{bid.cropName}</div>
                </div>
              )}

              {/* Bid Details */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-[#F4F8FB] p-3 rounded-lg">
                  <div className="text-sm text-[#78909C] mb-1">Offered Price</div>
                  <div className="text-lg font-bold text-[#1565C0]">₹{bid.offeredPrice || 0}</div>
                </div>
                <div className="bg-[#F4F8FB] p-3 rounded-lg">
                  <div className="text-sm text-[#78909C] mb-1">Quantity</div>
                  <div className="text-lg font-bold text-[#263238]">{bid.quantity || 0} units</div>
                </div>
              </div>

              {bid.message && (
                <div className="mb-4 p-3 bg-[#E3F2FD] rounded-lg">
                  <div className="text-sm text-[#455A64]">{bid.message}</div>
                </div>
              )}

              {/* Status */}
              {(bid.status === 'accepted' || bid.status === 'rejected') && (
                <div className={`mb-4 px-3 py-2 rounded-lg text-center text-sm font-medium ${
                  bid.status === 'accepted' ? 'bg-[#E8F5E9] text-[#43A047]' : 'bg-[#FFEBEE] text-[#E53935]'
                }`}>
                  {bid.status === 'accepted' ? 'Accepted - Moved to Orders' : 'Rejected'}
                </div>
              )}

              {/* Actions */}
              {(bid.status === 'active' || bid.status === 'pending') && (
                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleChat(bid.companyName || '')}
                    className="flex-1 flex items-center justify-center space-x-2 bg-[#26A69A] hover:bg-[#00897B] text-white py-3 rounded-lg transition-colors"
                  >
                    <MessageCircle className="h-5 w-5" />
                    <span>Chat</span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAccept(bid.id)}
                    className="flex-1 flex items-center justify-center space-x-2 bg-[#43A047] hover:bg-[#388E3C] text-white py-3 rounded-lg transition-colors"
                  >
                    <Check className="h-5 w-5" />
                    <span>Accept</span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleReject(bid.id)}
                    className="flex-1 flex items-center justify-center space-x-2 bg-[#E53935] hover:bg-[#C62828] text-white py-3 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5" />
                    <span>Reject</span>
                  </motion.button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OffersBids;

