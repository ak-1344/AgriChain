export interface User {
  id: string;
  email: string;
  role: 'company' | 'farmer';
  name: string;
  token?: string;
}

export interface Company {
  _id?: string; // MongoDB _id
  name: string;
  address: string;
  phone: string;
  email: string;
  location: { // GeoJSON Point structure
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  } | null;
  createdAt?: string;
  updatedAt?: string;
  userId: string; // Link to the company user's ID
}

export interface Crop {
  _id?: string; // MongoDB _id
  farmerId: string;
  farmerName?: string;
  name: string;
  quantity: number;
  pricePerUnit: number;
  unit: string; // e.g., kg, tons
  description: string;
  images?: string[]; // Image URLs
  location: { // GeoJSON Point structure
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  harvestDate: string;
  expiryDate?: string;
  status: 'available' | 'sold' | 'expired';
  createdAt: string;
  updatedAt: string;
  qualityCertificates?: QualityCertificate[];
  category?: string; // e.g., 'Grain', 'Vegetable', 'Fruit'
}

export interface QualityCertificate {
  id: string;
  type: 'Organic' | 'ISO' | 'GMP' | 'FSSAI' | 'Other';
  certificateNumber: string;
  issuedBy: string;
  issueDate: string;
  expiryDate?: string;
  documentUrl?: string;
}

export interface PriceHistory {
  date: string;
  price: number;
}

export interface FarmerProfile {
  id: string;
  name: string;
  photo?: string;
  location: string;
  farmArea: number;
  cropTypes: string[];
  certifications: string[];
  rating: number;
  reviews: number;
  phone?: string;
  email?: string;
}

export interface Sale {
  _id?: string; // MongoDB _id
  cropId: string;
  farmerId: string;
  companyId: string;
  quantity: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  createdAt: string;
  updatedAt: string;
  companyResponses: CompanyResponse[];
}

export interface CompanyResponse {
  companyId: string;
  status: 'pending' | 'accepted' | 'denied';
  responseMessage: string | null;
  respondedAt: string;
}

export interface ChatMessage {
  id: string;
  message: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

export interface Weather {
  temperature: number;
  condition: string;
  location: string;
  humidity: number;
  windSpeed: number;
}

export interface Wallet {
  balance: number;
  currency: string;
  transactions: Transaction[];
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface Message {
  id: string;
  title: string;
  content: string;
  type: 'alert' | 'notification' | 'message';
  timestamp: string;
  read: boolean;
}

export interface Bid {
  _id?: string; // MongoDB _id
  id?: string; // For backward compatibility
  cropId: string;
  cropName?: string;
  companyId: string;
  companyName?: string;
  farmerId?: string;
  farmerName?: string;
  offeredPrice: number;
  quantity: number;
  totalPrice?: number;
  timeRemaining?: number; // in seconds (optional for active bids)
  expiryDate?: string; // Bid expiry date
  status: 'pending' | 'active' | 'accepted' | 'rejected' | 'expired' | 'withdrawn';
  message?: string;
  createdAt: string;
  updatedAt: string;
  respondedAt?: string;
}

export interface AutoBidTemplate {
  _id?: string;
  id?: string;
  companyId: string;
  name: string;
  cropName?: string; // Optional filter by crop name
  maxPrice: number;
  minQuantity?: number;
  maxQuantity?: number;
  autoIncrease?: boolean; // Auto-increase bid if outbid
  maxBidIncrease?: number; // Maximum amount to auto-increase by
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NegotiationChat {
  _id?: string;
  id?: string;
  bidId: string;
  participants: {
    companyId: string;
    farmerId: string;
  };
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  cropId: string;
  cropName: string;
  buyerId: string;
  buyerName: string;
  price: number;
  quantity: number;
  status: 'sold' | 'verified' | 'payment_pending' | 'shipped' | 'delivered';
  createdAt: string;
  invoiceUrl?: string;
}

export interface ProcurementOrder {
  _id?: string;
  id?: string;
  poNumber: string; // Purchase Order Number
  companyId: string;
  companyName?: string;
  cropId: string;
  cropName?: string;
  farmerId: string;
  farmerName?: string;
  bidId?: string; // Link to accepted bid if applicable
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  deliveryAddress: string;
  deliveryDate: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'sent' | 'acknowledged' | 'in_transit' | 'delivered' | 'completed' | 'cancelled';
  paymentStatus?: 'pending' | 'paid' | 'failed';
  paymentId?: string;
  paidAt?: string;
  approvalWorkflow: ApprovalStep[];
  currentApprovalLevel?: number;
  trackingNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface ApprovalStep {
  level: number;
  approverId: string;
  approverName: string;
  status: 'pending' | 'approved' | 'rejected';
  comments?: string;
  approvedAt?: string;
  required: boolean;
}

export interface SavedSearch {
  _id?: string;
  id?: string;
  companyId: string;
  name: string;
  filters: {
    cropName?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minQuantity?: number;
    location?: {
      city?: string;
      coordinates?: [number, number];
      maxDistance?: number;
    };
  };
  alertEnabled: boolean;
  alertFrequency?: 'daily' | 'weekly' | 'realtime';
  lastRun?: string;
  matchCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  name: string;
  photo?: string;
  location: string;
  farmArea: number;
  cropTypes: string[];
  certifications: string[];
  rating: number;
  reviews: number;
}

export interface ReportAnalysis {
  patientName: string;
  summary: string;
  importantTopics: string[];
  recommendations: string[];
  urgency: 'low' | 'medium' | 'high' | 'critical';
  bloodTestResults?: {
    bloodType?: string;
    hemoglobin?: number;
    whiteBloodCells?: number;
    platelets?: number;
  };
}

// Remove patient-related types that are no longer needed
// Keep existing types that might still be used
