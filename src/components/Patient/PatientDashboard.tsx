import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Search, AlertTriangle, FileText, Heart, Building2, Activity, Stethoscope } from 'lucide-react';
import HospitalSearch from './HospitalSearch';
import ReportAnalyzer from './ReportAnalyzer';
import SOSButton from './SOSButton';

const PatientDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'search' | 'analyze' | 'sos'>('search');

  const tabs = [
    { id: 'search', label: 'Find Hospitals', icon: Search },
    { id: 'analyze', label: 'Analyze Report', icon: FileText },
    { id: 'sos', label: 'Emergency SOS', icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#161616] to-[#1a1a1a] p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-[#F2F1ED] mb-2">Patient Dashboard</h1>
          <p className="text-[#838F6F]">Access healthcare services and emergency support</p>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[#161616]/60 backdrop-blur-md border border-[#710014]/30 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#838F6F] text-sm">Nearby Hospitals</p>
                <p className="text-2xl font-bold text-[#F2F1ED]">--</p>
              </div>
              <div className="bg-[#710014]/20 p-3 rounded-lg">
                <Building2 className="h-6 w-6 text-[#710014]" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#161616]/60 backdrop-blur-md border border-[#838F6F]/30 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#838F6F] text-sm">Reports Analyzed</p>
                <p className="text-2xl font-bold text-[#F2F1ED]">0</p>
              </div>
              <div className="bg-[#838F6F]/20 p-3 rounded-lg">
                <FileText className="h-6 w-6 text-[#838F6F]" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[#161616]/60 backdrop-blur-md border border-red-500/30 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
