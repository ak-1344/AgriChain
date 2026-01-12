import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Camera, MapPin, Calendar, TrendingUp, Save, Send, Mic, Search, Upload, Star, CheckCircle } from 'lucide-react';
import { Crop } from '../../types';
import { farmerService } from '../../services/farmerService';
import { useAuth } from '../../contexts/AuthContext';

interface CreateListingWizardProps {
  onClose: () => void;
  onSuccess: () => void;
}

const CreateListingWizard: React.FC<CreateListingWizardProps> = ({ onClose, onSuccess }) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    cropName: '',
    quantity: 0,
    unit: 'kg' as 'kg' | 'ton' | 'quintal',
    qualityGrade: 'A' as 'A' | 'B' | 'C',
    photos: [] as File[],
    availabilityDate: '',
    sellingMethod: 'fixed' as 'auction' | 'fixed' | 'negotiable',
    price: 0,
    location: '',
    description: ''
  });

  const totalSteps = 7; // Reduced from 8 to 7 (removed location step)

  const steps = [
    { title: 'Crop Selection', icon: Search },
    { title: 'Quantity & Unit', icon: TrendingUp },
    { title: 'Quality Grade', icon: Star },
    { title: 'Upload Photos', icon: Camera },
    { title: 'Availability Date', icon: Calendar },
    { title: 'Selling Method', icon: TrendingUp },
    { title: 'Review & Submit', icon: CheckCircle }
  ];

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!user) return;

    // Validation
    if (!formData.cropName || !formData.quantity) {
      alert('Please fill in Crop Name and Quantity');
      return;
    }

    if (!formData.price || formData.price <= 0) {
      alert('Please enter a valid price (must be greater than 0)');
      return;
    }

    setLoading(true);
    try {
      const cropData = {
        name: formData.cropName,
        quantity: Number(formData.quantity),
        pricePerUnit: Number(formData.price),
        unit: formData.unit,
        description: formData.description || '',
        location: { type: 'Point' as const, coordinates: [77.1025, 28.7041] }, // Delhi coordinates as default
        expiryDate: formData.availabilityDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'available' as const,
        category: formData.cropName, // Use crop name as category for now
        farmerName: user.name || '',
        qualityGrade: formData.qualityGrade || 'A',
        images: [] // Empty images array for now
      };

      console.log('Submitting crop data:', cropData);
      const response = await farmerService.addCrop(cropData as any);
      console.log('Crop created successfully:', response);
      alert('Listing created successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error creating listing:', error);
      
      // More detailed error handling
      let errorMessage = 'Failed to create listing. Please try again.';
      
      if (error.response) {
        // Server responded with error status
        errorMessage = error.response.data?.message || error.response.data?.error || errorMessage;
        console.error('Server error response:', error.response.status, error.response.data);
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'Unable to connect to server. Please check your internet connection.';
        console.error('No response received:', error.request);
      } else {
        // Error setting up the request
        errorMessage = error.message || errorMessage;
        console.error('Request setup error:', error.message);
      }
      
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-[#263238]">Select Your Crop</h3>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-[#78909C]" />
              <input
                type="text"
                placeholder="Search crops..."
                value={formData.cropName}
                onChange={(e) => setFormData({ ...formData, cropName: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-[#F4F8FB] border border-[#CFD8DC] rounded-lg text-[#263238] placeholder-[#78909C] focus:border-[#1565C0] focus:outline-none focus:ring-2 focus:ring-[#1565C0]/20"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Mic className="h-5 w-5 text-[#78909C]" />
              <span className="text-[#455A64] text-sm">Voice search available</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {['Wheat', 'Rice', 'Maize', 'Cotton', 'Sugarcane', 'Potato'].map((crop) => (
                <button
                  key={crop}
                  onClick={() => setFormData({ ...formData, cropName: crop })}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    formData.cropName === crop
                      ? 'border-[#1565C0] bg-[#E3F2FD] text-[#1565C0]'
                      : 'border-[#CFD8DC] text-[#455A64] hover:border-[#26A69A]'
                  }`}
                >
                  {crop}
                </button>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-[#263238]">Quantity & Unit</h3>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                placeholder="Quantity"
                value={formData.quantity || ''}
                onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                className="p-3 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] placeholder-[#78909C] focus:border-[#1565C0] focus:outline-none focus:ring-2 focus:ring-[#1565C0]/20"
                required
              />
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value as any })}
                className="p-3 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:border-[#1565C0] focus:outline-none focus:ring-2 focus:ring-[#1565C0]/20"
              >
                <option value="kg">kg</option>
                <option value="ton">ton</option>
                <option value="quintal">quintal</option>
              </select>
            </div>
            <div className="bg-[#E3F2FD] border border-[#1565C0]/30 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="h-5 w-5 text-[#1565C0]" />
                <span className="text-[#1565C0] font-semibold">AI Suggested Price</span>
              </div>
              <p className="text-[#455A64] text-sm mb-2">Use the Price Prediction tool in the dashboard to get accurate price forecasts based on crop type, month, and rainfall.</p>
              <p className="text-[#263238] font-medium">Suggested Range: Check prediction tool</p>
              <p className="text-[#455A64] text-sm">Confidence: 85-95% | Adjust based on local market trends</p>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-[#263238]">Quality Grade</h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { grade: 'A', desc: 'Premium Quality', bgColor: 'bg-[#E8F5E9]', borderColor: 'border-[#43A047]', textColor: 'text-[#43A047]' },
                { grade: 'B', desc: 'Good Quality', bgColor: 'bg-[#FFF3E0]', borderColor: 'border-[#FFB300]', textColor: 'text-[#FFB300]' },
                { grade: 'C', desc: 'Standard Quality', bgColor: 'bg-[#FFEBEE]', borderColor: 'border-[#E53935]', textColor: 'text-[#E53935]' }
              ].map(({ grade, desc, bgColor, borderColor, textColor }) => (
                <button
                  key={grade}
                  onClick={() => setFormData({ ...formData, qualityGrade: grade as any })}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${
                    formData.qualityGrade === grade
                      ? `${borderColor} ${bgColor}`
                      : 'border-[#CFD8DC] hover:border-[#1565C0]'
                  }`}
                >
                  <div className={`text-2xl font-bold ${formData.qualityGrade === grade ? textColor : 'text-[#263238]'}`}>{grade}</div>
                  <div className={`text-sm ${formData.qualityGrade === grade ? textColor : 'text-[#455A64]'}`}>{desc}</div>
                </button>
              ))}
            </div>
            <div className="bg-[#F4F8FB] border border-[#CFD8DC] rounded-lg p-4">
              <p className="text-[#455A64] text-sm">Photo examples will be shown here based on selected grade</p>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-[#263238]">Upload Photos (6+ required)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="aspect-square border-2 border-dashed border-[#CFD8DC] rounded-lg flex items-center justify-center cursor-pointer hover:border-[#1565C0] transition-colors bg-white">
                  <Upload className="h-8 w-8 text-[#78909C]" />
                </div>
              ))}
            </div>
            <p className="text-[#455A64] text-sm">Photos will be compressed and auto-tagged with AI</p>
            <div className="bg-[#E0F2F1] border border-[#26A69A]/30 rounded-lg p-3">
              <p className="text-[#26A69A] text-sm font-medium">AI Tags: Fresh, Organic, Grade {formData.qualityGrade}</p>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-[#263238]">Availability Date</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[#263238] mb-2 font-medium">Availability Date</label>
                <input
                  type="date"
                  value={formData.availabilityDate}
                  onChange={(e) => setFormData({ ...formData, availabilityDate: e.target.value })}
                  className="w-full p-3 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:border-[#1565C0] focus:outline-none focus:ring-2 focus:ring-[#1565C0]/20"
                  required
                />
                <p className="text-[#455A64] text-sm mt-2">When will your crop be available for pickup/delivery?</p>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-[#263238]">Selling Method</h3>
            <div className="space-y-3">
              {[
                { method: 'fixed', label: 'Fixed Price', desc: 'Set a fixed price for your crop' },
                { method: 'auction', label: 'Auction', desc: 'Let buyers bid on your crop' },
                { method: 'negotiable', label: 'Negotiable', desc: 'Open for price negotiation' }
              ].map(({ method, label, desc }) => (
                <button
                  key={method}
                  onClick={() => setFormData({ ...formData, sellingMethod: method as any })}
                  className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                    formData.sellingMethod === method
                      ? 'border-[#1565C0] bg-[#E3F2FD]'
                      : 'border-[#CFD8DC] hover:border-[#26A69A]'
                  }`}
                >
                  <div className={`font-semibold ${formData.sellingMethod === method ? 'text-[#1565C0]' : 'text-[#263238]'}`}>{label}</div>
                  <div className={`text-sm ${formData.sellingMethod === method ? 'text-[#1565C0]' : 'text-[#455A64]'}`}>{desc}</div>
                </button>
              ))}
            </div>
            <div>
              <label className="block text-[#263238] mb-2 font-medium">
                {formData.sellingMethod === 'fixed' ? 'Price' : 'Starting Price'} per {formData.unit}
              </label>
              <input
                type="number"
                placeholder={formData.sellingMethod === 'fixed' ? 'Enter price' : 'Enter starting/minimum price'}
                value={formData.price || ''}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full p-3 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] placeholder-[#78909C] focus:border-[#1565C0] focus:outline-none focus:ring-2 focus:ring-[#1565C0]/20"
                required
              />
              {formData.sellingMethod === 'auction' && (
                <p className="text-xs text-[#78909C] mt-1">This will be the starting bid price</p>
              )}
              {formData.sellingMethod === 'negotiable' && (
                <p className="text-xs text-[#78909C] mt-1">This will be the minimum negotiable price</p>
              )}
            </div>
          </div>
        );

      case 7:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-[#263238]">Review & Submit</h3>
            <div className="bg-[#F4F8FB] border border-[#CFD8DC] rounded-lg p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-[#78909C]">Crop:</span>
                <span className="text-[#263238] font-medium">{formData.cropName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#78909C]">Quantity:</span>
                <span className="text-[#263238] font-medium">{formData.quantity} {formData.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#78909C]">Quality:</span>
                <span className="text-[#263238] font-medium">Grade {formData.qualityGrade}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#78909C]">Price:</span>
                <span className="text-[#263238] font-medium">₹{formData.price}/{formData.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#78909C]">Method:</span>
                <span className="text-[#263238] font-medium capitalize">{formData.sellingMethod}</span>
              </div>
              {formData.availabilityDate && (
                <div className="flex justify-between">
                  <span className="text-[#78909C]">Available Date:</span>
                  <span className="text-[#263238] font-medium">{new Date(formData.availabilityDate).toLocaleDateString()}</span>
                </div>
              )}
            </div>
            <div className="bg-[#E3F2FD] border border-[#1565C0]/30 rounded-lg p-4">
              <p className="text-[#1565C0] text-sm font-medium">Ready to publish? Your listing will be live immediately.</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-xl"
      >
        {/* Header */}
        <div className="p-6 border-b border-[#CFD8DC] bg-[#F4F8FB]">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={onClose}
              className="text-[#78909C] hover:text-[#263238] transition-colors"
            >
              ✕
            </button>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-[#263238]">Create Listing</h2>
              <p className="text-[#455A64]">Step {currentStep} of {totalSteps}</p>
            </div>
            <div className="w-6" />
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-[#CFD8DC] rounded-full h-2 mb-4">
            <div
              className="bg-[#1565C0] h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>

          {/* Step Indicators - Responsive: hide on small screens */}
          <div className="hidden md:flex justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index + 1 === currentStep;
              const isCompleted = index + 1 < currentStep;
              return (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isCompleted ? 'bg-[#1565C0]' :
                    isActive ? 'bg-[#E3F2FD] border-2 border-[#1565C0]' :
                    'bg-white border-2 border-[#CFD8DC]'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="h-4 w-4 text-white" />
                    ) : (
                      <Icon className={`h-4 w-4 ${isActive ? 'text-[#1565C0]' : 'text-[#78909C]'}`} />
                    )}
                  </div>
                  {index + 1 <= totalSteps && (
                    <span className={`text-xs mt-1 text-center ${isActive ? 'text-[#1565C0] font-medium' : 'text-[#78909C]'}`}>
                      {step.title}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {renderStepContent()}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[#CFD8DC] bg-white flex justify-between items-center">
          <button
            onClick={handlePrev}
            disabled={currentStep === 1}
            className="flex items-center space-x-2 px-4 py-2 bg-[#F4F8FB] text-[#455A64] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#CFD8DC] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <div className="flex space-x-3">
            {currentStep < totalSteps ? (
              <button
                onClick={handleNext}
                className="flex items-center space-x-2 px-6 py-2 bg-[#1565C0] hover:bg-[#0D47A1] text-white rounded-lg transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button className="flex items-center space-x-2 px-4 py-2 bg-[#F4F8FB] hover:bg-[#CFD8DC] text-[#455A64] rounded-lg transition-colors">
                  <Save className="h-4 w-4" />
                  <span>Save Draft</span>
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex items-center space-x-2 px-6 py-2 bg-[#1565C0] hover:bg-[#0D47A1] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="h-4 w-4" />
                  <span>{loading ? 'Publishing...' : 'Publish'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CreateListingWizard;
