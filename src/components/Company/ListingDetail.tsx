import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, MapPin, Package, DollarSign, Calendar, User, 
  Award, TrendingUp, MessageSquare, ShoppingCart, FileText, Send, X 
} from 'lucide-react';
import { companyService } from '../../services/companyService';
import { Crop, FarmerProfile, PriceHistory, QualityCertificate } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
// Chart imports - install recharts: npm install recharts
// import {
//   LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
// } from 'recharts';

const ListingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [crop, setCrop] = useState<Crop | null>(null);
  const [farmerProfile, setFarmerProfile] = useState<FarmerProfile | null>(null);
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showBidModal, setShowBidModal] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [bidData, setBidData] = useState({
    offeredPrice: '',
    quantity: '',
    message: '',
    expiryDate: ''
  });
  const [sampleMessage, setSampleMessage] = useState('');

  useEffect(() => {
    if (id) {
      fetchListingDetails();
    }
  }, [id]);

  const fetchListingDetails = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [cropData, history] = await Promise.all([
        companyService.getCropById(id),
        companyService.getPriceHistory(id)
      ]);
      
      setCrop(cropData);
      setPriceHistory(history);

      if (cropData.farmerId) {
        try {
          const profile = await companyService.getFarmerProfile(cropData.farmerId);
          setFarmerProfile(profile);
        } catch (error) {
          console.error('Error fetching farmer profile:', error);
        }
      }
    } catch (error) {
      console.error('Error fetching listing details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !user?.id) return;

    try {
      await companyService.createBid({
        cropId: id,
        offeredPrice: parseFloat(bidData.offeredPrice),
        quantity: parseFloat(bidData.quantity),
        message: bidData.message || undefined,
        expiryDate: bidData.expiryDate || undefined
      });
      setShowBidModal(false);
      setBidData({ offeredPrice: '', quantity: '', message: '', expiryDate: '' });
      alert('Bid placed successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to place bid');
    }
  };

  const handleBuyNow = async () => {
    if (!id || !user?.id) return;
    const deliveryAddress = prompt('Enter delivery address:');
    if (!deliveryAddress) return;

    const quantity = prompt('Enter quantity:');
    if (!quantity) return;

    try {
      await companyService.buyNow(id, parseFloat(quantity), deliveryAddress);
      alert('Purchase order created successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create purchase order');
    }
  };

  const handleRequestSample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      await companyService.requestSample(id, sampleMessage || undefined);
      setShowSampleModal(false);
      setSampleMessage('');
      alert('Sample request sent successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to request sample');
    }
  };

  const handleOpenNegotiation = () => {
    // Open WhatsApp chat with farmer
    handleOpenWhatsApp(farmerProfile?.phone);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F8FB] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1565C0]"></div>
      </div>
    );
  }

  if (!crop) {
    return (
      <div className="min-h-screen bg-[#F4F8FB] flex items-center justify-center">
        <p className="text-[#E53935] font-medium">Listing not found</p>
      </div>
    );
  }

  const images = crop.images && crop.images.length > 0 ? crop.images : [''];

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

  const handleOpenWhatsApp = (phoneNumber?: string) => {
    if (!phoneNumber) {
      alert('Farmer phone number not available. Please contact through the platform.');
      return;
    }

    // Format message for WhatsApp
    const message = `Hi, I'm interested in your ${crop?.name} listing. Can we discuss the price and details?`;
    const encodedMessage = encodeURIComponent(message);
    
    // Format phone number for WhatsApp (remove +, spaces, etc.)
    const formattedPhone = formatPhoneNumber(phoneNumber);
    
    if (!formattedPhone) {
      alert('Invalid phone number format. Please contact through the platform.');
      return;
    }
    
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#F4F8FB] p-6">
      <div className="max-w-7xl mx-auto">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/dashboard')}
          className="mb-6 flex items-center space-x-2 text-[#455A64] hover:text-[#263238] transition-colors font-medium"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Marketplace</span>
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Images and Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#E0E0E0] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="h-96 bg-gradient-to-br from-[#E3F2FD] to-[#E0F2F1] flex items-center justify-center">
                {images[selectedImage] ? (
                  <img src={images[selectedImage]} alt={crop.name} className="h-full w-full object-cover" />
                ) : (
                  <Package className="h-24 w-24 text-[#78909C]" />
                )}
              </div>
              {images.length > 1 && (
                <div className="p-4 grid grid-cols-4 gap-2 bg-[#F4F8FB]">
                  {images.map((img, idx) => (
                    <motion.button
                      key={idx}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedImage(idx)}
                      className={`h-20 rounded-lg overflow-hidden border-2 ${
                        selectedImage === idx ? 'border-[#1565C0]' : 'border-[#CFD8DC]'
                      }`}
                    >
                      {img ? (
                        <img src={img} alt={`${crop.name} ${idx + 1}`} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full bg-white flex items-center justify-center">
                          <Package className="h-8 w-8 text-[#78909C]" />
                        </div>
                      )}
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Crop Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <h1 className="text-3xl font-bold text-[#263238] mb-4">{crop.name}</h1>
              <p className="text-[#455A64] mb-6">{crop.description}</p>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-3 p-3 bg-[#F4F8FB] rounded-lg">
                  <DollarSign className="h-5 w-5 text-[#1565C0]" />
                  <div>
                    <p className="text-sm text-[#78909C]">Price</p>
                    <p className="text-lg font-semibold text-[#263238]">
                      ₹{crop.pricePerUnit}/{crop.unit}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-[#F4F8FB] rounded-lg">
                  <Package className="h-5 w-5 text-[#26A69A]" />
                  <div>
                    <p className="text-sm text-[#78909C]">Available</p>
                    <p className="text-lg font-semibold text-[#263238]">
                      {crop.quantity} {crop.unit}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-[#F4F8FB] rounded-lg">
                  <Calendar className="h-5 w-5 text-[#FFB300]" />
                  <div>
                    <p className="text-sm text-[#78909C]">Harvest Date</p>
                    <p className="text-lg font-semibold text-[#263238]">
                      {new Date(crop.harvestDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-[#F4F8FB] rounded-lg">
                  <MapPin className="h-5 w-5 text-[#43A047]" />
                  <div>
                    <p className="text-sm text-[#78909C]">Location</p>
                    <p className="text-lg font-semibold text-[#263238]">
                      {crop.location?.coordinates 
                        ? `${crop.location.coordinates[1].toFixed(2)}, ${crop.location.coordinates[0].toFixed(2)}`
                        : 'Not available'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quality Certificates */}
              {crop.qualityCertificates && crop.qualityCertificates.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-[#263238] mb-3 flex items-center">
                    <Award className="h-5 w-5 mr-2 text-[#FFB300]" />
                    Quality Certificates
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {crop.qualityCertificates.map((cert: QualityCertificate) => (
                      <div
                        key={cert.id}
                        className="bg-[#F4F8FB] border border-[#CFD8DC] rounded-lg p-4"
                      >
                        <p className="font-semibold text-[#263238]">{cert.type}</p>
                        <p className="text-sm text-[#78909C]">Cert #: {cert.certificateNumber}</p>
                        <p className="text-sm text-[#78909C]">Issued by: {cert.issuedBy}</p>
                        <p className="text-sm text-[#78909C]">
                          {new Date(cert.issueDate).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Price History Chart */}
              {priceHistory.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-[#263238] mb-3 flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2 text-[#26A69A]" />
                    Price History
                  </h3>
                  <div className="bg-[#F4F8FB] border border-[#CFD8DC] rounded-lg p-4">
                    {/* Price History Chart - Install recharts for full functionality */}
                    <div className="text-center text-[#455A64]">
                      <p className="mb-2 font-medium">Price History</p>
                      <div className="space-y-1">
                        {priceHistory.map((entry, idx) => (
                          <div key={idx} className="flex justify-between text-sm bg-white p-2 rounded">
                            <span className="text-[#78909C]">{new Date(entry.date).toLocaleDateString()}</span>
                            <span className="text-[#263238] font-semibold">₹{entry.price}</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs mt-4 text-[#78909C]">
                        Install recharts package for interactive chart view
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Column - Actions & Farmer Profile */}
          <div className="space-y-6">
            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-[#E0E0E0] rounded-xl p-6 space-y-3 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="text-xl font-semibold text-[#263238] mb-4">Actions</h3>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowBidModal(true)}
                className="w-full bg-[#1565C0] hover:bg-[#0D47A1] text-white py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors font-medium"
              >
                <DollarSign className="h-5 w-5" />
                <span>Place Bid</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleBuyNow}
                className="w-full bg-[#26A69A] hover:bg-[#00897B] text-white py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors font-medium"
              >
                <ShoppingCart className="h-5 w-5" />
                <span>Buy Now</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowSampleModal(true)}
                className="w-full bg-white border-2 border-[#CFD8DC] hover:border-[#1565C0] text-[#263238] py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors font-medium"
              >
                <Send className="h-5 w-5" />
                <span>Request Sample</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleOpenNegotiation}
                className="w-full bg-[#43A047] hover:bg-[#388E3C] text-white py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors font-medium"
              >
                <MessageSquare className="h-5 w-5" />
                <span>WhatsApp Chat</span>
              </motion.button>
            </motion.div>

            {/* Farmer Profile */}
            {farmerProfile && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <h3 className="text-xl font-semibold text-[#263238] mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2 text-[#26A69A]" />
                  Farmer Profile
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-lg font-semibold text-[#263238]">{farmerProfile.name}</p>
                    <p className="text-sm text-[#78909C]">{farmerProfile.location}</p>
                  </div>
                  <div className="flex items-center space-x-2 p-2 bg-[#F4F8FB] rounded-lg">
                    <span className="text-[#78909C]">Rating:</span>
                    <span className="text-[#263238] font-semibold">
                      {farmerProfile.rating} ⭐ ({farmerProfile.reviews} reviews)
                    </span>
                  </div>
                  <div className="p-2 bg-[#F4F8FB] rounded-lg">
                    <p className="text-sm text-[#78909C]">Farm Area:</p>
                    <p className="text-[#263238] font-semibold">{farmerProfile.farmArea} acres</p>
                  </div>
                  {farmerProfile.certifications.length > 0 && (
                    <div>
                      <p className="text-sm text-[#78909C] mb-1 font-medium">Certifications:</p>
                      <div className="flex flex-wrap gap-2">
                        {farmerProfile.certifications.map((cert, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-[#E3F2FD] text-[#1565C0] rounded text-xs font-medium"
                          >
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Bid Modal */}
      {showBidModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-[#E0E0E0] w-full max-w-md"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-[#263238]">Place Bid</h3>
              <button
                onClick={() => setShowBidModal(false)}
                className="text-[#78909C] hover:text-[#263238]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handlePlaceBid} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Offered Price (₹/unit)
                </label>
                <input
                  type="number"
                  value={bidData.offeredPrice}
                  onChange={(e) => setBidData({ ...bidData, offeredPrice: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  required
                  min={0}
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Quantity ({crop.unit})
                </label>
                <input
                  type="number"
                  value={bidData.quantity}
                  onChange={(e) => setBidData({ ...bidData, quantity: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  required
                  min={1}
                  max={crop.quantity}
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Message (Optional)
                </label>
                <textarea
                  value={bidData.message}
                  onChange={(e) => setBidData({ ...bidData, message: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Bid Expiry Date (Optional)
                </label>
                <input
                  type="date"
                  value={bidData.expiryDate}
                  onChange={(e) => setBidData({ ...bidData, expiryDate: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowBidModal(false)}
                  className="px-4 py-2 bg-[#F4F8FB] hover:bg-[#CFD8DC] text-[#263238] rounded-md transition-colors font-medium"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-[#1565C0] hover:bg-[#0D47A1] text-white rounded-md transition-colors font-medium"
                >
                  Place Bid
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Sample Request Modal */}
      {showSampleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-[#E0E0E0] w-full max-w-md"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-[#263238]">Request Sample</h3>
              <button
                onClick={() => setShowSampleModal(false)}
                className="text-[#78909C] hover:text-[#263238]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRequestSample} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Message (Optional)
                </label>
                <textarea
                  value={sampleMessage}
                  onChange={(e) => setSampleMessage(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] placeholder-[#78909C] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  rows={4}
                  placeholder="Add any specific requirements for the sample..."
                />
              </div>
              <div className="flex justify-end space-x-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowSampleModal(false)}
                  className="px-4 py-2 bg-[#F4F8FB] hover:bg-[#CFD8DC] text-[#263238] rounded-md transition-colors font-medium"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-[#26A69A] hover:bg-[#00897B] text-white rounded-md transition-colors font-medium"
                >
                  Send Request
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ListingDetail;

