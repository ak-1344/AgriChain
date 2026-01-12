import axios from 'axios';
import { Company, Crop, Sale, Weather, Wallet, Message, Bid, Order, Profile } from '../types';

// Use environment variables for API URLs
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const API1_URL = import.meta.env.VITE_ML_API_URL || 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('agricchain_token');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

export const farmerService = {
  async searchCompanies(location?: { lat: number; lng: number }, city?: string): Promise<Company[]> {
    try {
      const params = new URLSearchParams();
      if (location) {
        params.append('lat', location.lat.toString());
        params.append('lng', location.lng.toString());
      }
      if (city) params.append('city', city); // Add city to params

      const response = await axios.get(`${API_URL}/companies/search?${params}`, {
        headers: getAuthHeaders()
      });

      if (Array.isArray(response.data)) {
        return response.data;
      } else {
        throw new Error('Invalid response format from server');
      }
    } catch (error: any) {
      throw error;
    }
  },

  async addCrop(cropData: Omit<Crop, '_id' | 'createdAt' | 'updatedAt'>): Promise<Crop> {
    try {
      const response = await axios.post(`${API_URL}/crops/add`, cropData, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error in addCrop service:', error.response?.data || error.message);
      throw error;
    }
  },

  async updateCrop(cropId: string, cropData: Partial<Crop>): Promise<Crop> {
    const response = await axios.put(`${API_URL}/crops/${cropId}`, cropData, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async deleteCrop(cropId: string): Promise<void> {
    await axios.delete(`${API_URL}/crops/${cropId}`, {
      headers: getAuthHeaders()
    });
  },

  async getFarmerCrops(farmerId: string): Promise<Crop[]> {
    const response = await axios.get(`${API_URL}/crops/farmer/${farmerId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async sendSaleRequest(companyId: string, cropId: string, quantity: number, farmerName: string, message: string): Promise<void> {
    try {
      console.log('farmerService: Sending sale request to backend:', {
        companyId,
        cropId,
        quantity,
        farmerName,
        message
      });
      await axios.post(`${API_URL}/sales/send-sale-request`, {
        companyId,
        cropId,
        quantity,
        farmerName,
        message
      }, {
        headers: getAuthHeaders()
      });
      console.log('farmerService: Sale request successfully sent to backend.');
    } catch (error: any) {
      console.error("Error sending sale request from farmerService:", error);
      throw error;
    }
  },

  async getFarmerSales(farmerId: string): Promise<Sale[]> {
    const response = await axios.get(`${API_URL}/sales/farmer/${farmerId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async getWeather(lat: number, lng: number): Promise<Weather> {
    try {
      // Use reverse geocoding to get location name (using free Nominatim API)
      const geoResponse = await axios.get(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`, {
        headers: {
          'User-Agent': 'AgriChain-App' // Required by Nominatim
        }
      });

      let locationName = 'Unknown Location';
      if (geoResponse.data && geoResponse.data.address) {
        const addr = geoResponse.data.address;
        // Build location string from address components
        const parts = [];
        if (addr.city || addr.town || addr.village) parts.push(addr.city || addr.town || addr.village);
        if (addr.state) parts.push(addr.state);
        if (addr.country) parts.push(addr.country);
        locationName = parts.join(', ') || geoResponse.data.display_name || 'Unknown Location';
      }

      // For now, return mock weather with real location
      // In production, integrate OpenWeatherMap API for actual weather data
      const mockWeather: Weather = {
        temperature: 25,
        condition: 'Sunny',
        location: locationName,
        humidity: 60,
        windSpeed: 10
      };
      return mockWeather;
    } catch (error) {
      console.error('Error fetching location:', error);
      // Fallback to coordinates if reverse geocoding fails
      return {
        temperature: 25,
        condition: 'Sunny',
        location: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        humidity: 60,
        windSpeed: 10
      };
    }
    
    // Uncomment below for real weather API (requires API key)
    // const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';
    // const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric`);
    // return {
    //   temperature: response.data.main.temp,
    //   condition: response.data.weather[0].main,
    //   location: locationName,
    //   humidity: response.data.main.humidity,
    //   windSpeed: response.data.wind.speed
    // };
  },

  async getWalletBalance(farmerId: string): Promise<Wallet> {
    try {
      const response = await axios.get(`${API_URL}/wallet/${farmerId}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching wallet:', error);
      // Return default wallet on error
      return {
        balance: 0,
        currency: 'INR',
        transactions: []
      };
    }
  },

  async getWallet(farmerId: string): Promise<Wallet> {
    return this.getWalletBalance(farmerId);
  },

  async withdrawFunds(farmerId: string, amount: number): Promise<void> {
    // Mock withdraw - in production, call actual API
    return new Promise((resolve) => {
      setTimeout(() => resolve(), 1000);
    });
  },

  async getMessages(farmerId: string): Promise<Message[]> {
    // Mock messages
    const mockMessages: Message[] = [
      { id: '1', title: 'New Bid Received', content: 'Company ABC bid on your rice crop.', type: 'notification', timestamp: '2024-10-02T10:00:00Z', read: false },
      { id: '2', title: 'Payment Processed', content: 'Your payment for order #123 has been processed.', type: 'alert', timestamp: '2024-10-01T15:30:00Z', read: true }
    ];
    return mockMessages;
  },

  async getBids(farmerId: string): Promise<Bid[]> {
    try {
      const response = await axios.get(`${API_URL}/bids/farmer/${farmerId}`, {
        headers: getAuthHeaders()
      });
      // Transform backend bid format to frontend Bid type
      return response.data.map((bid: any) => ({
        id: bid._id || bid.id,
        cropId: bid.cropId,
        cropName: bid.cropName,
        companyId: bid.companyId,
        companyName: bid.companyName,
        farmerId: bid.farmerId,
        farmerName: bid.farmerName,
        offeredPrice: bid.offeredPrice,
        quantity: bid.quantity,
        totalPrice: bid.totalPrice,
        status: bid.status === 'pending' ? 'active' : bid.status,
        message: bid.message,
        expiryDate: bid.expiryDate,
        createdAt: bid.createdAt,
        updatedAt: bid.updatedAt,
        // Calculate time remaining if expiryDate exists
        timeRemaining: bid.expiryDate 
          ? Math.max(0, Math.floor((new Date(bid.expiryDate).getTime() - Date.now()) / 1000))
          : 86400 // Default 24 hours
      }));
    } catch (error: any) {
      console.error('Error fetching bids:', error);
      // Return empty array on error instead of throwing
      return [];
    }
  },

  async predictPrice(data: { commodityname: string; month: number; year: number; average_rain_fall: number }): Promise<any> {
    try {
      // Call Node.js backend which will proxy to Flask
      const response = await axios.post(`${API1_URL}/predict`, data, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error predicting price:', error);
      throw error;
    }
  },

  async getOrders(farmerId: string): Promise<Order[]> {
    // Mock orders
    const mockOrders: Order[] = [
      { id: '1', cropId: 'crop1', cropName: 'Wheat', buyerId: 'buyer1', buyerName: 'AgriCorp', price: 2000, quantity: 100, status: 'delivered', createdAt: '2024-09-15T10:00:00Z', invoiceUrl: 'https://example.com/invoice1.pdf' },
      { id: '2', cropId: 'crop2', cropName: 'Rice', buyerId: 'buyer2', buyerName: 'FarmFresh', price: 1500, quantity: 50, status: 'shipped', createdAt: '2024-09-20T14:00:00Z' }
    ];
    return mockOrders;
  },

  async getProfile(farmerId: string): Promise<Profile> {
    // Mock profile
    const mockProfile: Profile = {
      id: farmerId,
      name: 'Pulkit Sharma',
      photo: 'https://example.com/photo.jpg',
      location: 'Delhi, India',
      farmArea: 5,
      cropTypes: ['Wheat', 'Rice', 'Maize'],
      certifications: ['Organic Certified'],
      rating: 4.5,
      reviews: 12
    };
    return mockProfile;
  },

  async updateProfile(farmerId: string, profileData: Partial<Profile>): Promise<Profile> {
    // Mock update
    const currentProfile = await this.getProfile(farmerId);
    return { ...currentProfile, ...profileData };
  }
};
