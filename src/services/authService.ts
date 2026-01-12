import axios from 'axios';
import { User } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface LoginResponse {
  user: User;
  token: string;
}

export const authService = {
  async login(email: string, password: string, role: 'company' | 'farmer'): Promise<LoginResponse> {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email,
      password,
      role
    });
    return response.data;
  },

  async register(userData: {
    email: string;
    password: string;
    name: string;
    role: 'company' | 'farmer';
    [key: string]: any;
  }): Promise<LoginResponse> {
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    return response.data;
  }
};