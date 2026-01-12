import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Bell, X, Edit2, Play, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { companyService } from '../../services/companyService';
import { SavedSearch, Crop } from '../../types';

const SavedSearchesAlerts: React.FC = () => {
  const { user } = useAuth();
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSearch, setSelectedSearch] = useState<SavedSearch | null>(null);
  const [searchResults, setSearchResults] = useState<{ [key: string]: Crop[] }>({});
  const [searchData, setSearchData] = useState({
    name: '',
    cropName: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    minQuantity: '',
    city: '',
    alertEnabled: false,
    alertFrequency: 'daily' as 'daily' | 'weekly' | 'realtime'
  });

  useEffect(() => {
    if (user?.id) {
      fetchSearches();
    }
  }, [user?.id]);

  const fetchSearches = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await companyService.getSavedSearches(user.id);
      setSearches(data);
    } catch (error) {
      console.error('Error fetching saved searches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    try {
      await companyService.createSavedSearch({
        companyId: user.id,
        name: searchData.name,
        filters: {
          cropName: searchData.cropName || undefined,
          category: searchData.category || undefined,
          minPrice: searchData.minPrice ? parseFloat(searchData.minPrice) : undefined,
          maxPrice: searchData.maxPrice ? parseFloat(searchData.maxPrice) : undefined,
          minQuantity: searchData.minQuantity ? parseFloat(searchData.minQuantity) : undefined,
          location: searchData.city ? { city: searchData.city } : undefined
        },
        alertEnabled: searchData.alertEnabled,
        alertFrequency: searchData.alertEnabled ? searchData.alertFrequency : undefined
      });
      setShowCreateModal(false);
      setSearchData({
        name: '',
        cropName: '',
        category: '',
        minPrice: '',
        maxPrice: '',
        minQuantity: '',
        city: '',
        alertEnabled: false,
        alertFrequency: 'daily'
      });
      fetchSearches();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create saved search');
    }
  };

  const handleRunSearch = async (searchId: string) => {
    try {
      const results = await companyService.runSavedSearch(searchId);
      setSearchResults({ ...searchResults, [searchId]: results });
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to run search');
    }
  };

  const handleDeleteSearch = async (searchId: string) => {
    if (!window.confirm('Are you sure you want to delete this saved search?')) return;
    try {
      await companyService.deleteSavedSearch(searchId);
      fetchSearches();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete search');
    }
  };

  const handleToggleAlert = async (search: SavedSearch) => {
    try {
      await companyService.updateSavedSearch(search._id || search.id || '', {
        alertEnabled: !search.alertEnabled
      });
      fetchSearches();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update alert');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-[#263238]">Saved Searches & Alerts</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateModal(true)}
          className="bg-[#1565C0] hover:bg-[#0D47A1] text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>New Search</span>
        </motion.button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1565C0]"></div>
        </div>
      ) : searches.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[#455A64] text-lg">No saved searches found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {searches.map((search) => (
            <motion.div
              key={search._id || search.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#E0E0E0] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-xl font-semibold text-[#263238]">{search.name}</h3>
                    {search.alertEnabled && (
                      <span className="px-2 py-1 bg-[#E3F2FD] text-[#1565C0] rounded-full text-xs flex items-center font-medium">
                        <Bell className="h-3 w-3 mr-1" />
                        Alert {search.alertFrequency}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-sm text-[#455A64]">
                    {search.filters.cropName && (
                      <span className="px-2 py-1 bg-[#F4F8FB] rounded">Crop: {search.filters.cropName}</span>
                    )}
                    {search.filters.category && (
                      <span className="px-2 py-1 bg-[#F4F8FB] rounded">Category: {search.filters.category}</span>
                    )}
                    {search.filters.minPrice && (
                      <span className="px-2 py-1 bg-[#F4F8FB] rounded">Min Price: ₹{search.filters.minPrice}</span>
                    )}
                    {search.filters.maxPrice && (
                      <span className="px-2 py-1 bg-[#F4F8FB] rounded">Max Price: ₹{search.filters.maxPrice}</span>
                    )}
                    {search.filters.location?.city && (
                      <span className="px-2 py-1 bg-[#F4F8FB] rounded">City: {search.filters.location.city}</span>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleRunSearch(search._id || search.id || '')}
                    className="p-2 bg-[#26A69A] hover:bg-[#00897B] text-white rounded-lg transition-colors"
                    title="Run Search"
                  >
                    <Play className="h-4 w-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleToggleAlert(search)}
                    className={`p-2 rounded-lg transition-colors ${
                      search.alertEnabled
                        ? 'bg-[#E3F2FD] text-[#1565C0]'
                        : 'bg-[#F4F8FB] text-[#455A64]'
                    }`}
                    title={search.alertEnabled ? 'Disable Alert' : 'Enable Alert'}
                  >
                    <Bell className="h-4 w-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDeleteSearch(search._id || search.id || '')}
                    className="p-2 bg-[#FFEBEE] hover:bg-[#FFCDD2] text-[#E53935] rounded-lg transition-colors"
                    title="Delete Search"
                  >
                    <Trash2 className="h-4 w-4" />
                  </motion.button>
                </div>
              </div>

              {search.matchCount !== undefined && (
                <p className="text-sm text-[#78909C] mb-2">
                  Last run: {search.lastRun ? new Date(search.lastRun).toLocaleString() : 'Never'} •{' '}
                  Found {search.matchCount} matches
                </p>
              )}

              {/* Search Results */}
              {searchResults[search._id || search.id || ''] && (
                <div className="mt-4 pt-4 border-t border-[#CFD8DC]">
                  <p className="text-sm font-semibold text-[#263238] mb-2">
                    Results ({searchResults[search._id || search.id || ''].length})
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {searchResults[search._id || search.id || ''].slice(0, 4).map((crop) => (
                      <div
                        key={crop._id}
                        className="bg-[#F4F8FB] border border-[#CFD8DC] rounded-lg p-3"
                      >
                        <p className="font-semibold text-[#263238]">{crop.name}</p>
                        <p className="text-sm text-[#455A64]">
                          ₹{crop.pricePerUnit}/{crop.unit} • {crop.quantity} {crop.unit} available
                        </p>
                      </div>
                    ))}
                  </div>
                  {searchResults[search._id || search.id || ''].length > 4 && (
                    <p className="text-sm text-[#78909C] mt-2">
                      +{searchResults[search._id || search.id || ''].length - 4} more results
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Search Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-[#E0E0E0] w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-[#263238]">Create Saved Search</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[#78909C] hover:text-[#263238]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSearch} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#263238] mb-1">
                  Search Name *
                </label>
                <input
                  type="text"
                  value={searchData.name}
                  onChange={(e) => setSearchData({ ...searchData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  required
                  placeholder="e.g., Organic Wheat in Delhi"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#263238] mb-1">
                    Crop Name
                  </label>
                  <input
                    type="text"
                    value={searchData.cropName}
                    onChange={(e) => setSearchData({ ...searchData, cropName: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                    placeholder="e.g., Wheat"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#263238] mb-1">
                    Category
                  </label>
                  <select
                    value={searchData.category}
                    onChange={(e) => setSearchData({ ...searchData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  >
                    <option value="">All Categories</option>
                    <option value="Grain">Grain</option>
                    <option value="Vegetable">Vegetable</option>
                    <option value="Fruit">Fruit</option>
                    <option value="Pulse">Pulse</option>
                    <option value="Spice">Spice</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#263238] mb-1">
                    Min Price (₹)
                  </label>
                  <input
                    type="number"
                    value={searchData.minPrice}
                    onChange={(e) => setSearchData({ ...searchData, minPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#263238] mb-1">
                    Max Price (₹)
                  </label>
                  <input
                    type="number"
                    value={searchData.maxPrice}
                    onChange={(e) => setSearchData({ ...searchData, maxPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                    placeholder="999999"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#263238] mb-1">
                    Min Quantity
                  </label>
                  <input
                    type="number"
                    value={searchData.minQuantity}
                    onChange={(e) => setSearchData({ ...searchData, minQuantity: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#263238] mb-1">
                    City
                  </label>
                  <select
                    value={searchData.city}
                    onChange={(e) => setSearchData({ ...searchData, city: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  >
                    <option value="">All Cities</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Hyderabad">Hyderabad</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="alertEnabled"
                  checked={searchData.alertEnabled}
                  onChange={(e) =>
                    setSearchData({ ...searchData, alertEnabled: e.target.checked })
                  }
                  className="w-4 h-4 text-[#1565C0] bg-white border-[#CFD8DC] rounded focus:ring-[#1565C0]"
                />
                <label htmlFor="alertEnabled" className="text-sm font-medium text-[#263238]">
                  Enable Alert Notifications
                </label>
              </div>

              {searchData.alertEnabled && (
                <div>
                  <label className="block text-sm font-medium text-[#263238] mb-1">
                    Alert Frequency
                  </label>
                  <select
                    value={searchData.alertFrequency}
                    onChange={(e) =>
                      setSearchData({
                        ...searchData,
                        alertFrequency: e.target.value as 'daily' | 'weekly' | 'realtime'
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#CFD8DC] rounded-md text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="realtime">Real-time</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-[#F4F8FB] hover:bg-[#CFD8DC] text-[#455A64] rounded-md transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-[#1565C0] hover:bg-[#0D47A1] text-white rounded-md transition-colors"
                >
                  Save Search
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default SavedSearchesAlerts;

