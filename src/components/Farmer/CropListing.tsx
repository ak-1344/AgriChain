import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Wheat } from 'lucide-react';
import { Crop } from '../../types';
import { farmerService } from '../../services/farmerService';
import { useAuth } from '../../contexts/AuthContext';

const CropListing: React.FC = () => {
  const { user } = useAuth();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    quantity: 0,
    pricePerUnit: 0,
    unit: 'kg',
    description: '',
    harvestDate: '',
    expiryDate: '',
  });

  useEffect(() => {
    fetchCrops();
  }, []);

  const fetchCrops = async () => {
    if (!user) return;
    try {
      const farmerCrops = await farmerService.getFarmerCrops(user.id);
      setCrops(farmerCrops);
    } catch (error) {
      console.error('Error fetching crops:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const cropData = {
        ...formData,
        farmerId: user.id,
        location: { type: 'Point' as const, coordinates: [0, 0] as [number, number] }, // Default location, can be updated later
        status: 'available' as const,
      };

      if (editingCrop) {
        await farmerService.updateCrop(editingCrop._id!, en);
      } else {
        await farmerService.addCrop(cropData);
      }

      setShowForm(false);
      setEditingCrop(null);
      resetForm();
      fetchCrops();
    } catch (error) {
      console.error('Error saving crop:', error);
    }
  };

  const handleEdit = (crop: Crop) => {
    setEditingCrop(crop);
    setFormData({
      name: crop.name,
      quantity: crop.quantity,
      pricePerUnit: crop.pricePerUnit,
      unit: crop.unit,
      description: crop.description,
      harvestDate: crop.harvestDate,
      expiryDate: crop.expiryDate || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (cropId: string) => {
    if (window.confirm('Are you sure you want to delete this crop?')) {
      try {
        await farmerService.deleteCrop(cropId);
        fetchCrops();
      } catch (error) {
        console.error('Error deleting crop:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      quantity: 0,
      pricePerUnit: 0,
      unit: 'kg',
      description: '',
      harvestDate: '',
      expiryDate: '',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-farmer-brown"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-farmer-text">My Crops</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setEditingCrop(null);
            resetForm();
            setShowForm(true);
          }}
          className="bg-farmer-primary hover:bg-farmer-primary/80 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Crop
        </motion.button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-farmer-gray-divider rounded-xl p-6 shadow-sm"
        >
          <h3 className="text-xl font-semibold text-farmer-text mb-4">
            {editingCrop ? 'Edit Crop' : 'Add New Crop'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-farmer-brown text-sm mb-2">Crop Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white border border-farmer-gray-divider rounded-lg px-3 py-2 text-farmer-text"
                  required
                />
              </div>
              <div>
                <label className="block text-farmer-brown text-sm mb-2">Quantity</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) })}
                  className="w-full bg-white border border-farmer-gray-divider rounded-lg px-3 py-2 text-farmer-text"
                  required
                />
              </div>
              <div>
                <label className="block text-farmer-brown text-sm mb-2">Price per Unit</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.pricePerUnit}
                  onChange={(e) => setFormData({ ...formData, pricePerUnit: parseFloat(e.target.value) })}
                  className="w-full bg-white border border-farmer-gray-divider rounded-lg px-3 py-2 text-farmer-text"
                  required
                />
              </div>
              <div>
                <label className="block text-farmer-brown text-sm mb-2">Unit</label>
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className="w-full bg-white border border-farmer-gray-divider rounded-lg px-3 py-2 text-farmer-text"
                >
                  <option value="kg">kg</option>
                  <option value="tons">tons</option>
                  <option value="lbs">lbs</option>
                </select>
              </div>
              <div>
                <label className="block text-farmer-brown text-sm mb-2">Harvest Date</label>
                <input
                  type="date"
                  value={formData.harvestDate}
                  onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                  className="w-full bg-white border border-farmer-gray-divider rounded-lg px-3 py-2 text-farmer-text"
                  required
                />
              </div>
              <div>
                <label className="block text-farmer-brown text-sm mb-2">Expiry Date (Optional)</label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="w-full bg-white border border-farmer-gray-divider rounded-lg px-3 py-2 text-farmer-text"
                />
              </div>
            </div>
            <div>
              <label className="block text-farmer-brown text-sm mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-white border border-farmer-gray-divider rounded-lg px-3 py-2 text-farmer-text h-24"
                required
              />
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                className="bg-farmer-primary hover:bg-farmer-primary/80 text-white px-4 py-2 rounded-lg"
              >
                {editingCrop ? 'Update Crop' : 'Add Crop'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingCrop(null);
                  resetForm();
                }}
                className="bg-farmer-draft hover:bg-farmer-draft/80 text-farmer-text px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {crops.map((crop) => (
          <motion.div
            key={crop._id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#161616]/60 backdrop-blur-md border border-[#838F6F]/30 rounded-xl p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-[#838F6F]/20 p-2 rounded-lg">
                  <Wheat className="h-6 w-6 text-[#838F6F]" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#F2F1ED]">{crop.name}</h3>
                  <p className="text-[#838F6F] text-sm">{crop.quantity} {crop.unit}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(crop)}
                  className="text-[#838F6F] hover:text-[#F2F1ED] p-1"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(crop._id!)}
                  className="text-red-400 hover:text-red-300 p-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-[#F2F1ED] font-medium">${crop.pricePerUnit}/{crop.unit}</p>
              <p className="text-[#838F6F] text-sm">{crop.description}</p>
              <div className="flex justify-between text-xs text-[#838F6F]">
                <span>Harvest: {new Date(crop.harvestDate).toLocaleDateString()}</span>
                {crop.expiryDate && (
                  <span>Expires: {new Date(crop.expiryDate).toLocaleDateString()}</span>
                )}
              </div>
              <div className={`inline-block px-2 py-1 rounded-full text-xs ${
                crop.status === 'available' ? 'bg-green-500/20 text-green-400' :
                crop.status === 'sold' ? 'bg-blue-500/20 text-blue-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {crop.status}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {crops.length === 0 && !loading && (
        <div className="text-center py-12">
          <Wheat className="h-16 w-16 text-[#838F6F] mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[#F2F1ED] mb-2">No crops listed yet</h3>
          <p className="text-[#838F6F]">Start by adding your first crop to the marketplace</p>
        </div>
      )}
    </div>
  );
};

export default CropListing;
