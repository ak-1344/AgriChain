import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Building2, User, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'company' | 'farmer'>('company');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(email, password, role);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8FB] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white border border-[#E0E0E0] rounded-2xl p-8 shadow-lg">
          <motion.div 
            className="text-center mb-8"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
          >
            <div className="bg-gradient-to-r from-[#1565C0] to-[#26A69A] p-3 rounded-2xl inline-block mb-4">
              <Heart className="h-12 w-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-[#263238] mb-2">AgriChain</h1>
            <p className="text-[#455A64] text-sm">Smart Crop Marketplace & Supply Chain Platform</p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-3 mb-6">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setRole('company')}
                className={`p-4 rounded-xl border transition-all ${
                  role === 'company'
                    ? 'bg-[#1565C0] border-[#1565C0] text-white'
                    : 'bg-white border-[#CFD8DC] text-[#455A64] hover:border-[#26A69A]'
                }`}
              >
                <Building2 className="h-6 w-6 mx-auto mb-2" />
                <span className="text-sm font-medium">Company</span>
              </motion.button>
              
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setRole('farmer')}
                className={`p-4 rounded-xl border transition-all ${
                  role === 'farmer'
                    ? 'bg-[#1565C0] border-[#1565C0] text-white'
                    : 'bg-white border-[#CFD8DC] text-[#455A64] hover:border-[#26A69A]'
                }`}
              >
                <User className="h-6 w-6 mx-auto mb-2" />
                <span className="text-sm font-medium">Farmer</span>
              </motion.button>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#263238] mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-[#F4F8FB] border border-[#CFD8DC] rounded-xl text-[#263238] placeholder-[#78909C] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20 transition-all"
                placeholder="Enter your email"
                required
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#263238] mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F4F8FB] border border-[#CFD8DC] rounded-xl text-[#263238] placeholder-[#78909C] focus:outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/20 transition-all pr-12"
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#78909C] hover:text-[#263238] transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-[#FFEBEE] border border-[#E53935]/30 rounded-lg p-3"
              >
                <p className="text-[#E53935] text-sm">{error}</p>
              </motion.div>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              className="w-full bg-[#1565C0] hover:bg-[#0D47A1] text-white py-3 px-4 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span className="ml-2">Signing In...</span>
                </div>
              ) : (
                `Sign In as ${role === 'company' ? 'Company' : 'Farmer'}`
              )}
            </motion.button>
          </form>

          <div className="mt-6 text-center space-y-3">
            <p className="text-[#455A64] text-sm">
              Demo Credentials: company@test.com / farmer@test.com (password: demo123)
            </p>
            <p className="text-[#455A64] text-sm">
              Don't have an account?{' '}
              <a href="/signup" className="text-[#1565C0] hover:text-[#26A69A] transition-colors font-medium">
                Sign Up
              </a>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginForm;