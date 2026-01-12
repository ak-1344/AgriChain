import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Grid, List, Edit, Share, CheckCircle, Eye, Filter, Search } from 'lucide-react';
import { Crop } from '../../types';
import { farmerService } from '../../services/farmerService';
import { useAuth } from '../../contexts/AuthContext';

const MyListings: React.FC = () => {
  const { user } = useAuth();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState<'all' | 'active' | 'sold' | 'draft'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchCrops = async () => {
      if (user) {
        try {
          const farmerCrops = await farmerService.getFarmerCrops(user.id);
          setCrops(farmerCrops);
        } catch (error) {
          console.error('Error fetching crops:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchCrops();
  }, [user]);

  const filteredCrops = crops.filter(crop => {
    const matchesFilter = filter === 'all' ||
      (filter === 'active' && crop.status === 'available') ||
      (filter === 'sold' && crop.status === 'sold') ||
      (filter === 'draft' && crop.status === 'expired'); // Assuming expired as draft for now

    const matchesSearch = crop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crop.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const handleMarkSold = async (cropId: string) => {
    try {
      await farmerService.updateCrop(cropId, { status: 'sold' });
      setCrops(crops.map(crop =>
        crop._id === cropId ? { ...crop, status: 'sold' } : crop
      ));
    } catch (error) {
      console.error('Error marking crop as sold:', error);
    }
  };

  const handleShare = (crop: Crop) => {
    // WhatsApp share placeholder
    const message = `Check out my ${crop.name} listing: ${crop.quantity} ${crop.unit} at ₹${crop.pricePerUnit}/${crop.unit}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'sold': return 'bg-blue-500';
      case 'expired': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[#838F6F]">Loading listings...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#F2F1ED]">My Listings</h2>
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#838F6F]" />
            <input
              type="text"
              placeholder="Search listings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-[#161616] border border-[#710014]/30 rounded-lg text-[#F2F1ED] focus:border-[#710014] focus:outline-none"
            />
          </div>

          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="px-3 py-2 bg-[#161616] border border-[#710014]/30 rounded-lg text-[#F2F1ED] focus:border-[#710014] focus:outline-none"
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="sold">Sold</option>
            <option value="draft">Draft</option>
          </select>

          {/* View Toggle */}
          <div className="flex bg-[#161616] border border-[#710014]/30 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-[#710014] text-[#F2F1ED]' : 'text-[#838F6F]'}`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-[#710014] text-[#F2F1ED]' : 'text-[#838F6F]'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Listings */}
      {filteredCrops.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[#838F6F]">No listings found</p>
        </div>
      ) : (
        <div className={viewMode === 'grid'
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
          : 'space-y-4'
        }>
          {filteredCrops.map((crop) => (
            <motion.div
              key={crop._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-[#161616]/60 backdrop-blur-md border border-[#710014]/30 rounded-xl p-6 ${
                viewMode === 'list' ? 'flex items-center space-x-6' : ''
              }`}
            >
              {/* Image Placeholder */}
              <div className={`bg-[#710014]/20 rounded-lg flex items-center justify-center ${
                viewMode === 'grid' ? 'h-32 mb-4' : 'h-16 w-16 flex-shrink-0'
              }`}>
                <span className="text-[#710014] font-bold text-lg">{crop.name[0]}</span>
              </div>

              <div className={viewMode === 'list' ? 'flex-1' : ''}>
                {/* Status Badge */}
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(crop.status)}`}>
                    {crop.status}
                  </span>
                  {viewMode === 'grid' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleShare(crop)}
                        className="p-2 text-[#838F6F] hover:text-[#F2F1ED] transition-colors"
                      >
                        <Share className="h-4 w-4" />
                      </button>
                      <button className="p-2 text-[#838F6F] hover:text-[#F2F1ED] transition-colors">
                        <Edit className="h-4 w-4" />
                      </button>
                      {crop.status === 'available' && (
                        <button
                          onClick={() => handleMarkSold(crop._id!)}
                          className="p-2 text-[#838F6F] hover:text-[#F2F1ED] transition-colors"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Crop Details */}
                <h3 className="text-lg font-semibold text-[#F2F1ED] mb-1">{crop.name}</h3>
                <p className="text-[#838F6F] text-sm mb-2">{crop.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#F2F1ED]">₹{crop.pricePerUnit}/{crop.unit}</span>
                  <span className="text-[#838F6F]">{crop.quantity} {crop.unit}</span>
                </div>

                {viewMode === 'list' && (
                  <div className="flex items-center space-x-4 mt-4">
                    <button
                      onClick={() => handleShare(crop)}
                      className="flex items-center space-x-2 px-3 py-1 bg-[#710014]/20 text-[#F2F1ED] rounded-lg hover:bg-[#710014]/30"
                    >
                      <Share className="h-4 w-4" />
                      <span>Share</span>
                    </button>
                    <button className="flex items-center space-x-2 px-3 py-1 bg-[#838F6F]/20 text-[#F2F1ED] rounded-lg hover:bg-[#838F6F]/30">
                      <Edit className="h-4 w-4" />
                      <span>Edit</span>
                    </button>
                    {crop.status === 'available' && (
                      <button
                        onClick={() => handleMarkSold(crop._id!)}
                        className="flex items-center space-x-2 px-3 py-1 bg-green-500/20 text-[#F2F1ED] rounded-lg hover:bg-green-500/30"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>Mark Sold</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyListings;
