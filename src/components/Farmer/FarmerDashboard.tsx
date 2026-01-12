import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, AlertTriangle, FileText, Heart, Building2, Wheat, ShoppingCart, Store, Plus, Eye, Flag, Cloud, MapPin, TrendingUp, MessageSquare, DollarSign, Package, Bell, User } from 'lucide-react';
import { Company as CompanyType, Crop, Sale, Weather, Wallet, Message } from '../../types';
import CropListing from './CropListing';
import CreateListingWizard from './CreateListingWizard';
import MyListings from './MyListings';
import OffersBids from './OffersBids';
import OrdersHistory from './OrdersHistory';
import WalletPayments from './WalletPayments';
import FarmerProfile from './FarmerProfile';
import PricePrediction from './PricePrediction';
import { farmerService } from '../../services/farmerService';
import { useAuth } from '../../contexts/AuthContext';

// Inline SellCrops component to avoid missing module import.
type SellCropsProps = {
  crops: Crop[];
  companies: CompanyType[];
  loading: boolean;
  onSendSaleRequest: (companyId: string, cropId: string, quantity: number) => Promise<any> | any;
};

const SellCrops: React.FC<SellCropsProps> = ({ crops, companies, loading, onSendSaleRequest }) => {
  const [selectedCropId, setSelectedCropId] = useState<string>('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCropId || !selectedCompanyId || !quantity) {
      alert('Please select a crop, company and enter a quantity.');
      return;
    }
    try {
      await onSendSaleRequest(selectedCompanyId, selectedCropId, quantity);
    } catch (err) {
      console.error('Failed to send sale request', err);
      alert('Failed to send sale request. See console for details.');
    }
  };

  return (
    <div>
      {loading ? (
        <p className="text-[#455A64]">Loading...</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-[#263238] font-medium">Select Crop</label>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="w-full mt-1 p-2 bg-white border border-[#CFD8DC] rounded text-[#263238] focus:outline-none focus:border-[#1565C0]"
            >
              <option value="">-- Choose a crop --</option>
              {crops.map((c: any) => (
                <option key={c._id || c.id || c.name} value={c._id || c.id || c.name}>
                  {c.name || 'Crop'} ({c.quantity ?? 'N/A'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-[#263238] font-medium">Select Company</label>
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="w-full mt-1 p-2 bg-white border border-[#CFD8DC] rounded text-[#263238] focus:outline-none focus:border-[#1565C0]"
            >
              <option value="">-- Choose a company --</option>
              {companies.map((comp) => (
                <option key={comp._id || comp.userId || comp.name} value={comp._id || comp.userId || comp.name}>
                  {comp.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-[#263238] font-medium">Quantity</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full mt-1 p-2 bg-white border border-[#CFD8DC] rounded text-[#263238] focus:outline-none focus:border-[#1565C0]"
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#1565C0] hover:bg-[#0D47A1] rounded text-white disabled:opacity-50 transition-colors"
            >
              Send Sale Request
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

// Inline Marketplace component to avoid missing module import.
type MarketplaceProps = {
  sales: Sale[];
  loading: boolean;
};

const Marketplace: React.FC<MarketplaceProps> = ({ sales, loading }) => {
  if (loading) return <p className="text-[#455A64]">Loading marketplace...</p>;
  if (!sales || sales.length === 0) return <p className="text-[#455A64]">No active sales.</p>;

  return (
    <div>
      <ul className="space-y-2">
        {sales.map((s) => (
          <li
            key={(s as any)._id || (s as any).id || `${(s as any).cropId}_${(s as any).companyId}`}
            className="border border-[#CFD8DC] rounded p-2 bg-white shadow-sm"
          >
            <strong className="text-[#263238]">
              Crop: {(s as any).cropName || (s as any).cropId || 'Unknown'}
            </strong>
            <div className="text-sm text-[#455A64]">Quantity: {(s as any).quantity ?? 'N/A'}</div>
            <div className="text-sm text-[#455A64]">Company: {(s as any).companyName || (s as any).companyId || 'Unknown'}</div>
            <div className="text-sm text-[#455A64]">Status: {(s as any).status || 'Unknown'}</div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const FarmerDashboard: React.FC = () => {
  const { user } = useAuth();

  // Language state
  const [language, setLanguage] = useState<'en' | 'hi'>('en');

  // Fallback mock data
  const fallbackCompanies: CompanyType[] = [
    {
      _id: '1',
      name: 'AgriCorp Ltd',
      address: '123 Farm Road',
      phone: '+1 (555) 123-4567',
      email: 'contact@agricorp.com',
      location: { type: 'Point', coordinates: [-74.0060, 40.7128] },
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
      userId: 'company1'
    },
      {
      _id: '2',
      name: 'FarmFresh Inc',
      address: '456 Harvest Blvd',
      phone: '+1 (555) 987-6543',
      email: 'info@farmfresh.com',
      location: { type: 'Point', coordinates: [-73.9857, 40.7489] },
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
      userId: 'company2'
    }
  ];

  const [nearbyCompanies, setNearbyCompanies] = useState<CompanyType[]>([]); // Initialize as empty array to prevent flickering
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [farmerCrops, setFarmerCrops] = useState<Crop[]>([]); // New state for farmer crops
  const [farmerSales, setFarmerSales] = useState<Sale[]>([]); // New state for farmer sales
  const [weather, setWeather] = useState<Weather | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showCreateWizard, setShowCreateWizard] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'listings' | 'offers' | 'orders' | 'profile'>('dashboard');

  // Handler to send sale request to company
  const handleSendSaleRequest = useCallback(async (companyId: string, cropId: string, quantity: number) => {
    if (!user || !user.name) {
      alert('You must be logged in to send a sale request.');
      return;
    }
    if (!cropId || !quantity) {
      alert('Please select a crop and quantity.');
      return;
    }

    const farmerName = user.name;
    const message = `Dear Company, farmer ${farmerName} is offering ${quantity} units of crop ${cropId}. Please respond.`;

    console.log('Preparing to send sale request:', {
      companyId,
      cropId,
      quantity,
      farmerName,
      message
    });

    try {
      await farmerService.sendSaleRequest(companyId, cropId, quantity, farmerName, message);
      alert(`Sale request sent to company. Check backend console for simulation details.`);
    } catch (err: any) {
      console.error('Error sending sale request:', err);
      alert(`Failed to send sale request. Error: ${err.message || 'Unknown error'}. Please check console for details.`);
    }
  }, [user]); // Dependencies for useCallback

  // Define fetchDashboardData outside useEffect to be callable from JSX
  const fetchDashboardData = useCallback(async (cityToFilter?: string) => {
    setLoading(true);
    setError(null);
    try {
      if (user) {
        // Fetch nearby companies - wrap in try-catch to prevent full failure
        try {
          const companies = await farmerService.searchCompanies(undefined, cityToFilter);
          if (Array.isArray(companies)) {
            setNearbyCompanies(companies);
          } else {
            setNearbyCompanies(fallbackCompanies);
          }
        } catch (err) {
          console.error('Error fetching companies:', err);
          setNearbyCompanies(fallbackCompanies);
        }

        // Fetch farmer crops - wrap in try-catch
        try {
          const crops = await farmerService.getFarmerCrops(user.id);
          setFarmerCrops(Array.isArray(crops) ? crops : []);
        } catch (err) {
          console.error('Error fetching crops:', err);
          setFarmerCrops([]);
        }

        // Fetch farmer sales - wrap in try-catch
        try {
          const sales = await farmerService.getFarmerSales(user.id);
          setFarmerSales(Array.isArray(sales) ? sales : []);
        } catch (err) {
          console.error('Error fetching sales:', err);
          setFarmerSales([]);
        }

        // Fetch weather (mock GPS for now)
        try {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const { latitude, longitude } = position.coords;
              const weatherData = await farmerService.getWeather(latitude, longitude);
              setWeather(weatherData);
            },
            (error) => {
              console.error('Error getting location:', error);
              // Fallback weather
              setWeather({ temperature: 25, condition: 'Sunny', location: 'Delhi, India', humidity: 60, windSpeed: 10 });
            }
          );
        } catch (err) {
          console.error('Error with geolocation:', err);
          setWeather({ temperature: 25, condition: 'Sunny', location: 'Delhi, India', humidity: 60, windSpeed: 10 });
        }

        // Fetch wallet - wrap in try-catch
        try {
          const walletData = await farmerService.getWalletBalance(user.id);
          setWallet(walletData);
        } catch (err) {
          console.error('Error fetching wallet:', err);
          setWallet({ balance: 0, currency: 'INR', transactions: [] });
        }

        // Fetch messages - wrap in try-catch
        try {
          const messagesData = await farmerService.getMessages(user.id);
          setMessages(Array.isArray(messagesData) ? messagesData : []);
        } catch (err) {
          console.error('Error fetching messages:', err);
          setMessages([]);
        }
      } else {
        // If not authenticated, use fallback data for companies
        setNearbyCompanies(fallbackCompanies);
        setFarmerCrops([]);
        setFarmerSales([]);
        setWeather({ temperature: 25, condition: 'Sunny', location: 'Delhi, India', humidity: 60, windSpeed: 10 });
        setWallet({ balance: 0, currency: 'INR', transactions: [] });
        setMessages([]);
      }
    } catch (err) {
      console.error('Unexpected error fetching dashboard data:', err);
      // Don't set error message, just use fallbacks
      setNearbyCompanies(fallbackCompanies);
      setFarmerCrops([]);
      setFarmerSales([]);
      setWeather({ temperature: 25, condition: 'Sunny', location: 'Delhi, India', humidity: 60, windSpeed: 10 });
      setWallet({ balance: 0, currency: 'INR', transactions: [] });
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [user]); // Add user as a dependency

  useEffect(() => {
    fetchDashboardData(); // Initial fetch without city filter
  }, [user, fetchDashboardData]); // Re-run effect when user or fetchDashboardData changes

  // Translations
  const translations = {
    en: {
      greeting: 'Hello',
      activeListings: 'Active Listings',
      pendingOrders: 'Pending Orders',
      walletBalance: 'Wallet Balance',
      messagesAlerts: 'Messages / Alerts',
      createListing: '+ Create Listing',
      viewOffers: 'View Offers',
      raiseSoldFlag: 'Raise Sold Flag',
      viewOrders: 'View Orders',
      viewProfile: 'View Profile',
      liveWeather: 'Live Weather Info',
      aiPriceRecommendation: 'AI Price Recommendation',
      adjustBasedOnTrends: 'Adjust based on local market trends.',
      confidenceBand: 'Confidence: 85-95%',
      switchToHindi: 'हिंदी',
      switchToEnglish: 'English'
    },
    hi: {
      greeting: 'नमस्ते',
      activeListings: 'सक्रिय लिस्टिंग',
      pendingOrders: 'लंबित ऑर्डर',
      walletBalance: 'वॉलेट बैलेंस',
      messagesAlerts: 'संदेश / अलर्ट',
      createListing: '+ लिस्टिंग बनाएं',
      viewOffers: 'ऑफर देखें',
      raiseSoldFlag: 'बिक्री ध्वज उठाएं',
      viewOrders: 'ऑर्डर देखें',
      viewProfile: 'प्रोफ़ाइल देखें',
      liveWeather: 'लाइव मौसम जानकारी',
      aiPriceRecommendation: 'एआई मूल्य सिफारिश',
      adjustBasedOnTrends: 'स्थानीय बाजार रुझानों के आधार पर समायोजित करें।',
      confidenceBand: 'विश्वास: 85-95%',
      switchToHindi: 'हिंदी',
      switchToEnglish: 'English'
    }
  };

  const t = translations[language];

  return (
    <div className="min-h-screen bg-[#F4F8FB] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Top Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-[#263238] mb-2">
              {activeView === 'dashboard' && `${t.greeting} ${user?.name} 👋`}
              {activeView === 'listings' && 'My Listings'}
              {activeView === 'offers' && 'Offers & Bids'}
              {activeView === 'orders' && 'Orders History'}
              {activeView === 'profile' && 'My Profile'}
            </h1>
            {activeView === 'dashboard' && weather && (
              <div className="flex items-center text-[#455A64]">
                <Cloud className="h-4 w-4 mr-1" />
                <span>{weather.temperature}°C, {weather.condition} in {weather.location}</span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {activeView !== 'dashboard' && (
              <button
                onClick={() => setActiveView('dashboard')}
                className="px-4 py-2 bg-[#E3F2FD] text-[#263238] rounded-lg hover:bg-[#1565C0]/20 transition-colors"
              >
                ← Back to Dashboard
              </button>
            )}
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-3 py-1 bg-farmer-primary/20 text-farmer-text rounded-lg hover:bg-farmer-primary/30"
            >
              {language === 'en' ? t.switchToHindi : t.switchToEnglish}
            </button>
          </div>
        </motion.div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#FFEBEE] border border-[#E53935]/30 rounded-xl p-4 mb-6"
          >
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-[#E53935] mr-2" />
              <p className="text-[#E53935] text-sm">{error}</p>
            </div>
          </motion.div>
        )}

        {/* Stats Cards - Only show on dashboard */}
        {activeView === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#78909C] text-sm font-medium">{t.activeListings}</p>
                <p className="text-2xl font-bold text-[#263238] mt-1">{farmerCrops.filter(c => c.status === 'available').length}</p>
              </div>
              <div className="bg-[#E0F2F1] p-3 rounded-lg">
                <Package className="h-6 w-6 text-[#26A69A]" />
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
                <p className="text-[#78909C] text-sm font-medium">{t.pendingOrders}</p>
                <p className="text-2xl font-bold text-[#263238] mt-1">{farmerSales.filter(s => s.status === 'pending' || s.status === 'confirmed').length}</p>
              </div>
              <div className="bg-[#FFF3E0] p-3 rounded-lg">
                <ShoppingCart className="h-6 w-6 text-[#FFB300]" />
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
                <p className="text-[#78909C] text-sm font-medium">{t.walletBalance}</p>
                <p className="text-2xl font-bold text-[#263238] mt-1">₹{wallet?.balance || 0}</p>
              </div>
              <div className="bg-[#E8F5E9] p-3 rounded-lg">
                <DollarSign className="h-6 w-6 text-[#43A047]" />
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
                <p className="text-[#78909C] text-sm font-medium">{t.messagesAlerts}</p>
                <p className="text-2xl font-bold text-[#263238] mt-1">{messages.filter(m => !m.read).length}</p>
              </div>
              <div className="bg-[#E3F2FD] p-3 rounded-lg">
                <Bell className="h-6 w-6 text-[#1565C0]" />
              </div>
            </div>
          </motion.div>
          </div>
        )}

        {/* Main CTAs - Only show on dashboard */}
        {activeView === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCreateWizard(true)}
            className="bg-[#1565C0] hover:bg-[#0D47A1] text-white rounded-xl p-6 flex items-center justify-center space-x-3 transition-colors"
          >
            <Plus className="h-8 w-8" />
            <span className="text-lg font-semibold">{t.createListing}</span>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveView('offers')}
            className="bg-[#26A69A] hover:bg-[#00897B] text-white rounded-xl p-6 flex items-center justify-center space-x-3 transition-colors"
          >
            <Eye className="h-8 w-8" />
            <span className="text-lg font-semibold">{t.viewOffers}</span>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-[#FFB300] hover:bg-[#FFA000] text-white rounded-xl p-6 flex items-center justify-center space-x-3 transition-colors"
          >
            <Flag className="h-8 w-8" />
            <span className="text-lg font-semibold">{t.raiseSoldFlag}</span>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            onClick={() => setActiveView('orders')}
            className="flex flex-col items-center justify-center p-6 bg-[#1565C0] hover:bg-[#0D47A1] text-white rounded-xl cursor-pointer transition-colors"
          >
            <Package className="h-8 w-8 mb-2" />
            <span className="text-lg font-semibold">{t.viewOrders}</span>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            onClick={() => setActiveView('profile')}
            className="flex flex-col items-center justify-center p-6 bg-[#43A047] hover:bg-[#388E3C] text-white rounded-xl cursor-pointer transition-colors"
          >
            <User className="h-8 w-8 mb-2" />
            <span className="text-lg font-semibold">{t.viewProfile}</span>
          </motion.button>
          </div>
        )}

        {/* Content based on active view */}
        {activeView === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Live Weather Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <h3 className="text-xl font-semibold text-[#263238] mb-4 flex items-center">
                  <Cloud className="h-6 w-6 mr-2 text-[#1565C0]" />
                  {t.liveWeather}
                </h3>
                {weather ? (
                  <div className="space-y-2">
                    <p className="text-[#263238] font-medium">{weather.temperature}°C - {weather.condition}</p>
                    <p className="text-[#455A64] flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {weather.location}
                    </p>
                    <p className="text-[#455A64] text-sm">Humidity: {weather.humidity}% | Wind: {weather.windSpeed} km/h</p>
                  </div>
                ) : (
                  <p className="text-[#78909C]">Loading weather...</p>
                )}
              </motion.div>

              {/* AI Price Prediction Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <h3 className="text-xl font-semibold text-[#263238] mb-4 flex items-center">
                  <TrendingUp className="h-6 w-6 mr-2 text-[#1565C0]" />
                  {t.aiPriceRecommendation}
                </h3>
                <PricePrediction />
              </motion.div>
            </div>

            {/* Wallet & Payments Section */}
            <div className="mt-6">
              <WalletPayments />
            </div>
          </div>
        )}

        {activeView === 'listings' && <MyListings />}
        {activeView === 'offers' && <OffersBids />}
        {activeView === 'orders' && <OrdersHistory />}
        {activeView === 'profile' && <FarmerProfile language={language} onLanguageSwitch={() => setLanguage(language === 'en' ? 'hi' : 'en')} />}
      </div>

      {/* Create Listing Wizard Modal */}
      {showCreateWizard && (
        <CreateListingWizard
          onClose={() => setShowCreateWizard(false)}
          onSuccess={() => {
            setShowCreateWizard(false);
            fetchDashboardData(); // Refresh dashboard data
          }}
        />
      )}
    </div>
  );
};

export default FarmerDashboard;
