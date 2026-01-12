import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MapPin, Package, DollarSign, Calendar, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { companyService } from '../../services/companyService';
import { Crop } from '../../types';

const Marketplace: React.FC = () => {
  const navigate = useNavigate();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    cropName: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    minQuantity: '',
    city: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchCrops();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCrops = async () => {
    setLoading(true);
    try {
      const filterParams: any = {};
      if (searchTerm) filterParams.cropName = searchTerm;
      if (filters.category) filterParams.category = filters.category;
      if (filters.minPrice) filterParams.minPrice = parseFloat(filters.minPrice);
      if (filters.maxPrice) filterParams.maxPrice = parseFloat(filters.maxPrice);
      if (filters.minQuantity) filterParams.minQuantity = parseFloat(filters.minQuantity);
      if (filters.city) filterParams.city = filters.city;

      const data = await companyService.getAllCrops(filterParams).catch(() => []);
      setCrops(data || []);
    } catch (error) {
      console.error('Error fetching crops:', error);
      setCrops([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchCrops();
  };

  const handleViewListing = (cropId: string) => {
    navigate(`/listing/${cropId}`);
  };

  const getLocationString = (crop: Crop) => {
    if (crop.location?.coordinates) {
      return `${crop.location.coordinates[1].toFixed(2)}, ${crop.location.coordinates[0].toFixed(2)}`;
    }
    return 'Location not available';
  };

  return (
    <div>
      {/* Search and Filter Bar */}
      <div className="bg-white border border-[#E0E0E0] rounded-xl p-6 mb-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#78909C]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search crops..."
              className="w-full pl-10 pr-4 py-3 bg-[#F4F8FB] border border-[#CFD8DC] rounded-lg text-[#263238] placeholder-[#78909C] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20 transition-all"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilters(!showFilters)}
            className="px-6 py-3 bg-[#26A69A] text-white rounded-lg flex items-center space-x-2 hover:bg-[#00897B] transition-colors"
          >
            <Filter className="h-5 w-5" />
            <span>Filters</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSearch}
            className="px-6 py-3 bg-[#1565C0] text-white rounded-lg hover:bg-[#0D47A1] transition-colors"
          >
            Search
          </motion.button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-[#CFD8DC] grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-[#263238] mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
              >
                <option value="">All Categories</option>
                <option value="Grain">Grain</option>
                <option value="Vegetable">Vegetable</option>
                <option value="Fruit">Fruit</option>
                <option value="Pulse">Pulse</option>
                <option value="Spice">Spice</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#263238] mb-2">Min Price (₹/unit)</label>
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                placeholder="Min"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#263238] mb-2">Max Price (₹/unit)</label>
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                placeholder="Max"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#263238] mb-2">Min Quantity</label>
              <input
                type="number"
                value={filters.minQuantity}
                onChange={(e) => setFilters({ ...filters, minQuantity: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                placeholder="Min quantity"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#263238] mb-2">City</label>
              <select
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
              >
                <option value="">All Cities</option>
                <option value="Chennai">Chennai</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi">Delhi</option>
                <option value="Hyderabad">Hyderabad</option>
              </select>
            </div>
          </motion.div>
        )}
      </div>

      {/* Crop Listings */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1565C0]"></div>
        </div>
      ) : crops.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[#455A64] text-lg">No crops found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {crops.map((crop) => (
            <motion.div
              key={crop._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5, shadow: 'lg' }}
              className="bg-white border border-[#E0E0E0] rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-shadow"
              onClick={() => handleViewListing(crop._id!)}
            >
              {/* Crop Image */}
              <div className="h-48 bg-gradient-to-br from-[#E3F2FD] to-[#E0F2F1] flex items-center justify-center">
                {crop.images && crop.images.length > 0 ? (
                  <img src={crop.images[0]} alt={crop.name} className="h-full w-full object-cover" />
                ) : (
                  <Package className="h-16 w-16 text-[#78909C]" />
                )}
              </div>

              <div className="p-6">
                <h3 className="text-xl font-semibold text-[#263238] mb-2">{crop.name}</h3>
                {crop.farmerName && (
                  <p className="text-sm text-[#78909C] mb-3">By {crop.farmerName}</p>
                )}
                <p className="text-sm text-[#455A64] mb-4 line-clamp-2">{crop.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#78909C]">Price:</span>
                    <span className="text-[#1565C0] font-semibold">
                      ₹{crop.pricePerUnit}/{crop.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#78909C]">Quantity:</span>
                    <span className="text-[#263238] font-medium">
                      {crop.quantity} {crop.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#78909C]">Harvest Date:</span>
                    <span className="text-[#263238]">
                      {new Date(crop.harvestDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-[#455A64]">
                    <MapPin className="h-4 w-4 mr-1" />
                    {getLocationString(crop)}
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full bg-[#1565C0] hover:bg-[#0D47A1] text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewListing(crop._id!);
                  }}
                >
                  <span>View Details</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Marketplace;

