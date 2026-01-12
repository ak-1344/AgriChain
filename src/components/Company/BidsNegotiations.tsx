import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Package, Clock, MessageSquare, TrendingUp, X, Send } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { companyService } from '../../services/companyService';
import { Bid, NegotiationChat } from '../../types';

const formatPhoneNumber = (phone?: string): string => {
  if (!phone) return '';
  
  // Remove all non-numeric characters
  let cleaned = phone.replace(/\D/g, '');
  
  // Handle Indian phone numbers (+91 or without country code)
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return cleaned; // Already has country code
  } else if (cleaned.length === 10) {
    return '91' + cleaned; // Add India country code
  } else if (cleaned.startsWith('91') && cleaned.length === 11) {
    return cleaned; // Format is correct
  }
  
  // Return as is if it doesn't match expected format
  return cleaned;
};

const handleOpenWhatsApp = (phoneNumber?: string, cropName?: string, companyName?: string) => {
  if (!phoneNumber) {
    alert('Farmer phone number not available. Please contact through the platform.');
    return;
  }

  const message = `Hi, I'm ${companyName || 'a buyer'}. I'm interested in ${cropName || 'your crop'} and would like to discuss pricing and details.`;
  const encodedMessage = encodeURIComponent(message);
  
  // Format phone number for WhatsApp
  const formattedPhone = formatPhoneNumber(phoneNumber);
  
  if (!formattedPhone) {
    alert('Invalid phone number format. Please contact through the platform.');
    return;
  }
  
  const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
};

const BidsNegotiations: React.FC = () => {
  const { user } = useAuth();
  const [bids, setBids] = useState<Bid[]>([]);
  const [bidHistory, setBidHistory] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [selectedBid, setSelectedBid] = useState<Bid | null>(null);
  const [chat, setChat] = useState<NegotiationChat | null>(null);
  const [chatMessage, setChatMessage] = useState('');

  useEffect(() => {
    if (user?.id) {
      fetchBids();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const fetchBids = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [active, history] = await Promise.all([
        companyService.getMyBids(user.id).catch(() => []),
        companyService.getBidHistory(user.id).catch(() => [])
      ]);
      setBids(active.filter(b => b.status === 'active' || b.status === 'pending'));
      setBidHistory(history);
    } catch (error) {
      console.error('Error fetching bids:', error);
      setBids([]);
      setBidHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawBid = async (bidId: string) => {
    if (!window.confirm('Are you sure you want to withdraw this bid?')) return;
    try {
      await companyService.withdrawBid(bidId);
      fetchBids();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to withdraw bid');
    }
  };

  const handleOpenChat = async (bid: Bid) => {
    setSelectedBid(bid);
    try {
      const chatData = await companyService.getNegotiationChat(bid._id || bid.id || '');
      setChat(chatData);
    } catch (error) {
      console.error('Error fetching chat:', error);
      setChat(null);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBid || !chatMessage.trim()) return;

    try {
      const bidId = selectedBid._id || selectedBid.id || '';
      await companyService.sendChatMessage(bidId, chatMessage);
      setChatMessage('');
      handleOpenChat(selectedBid);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to send message');
    }
  };

  const displayBids = activeTab === 'active' ? bids : bidHistory;

  return (
    <div>
      <div className="flex space-x-4 mb-6">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveTab('active')}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'active'
              ? 'bg-[#1565C0] text-white'
              : 'bg-white border border-[#CFD8DC] text-[#455A64] hover:bg-[#F4F8FB]'
          }`}
        >
          Active Bids
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveTab('history')}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'history'
              ? 'bg-[#1565C0] text-white'
              : 'bg-white border border-[#CFD8DC] text-[#455A64] hover:bg-[#F4F8FB]'
          }`}
        >
          Bid History
        </motion.button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1565C0]"></div>
        </div>
      ) : displayBids.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[#455A64] text-lg">
            {activeTab === 'active' ? 'No active bids' : 'No bid history'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {displayBids.map((bid) => (
              <motion.div
                key={bid._id || bid.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-[#263238]">
                      {bid.cropName || 'Crop'}
                    </h3>
                    {bid.farmerName && (
                      <p className="text-sm text-[#78909C]">Farmer: {bid.farmerName}</p>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      bid.status === 'accepted'
                        ? 'bg-[#E8F5E9] text-[#43A047]'
                        : bid.status === 'rejected'
                        ? 'bg-[#FFEBEE] text-[#E53935]'
                        : bid.status === 'pending' || bid.status === 'active'
                        ? 'bg-[#FFF3E0] text-[#FFB300]'
                        : 'bg-[#E0F2F1] text-[#26A69A]'
                    }`}
                  >
                    {bid.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5 text-[#1565C0]" />
                    <div>
                      <p className="text-sm text-[#78909C]">Offered Price</p>
                      <p className="text-lg font-semibold text-[#263238]">
                        ₹{bid.offeredPrice}/unit
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Package className="h-5 w-5 text-[#1565C0]" />
                    <div>
                      <p className="text-sm text-[#78909C]">Quantity</p>
                      <p className="text-lg font-semibold text-[#263238]">{bid.quantity}</p>
                    </div>
                  </div>
                </div>

                {bid.totalPrice && (
                  <div className="mb-4">
                    <p className="text-sm text-[#78909C]">Total Value</p>
                    <p className="text-xl font-bold text-[#263238]">₹{bid.totalPrice.toLocaleString()}</p>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="text-sm text-[#78909C]">
                    <p>Created: {new Date(bid.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex space-x-2">
                    {(bid.status === 'active' || bid.status === 'pending') && (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleWithdrawBid(bid._id || bid.id || '')}
                        className="px-4 py-2 bg-[#FFEBEE] hover:bg-[#FFCDD2] text-[#E53935] rounded-lg text-sm transition-colors"
                      >
                        Withdraw
                      </motion.button>
                    )}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={async () => {
                        // Fetch farmer profile to get phone number
                        try {
                          if (bid.farmerId) {
                            const farmerProfile = await companyService.getFarmerProfile(bid.farmerId);
                            if (farmerProfile.phone) {
                              handleOpenWhatsApp(farmerProfile.phone, bid.cropName, user?.name);
                            } else {
                              alert('Farmer phone number not available. Opening in-app chat.');
                              handleOpenChat(bid);
                            }
                          } else {
                            handleOpenChat(bid);
                          }
                        } catch (err) {
                          console.error('Error fetching farmer profile:', err);
                          handleOpenChat(bid);
                        }
                      }}
                      className="px-4 py-2 bg-[#43A047] hover:bg-[#388E3C] text-white rounded-lg text-sm flex items-center space-x-1 transition-colors"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>WhatsApp</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Chat Panel */}
          {selectedBid && (
            <div className="bg-white border border-[#E0E0E0] rounded-xl p-6 h-fit sticky top-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-[#263238]">Negotiation Chat</h3>
                <button
                  onClick={() => {
                    setSelectedBid(null);
                    setChat(null);
                  }}
                  className="text-[#78909C] hover:text-[#263238]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {chat && (
                <>
                  <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
                    {chat.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3 rounded-lg ${
                          msg.sender === 'user'
                            ? 'bg-[#E3F2FD] ml-auto max-w-[80%]'
                            : 'bg-[#F4F8FB] mr-auto max-w-[80%] border border-[#CFD8DC]'
                        }`}
                      >
                        <p className="text-[#263238] text-sm">{msg.message}</p>
                        <p className="text-[#78909C] text-xs mt-1">
                          {new Date(msg.timestamp).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <input
                      type="text"
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-3 py-2 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                    />
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-2 bg-[#1565C0] hover:bg-[#0D47A1] text-white rounded-lg transition-colors"
                    >
                      <Send className="h-5 w-5" />
                    </motion.button>
                  </form>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BidsNegotiations;

