import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Calendar, Droplets, AlertCircle, X, LineChart } from 'lucide-react';
import { farmerService } from '../../services/farmerService';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PricePredictionResponse {
  success: boolean;
  prediction: number;
  min_value: number;
  max_value: number;
  avg_value: number;
  year: number;
  nextYear: number;
  month: number;
  monthName: string;
  maxHigh: number;
  maxLow: number;
  minHigh: number;
  minLow: number;
  goldMonth: number;
  goldMonthName: string;
  silverMonth: number;
  silverMonthName: string;
  monthsLabels: string[];
  mspYear: number[];
  minPriceYear: number[];
  mspNextYear: number[];
  minPriceNextYear: number[];
  commodity: string;
}

const PricePrediction: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<PricePredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    commodityname: 'Wheat',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    average_rain_fall: 50
  });

  const commodityOptions = ['Wheat', 'Jowar', 'Cotton', 'Sugarcane', 'Bajara'];

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await farmerService.predictPrice(formData);
      setPrediction(result);
    } catch (err: any) {
      console.error('Error predicting price:', err);
      setError(err.response?.data?.error || 'Failed to get price prediction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Quick Access Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowModal(true)}
        className="w-full bg-gradient-to-r from-[#1565C0] to-[#26A69A] text-white py-3 px-4 rounded-lg flex items-center justify-center space-x-2 font-medium shadow-md hover:shadow-lg transition-all"
      >
        <TrendingUp className="h-5 w-5" />
        <span>AI Price Prediction</span>
      </motion.button>

      {/* Prediction Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-4xl my-8 max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-[#1565C0] to-[#26A69A] text-white p-6 rounded-t-xl flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold flex items-center space-x-2">
                  <LineChart className="h-6 w-6" />
                  <span>AI Price Prediction</span>
                </h2>
                <p className="text-sm mt-1 opacity-90">Get accurate crop price forecasts</p>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  setPrediction(null);
                  setError(null);
                }}
                className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6">
              {!prediction ? (
                <form onSubmit={handlePredict} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Crop Selection */}
                    <div>
                      <label className="block text-sm font-medium text-[#263238] mb-2">
                        <TrendingUp className="h-4 w-4 inline mr-2 text-[#1565C0]" />
                        Crop/Commodity
                      </label>
                      <select
                        value={formData.commodityname}
                        onChange={(e) => setFormData({ ...formData, commodityname: e.target.value })}
                        className="w-full px-4 py-3 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                        required
                      >
                        {commodityOptions.map(crop => (
                          <option key={crop} value={crop}>{crop}</option>
                        ))}
                      </select>
                    </div>

                    {/* Month Selection */}
                    <div>
                      <label className="block text-sm font-medium text-[#263238] mb-2">
                        <Calendar className="h-4 w-4 inline mr-2 text-[#1565C0]" />
                        Month
                      </label>
                      <select
                        value={formData.month}
                        onChange={(e) => setFormData({ ...formData, month: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                        required
                      >
                        {[
                          'January', 'February', 'March', 'April', 'May', 'June',
                          'July', 'August', 'September', 'October', 'November', 'December'
                        ].map((month, idx) => (
                          <option key={idx + 1} value={idx + 1}>{month}</option>
                        ))}
                      </select>
                    </div>

                    {/* Year */}
                    <div>
                      <label className="block text-sm font-medium text-[#263238] mb-2">
                        <Calendar className="h-4 w-4 inline mr-2 text-[#1565C0]" />
                        Year
                      </label>
                      <input
                        type="number"
                        min="2020"
                        max="2030"
                        value={formData.year}
                        onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                        required
                      />
                    </div>

                    {/* Average Rainfall */}
                    <div>
                      <label className="block text-sm font-medium text-[#263238] mb-2">
                        <Droplets className="h-4 w-4 inline mr-2 text-[#1565C0]" />
                        Average Rainfall (mm)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={formData.average_rain_fall}
                        onChange={(e) => setFormData({ ...formData, average_rain_fall: parseFloat(e.target.value) })}
                        placeholder="e.g., 67.6"
                        className="w-full px-4 py-3 bg-white border border-[#CFD8DC] rounded-lg text-[#263238] placeholder-[#78909C] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20"
                        required
                      />
                      <p className="text-xs text-[#78909C] mt-1">Check weather forecasts for accurate rainfall data</p>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-[#FFEBEE] border border-[#E53935]/30 rounded-lg p-4 flex items-center space-x-2">
                      <AlertCircle className="h-5 w-5 text-[#E53935]" />
                      <span className="text-[#E53935] text-sm">{error}</span>
                    </div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.02 }}
                    whileTap={{ scale: loading ? 1 : 0.98 }}
                    className="w-full bg-[#1565C0] hover:bg-[#0D47A1] text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Predicting...</span>
                      </>
                    ) : (
                      <>
                        <TrendingUp className="h-5 w-5" />
                        <span>Get Price Prediction</span>
                      </>
                    )}
                  </motion.button>
                </form>
              ) : (
                <div className="space-y-6">
                  {/* Prediction Results */}
                  <div className="bg-gradient-to-br from-[#E3F2FD] to-[#E0F2F1] rounded-xl p-6">
                    <h3 className="text-xl font-bold text-[#263238] mb-4">
                      Price Prediction for {prediction.commodity}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white rounded-lg p-4 shadow-sm">
                        <p className="text-sm text-[#78909C] mb-1">Average Price</p>
                        <p className="text-2xl font-bold text-[#1565C0]">₹{prediction.avg_value}/quintal</p>
                      </div>
                      <div className="bg-white rounded-lg p-4 shadow-sm">
                        <p className="text-sm text-[#78909C] mb-1">Min Price</p>
                        <p className="text-2xl font-bold text-[#26A69A]">₹{prediction.min_value}/quintal</p>
                      </div>
                      <div className="bg-white rounded-lg p-4 shadow-sm">
                        <p className="text-sm text-[#78909C] mb-1">Max Price</p>
                        <p className="text-2xl font-bold text-[#FFB300]">₹{prediction.max_value}/quintal</p>
                      </div>
                    </div>
                    <div className="mt-4 text-sm text-[#455A64]">
                      <p>For {prediction.monthName} {prediction.year}</p>
                    </div>
                  </div>

                  {/* Best/Worst Months */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-[#FFF3E0] border border-[#FFB300]/30 rounded-lg p-4">
                      <p className="font-semibold text-[#263238] mb-2 flex items-center">
                        <TrendingUp className="h-5 w-5 mr-2 text-[#FFB300]" />
                        Best Month to Sell
                      </p>
                      <p className="text-[#78909C]">Month: {prediction.goldMonthName}</p>
                      <p className="text-[#263238] font-semibold">
                        Price Range: ₹{prediction.maxLow} - ₹{prediction.maxHigh}/quintal
                      </p>
                    </div>
                    <div className="bg-[#F4F8FB] border border-[#CFD8DC] rounded-lg p-4">
                      <p className="font-semibold text-[#263238] mb-2 flex items-center">
                        <TrendingUp className="h-5 w-5 mr-2 text-[#78909C]" />
                        Lowest Price Month
                      </p>
                      <p className="text-[#78909C]">Month: {prediction.silverMonthName}</p>
                      <p className="text-[#263238] font-semibold">
                        Price Range: ₹{prediction.minLow} - ₹{prediction.minHigh}/quintal
                      </p>
                    </div>
                  </div>

                  {/* Price Chart - Current Year */}
                  <div className="bg-white border border-[#E0E0E0] rounded-xl p-6">
                    <h4 className="text-lg font-semibold text-[#263238] mb-4">
                      Price Forecast - {prediction.year}
                    </h4>
                    <div className="h-80">
                      <Line
                        data={{
                          labels: prediction.monthsLabels,
                          datasets: [
                            {
                              label: 'Max Price (₹/quintal)',
                              data: prediction.mspYear,
                              borderColor: '#1565C0',
                              backgroundColor: 'rgba(21, 101, 192, 0.1)',
                              fill: true,
                              tension: 0.4,
                              pointRadius: 4,
                              pointHoverRadius: 6,
                              pointBackgroundColor: '#1565C0',
                              pointBorderColor: '#ffffff',
                              pointBorderWidth: 2,
                            },
                            {
                              label: 'Min Price (₹/quintal)',
                              data: prediction.minPriceYear,
                              borderColor: '#26A69A',
                              backgroundColor: 'rgba(38, 166, 154, 0.1)',
                              fill: true,
                              tension: 0.4,
                              pointRadius: 4,
                              pointHoverRadius: 6,
                              pointBackgroundColor: '#26A69A',
                              pointBorderColor: '#ffffff',
                              pointBorderWidth: 2,
                            },
                          ],
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              position: 'top' as const,
                              labels: {
                                usePointStyle: true,
                                padding: 15,
                                font: {
                                  size: 12,
                                  weight: '500',
                                },
                              },
                            },
                            tooltip: {
                              mode: 'index' as const,
                              intersect: false,
                              backgroundColor: 'rgba(255, 255, 255, 0.95)',
                              titleColor: '#263238',
                              bodyColor: '#455A64',
                              borderColor: '#E0E0E0',
                              borderWidth: 1,
                              padding: 12,
                              displayColors: true,
                              callbacks: {
                                label: function(context) {
                                  return `${context.dataset.label}: ₹${context.parsed.y.toLocaleString('en-IN')}`;
                                },
                              },
                            },
                          },
                          scales: {
                            x: {
                              grid: {
                                display: false,
                              },
                              ticks: {
                                font: {
                                  size: 11,
                                },
                                color: '#78909C',
                              },
                            },
                            y: {
                              beginAtZero: false,
                              grid: {
                                color: 'rgba(207, 216, 220, 0.3)',
                              },
                              ticks: {
                                font: {
                                  size: 11,
                                },
                                color: '#78909C',
                                callback: function(value) {
                                  return '₹' + value.toLocaleString('en-IN');
                                },
                              },
                            },
                          },
                          interaction: {
                            mode: 'nearest' as const,
                            axis: 'x' as const,
                            intersect: false,
                          },
                        }}
                      />
                    </div>
                  </div>

                  {/* Price Chart - Next Year */}
                  <div className="bg-white border border-[#E0E0E0] rounded-xl p-6">
                    <h4 className="text-lg font-semibold text-[#263238] mb-4">
                      Price Forecast - {prediction.nextYear}
                    </h4>
                    <div className="h-80">
                      <Line
                        data={{
                          labels: prediction.monthsLabels,
                          datasets: [
                            {
                              label: 'Max Price (₹/quintal)',
                              data: prediction.mspNextYear,
                              borderColor: '#1565C0',
                              backgroundColor: 'rgba(21, 101, 192, 0.1)',
                              fill: true,
                              tension: 0.4,
                              pointRadius: 4,
                              pointHoverRadius: 6,
                              pointBackgroundColor: '#1565C0',
                              pointBorderColor: '#ffffff',
                              pointBorderWidth: 2,
                            },
                            {
                              label: 'Min Price (₹/quintal)',
                              data: prediction.minPriceNextYear,
                              borderColor: '#26A69A',
                              backgroundColor: 'rgba(38, 166, 154, 0.1)',
                              fill: true,
                              tension: 0.4,
                              pointRadius: 4,
                              pointHoverRadius: 6,
                              pointBackgroundColor: '#26A69A',
                              pointBorderColor: '#ffffff',
                              pointBorderWidth: 2,
                            },
                          ],
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              position: 'top' as const,
                              labels: {
                                usePointStyle: true,
                                padding: 15,
                                font: {
                                  size: 12,
                                  weight: '500',
                                },
                              },
                            },
                            tooltip: {
                              mode: 'index' as const,
                              intersect: false,
                              backgroundColor: 'rgba(255, 255, 255, 0.95)',
                              titleColor: '#263238',
                              bodyColor: '#455A64',
                              borderColor: '#E0E0E0',
                              borderWidth: 1,
                              padding: 12,
                              displayColors: true,
                              callbacks: {
                                label: function(context) {
                                  return `${context.dataset.label}: ₹${context.parsed.y.toLocaleString('en-IN')}`;
                                },
                              },
                            },
                          },
                          scales: {
                            x: {
                              grid: {
                                display: false,
                              },
                              ticks: {
                                font: {
                                  size: 11,
                                },
                                color: '#78909C',
                              },
                            },
                            y: {
                              beginAtZero: false,
                              grid: {
                                color: 'rgba(207, 216, 220, 0.3)',
                              },
                              ticks: {
                                font: {
                                  size: 11,
                                },
                                color: '#78909C',
                                callback: function(value) {
                                  return '₹' + value.toLocaleString('en-IN');
                                },
                              },
                            },
                          },
                          interaction: {
                            mode: 'nearest' as const,
                            axis: 'x' as const,
                            intersect: false,
                          },
                        }}
                      />
                    </div>
                  </div>

                  <div className="bg-[#E8F5E9] border border-[#43A047]/30 rounded-lg p-4">
                    <p className="text-sm text-[#263238]">
                      <strong>Note:</strong> Predictions are based on historical data and rainfall patterns. 
                      Actual prices may vary due to market conditions, demand, and unexpected weather changes.
                    </p>
                  </div>

                  <div className="flex space-x-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setPrediction(null);
                        setError(null);
                      }}
                      className="flex-1 bg-[#F4F8FB] hover:bg-[#CFD8DC] text-[#263238] py-3 px-4 rounded-lg font-medium transition-colors"
                    >
                      New Prediction
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setShowModal(false);
                        setPrediction(null);
                        setError(null);
                      }}
                      className="flex-1 bg-[#1565C0] hover:bg-[#0D47A1] text-white py-3 px-4 rounded-lg font-medium transition-colors"
                    >
                      Close
                    </motion.button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
};

export default PricePrediction;

