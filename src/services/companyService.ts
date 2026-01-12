import axios from 'axios';
import { Crop, Bid, ProcurementOrder, SavedSearch, FarmerProfile, PriceHistory, NegotiationChat, AutoBidTemplate } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('agricchain_token');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

export const companyService = {
  // Marketplace - Get all available crops
  async getAllCrops(filters?: {
    cropName?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minQuantity?: number;
    city?: string;
  }): Promise<Crop[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.cropName) params.append('cropName', filters.cropName);
      if (filters?.category) params.append('category', filters.category);
      if (filters?.minPrice) params.append('minPrice', filters.minPrice.toString());
      if (filters?.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
      if (filters?.minQuantity) params.append('minQuantity', filters.minQuantity.toString());
      if (filters?.city) params.append('city', filters.city);

      const response = await axios.get(`${API_URL}/crops/marketplace?${params}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  // Get crop by ID with full details
  async getCropById(cropId: string): Promise<Crop> {
    const response = await axios.get(`${API_URL}/crops/detail/${cropId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Get farmer profile
  async getFarmerProfile(farmerId: string): Promise<FarmerProfile> {
    const response = await axios.get(`${API_URL}/farmers/${farmerId}/profile`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Get price history for a crop
  async getPriceHistory(cropId: string): Promise<PriceHistory[]> {
    const response = await axios.get(`${API_URL}/crops/${cropId}/price-history`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Bids Management
  async createBid(bidData: {
    cropId: string;
    offeredPrice: number;
    quantity: number;
    message?: string;
    expiryDate?: string;
  }): Promise<Bid> {
    const response = await axios.post(`${API_URL}/bids`, bidData, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async getMyBids(companyId: string): Promise<Bid[]> {
    const response = await axios.get(`${API_URL}/bids/company/${companyId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async updateBid(bidId: string, updates: {
    offeredPrice?: number;
    quantity?: number;
    message?: string;
    expiryDate?: string;
  }): Promise<Bid> {
    const response = await axios.put(`${API_URL}/bids/${bidId}`, updates, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async withdrawBid(bidId: string): Promise<void> {
    await axios.delete(`${API_URL}/bids/${bidId}`, {
      headers: getAuthHeaders()
    });
  },

  async getBidHistory(companyId: string): Promise<Bid[]> {
    const response = await axios.get(`${API_URL}/bids/company/${companyId}/history`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Auto-bid Templates
  async getAutoBidTemplates(companyId: string): Promise<AutoBidTemplate[]> {
    const response = await axios.get(`${API_URL}/auto-bids/company/${companyId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async createAutoBidTemplate(template: Omit<AutoBidTemplate, '_id' | 'id' | 'createdAt' | 'updatedAt'>): Promise<AutoBidTemplate> {
    const response = await axios.post(`${API_URL}/auto-bids`, template, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async updateAutoBidTemplate(templateId: string, updates: Partial<AutoBidTemplate>): Promise<AutoBidTemplate> {
    const response = await axios.put(`${API_URL}/auto-bids/${templateId}`, updates, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async deleteAutoBidTemplate(templateId: string): Promise<void> {
    await axios.delete(`${API_URL}/auto-bids/${templateId}`, {
      headers: getAuthHeaders()
    });
  },

  // Procurement Orders
  async createPO(poData: Omit<ProcurementOrder, '_id' | 'id' | 'poNumber' | 'status' | 'approvalWorkflow' | 'createdAt' | 'updatedAt'>): Promise<ProcurementOrder> {
    const response = await axios.post(`${API_URL}/procurement-orders`, poData, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async getMyPOs(companyId: string): Promise<ProcurementOrder[]> {
    const response = await axios.get(`${API_URL}/procurement-orders/company/${companyId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async getPOById(poId: string): Promise<ProcurementOrder> {
    const response = await axios.get(`${API_URL}/procurement-orders/${poId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async updatePO(poId: string, updates: Partial<ProcurementOrder>): Promise<ProcurementOrder> {
    const response = await axios.put(`${API_URL}/procurement-orders/${poId}`, updates, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async approvePO(poId: string, approvalLevel: number, comments?: string): Promise<ProcurementOrder> {
    const response = await axios.post(`${API_URL}/procurement-orders/${poId}/approve`, {
      approvalLevel,
      comments
    }, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async rejectPO(poId: string, approvalLevel: number, comments: string): Promise<ProcurementOrder> {
    const response = await axios.post(`${API_URL}/procurement-orders/${poId}/reject`, {
      approvalLevel,
      comments
    }, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Saved Searches & Alerts
  async getSavedSearches(companyId: string): Promise<SavedSearch[]> {
    const response = await axios.get(`${API_URL}/saved-searches/company/${companyId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async createSavedSearch(searchData: Omit<SavedSearch, '_id' | 'id' | 'lastRun' | 'matchCount' | 'createdAt' | 'updatedAt'>): Promise<SavedSearch> {
    const response = await axios.post(`${API_URL}/saved-searches`, searchData, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async updateSavedSearch(searchId: string, updates: Partial<SavedSearch>): Promise<SavedSearch> {
    const response = await axios.put(`${API_URL}/saved-searches/${searchId}`, updates, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async deleteSavedSearch(searchId: string): Promise<void> {
    await axios.delete(`${API_URL}/saved-searches/${searchId}`, {
      headers: getAuthHeaders()
    });
  },

  async runSavedSearch(searchId: string): Promise<Crop[]> {
    const response = await axios.post(`${API_URL}/saved-searches/${searchId}/run`, {}, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Negotiation Chat
  async getNegotiationChat(bidId: string): Promise<NegotiationChat> {
    const response = await axios.get(`${API_URL}/negotiations/bid/${bidId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async sendChatMessage(bidId: string, message: string): Promise<NegotiationChat> {
    const response = await axios.post(`${API_URL}/negotiations/bid/${bidId}/message`, {
      message
    }, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Buy Now - Direct purchase without bidding
  async buyNow(cropId: string, quantity: number, deliveryAddress: string): Promise<ProcurementOrder> {
    const response = await axios.post(`${API_URL}/crops/${cropId}/buy-now`, {
      quantity,
      deliveryAddress
    }, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Request Sample
  async requestSample(cropId: string, message?: string): Promise<void> {
    await axios.post(`${API_URL}/crops/${cropId}/request-sample`, {
      message
    }, {
      headers: getAuthHeaders()
    });
  },

  // Payment Methods
  async createPaymentOrder(amount: number, orderId?: string, description?: string): Promise<any> {
    const response = await axios.post(`${API_URL}/payments/create-order`, {
      amount,
      orderId,
      description
    }, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async verifyPayment(paymentData: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    orderId?: string;
  }): Promise<any> {
    const response = await axios.post(`${API_URL}/payments/verify`, paymentData, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  async getPaymentHistory(companyId: string): Promise<any[]> {
    const response = await axios.get(`${API_URL}/payments/history/${companyId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },
};

