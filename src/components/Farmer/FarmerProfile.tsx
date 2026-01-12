import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, MapPin, Star, Edit, MessageSquare, LogOut, Globe, Camera } from 'lucide-react';
import { Profile } from '../../types';
import { farmerService } from '../../services/farmerService';
import { useAuth } from '../../contexts/AuthContext';

interface FarmerProfileProps {
  language: 'en' | 'hi';
  onLanguageSwitch: () => void;
}

const FarmerProfile: React.FC<FarmerProfileProps> = ({ language, onLanguageSwitch }) => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Profile>>({});

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        try {
          const profileData = await farmerService.getProfile(user.id);
          setProfile(profileData);
          setEditForm(profileData);
        } catch (error) {
          console.error('Error fetching profile:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (user && profile) {
      try {
        const updatedProfile = await farmerService.updateProfile(user.id, editForm);
        setProfile(updatedProfile);
        setEditing(false);
      } catch (error) {
        console.error('Error updating profile:', error);
      }
    }
  };

  const handleWhatsAppEdit = () => {
    const message = `Hi, I need to edit my profile. Current details: Name: ${profile?.name}, Location: ${profile?.location}, Farm Area: ${profile?.farmArea} acres, Crop Types: ${profile?.cropTypes.join(', ')}, Certifications: ${profile?.certifications.join(', ')}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const translations = {
    en: {
      profile: 'Profile',
      editProfile: 'Edit Profile',
      save: 'Save',
      cancel: 'Cancel',
      name: 'Name',
      location: 'Location',
      farmArea: 'Farm Area (acres)',
      cropTypes: 'Crop Types',
      certifications: 'Certifications',
      rating: 'Rating',
      reviews: 'Reviews',
      editViaWhatsApp: 'Edit via WhatsApp',
      switchToHindi: 'हिंदी',
      switchToEnglish: 'English',
      logout: 'Logout',
      loading: 'Loading profile...'
    },
    hi: {
      profile: 'प्रोफ़ाइल',
      editProfile: 'प्रोफ़ाइल संपादित करें',
      save: 'सेव करें',
      cancel: 'रद्द करें',
      name: 'नाम',
      location: 'स्थान',
      farmArea: 'खेत का क्षेत्र (एकड़)',
      cropTypes: 'फसल प्रकार',
      certifications: 'प्रमाणपत्र',
      rating: 'रेटिंग',
      reviews: 'समीक्षाएं',
      editViaWhatsApp: 'WhatsApp के माध्यम से संपादित करें',
      switchToHindi: 'हिंदी',
      switchToEnglish: 'English',
      logout: 'लॉगआउट',
      loading: 'प्रोफ़ाइल लोड हो रहा है...'
    }
  };

  const t = translations[language];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-farmer-bg">
        <p className="text-farmer-brown">{t.loading}</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-farmer-bg">
        <p className="text-farmer-text">Profile not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-farmer-bg p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <h1 className="text-3xl font-bold text-farmer-text">{t.profile}</h1>
          <div className="flex items-center space-x-4">
            <button
              onClick={onLanguageSwitch}
              className="px-3 py-1 bg-farmer-primary/20 text-farmer-text rounded-lg hover:bg-farmer-primary/30"
            >
              {language === 'en' ? t.switchToHindi : t.switchToEnglish}
            </button>
            <button
              onClick={logout}
              className="px-4 py-2 bg-farmer-error text-white rounded-lg hover:bg-farmer-error/80 flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.logout}</span>
            </button>
          </div>
        </motion.div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-farmer-gray-divider rounded-xl p-6 mb-6 shadow-sm"
        >
          <div className="flex items-start space-x-6">
            {/* Photo */}
            <div className="relative">
              <img
                src={profile.photo || 'https://via.placeholder.com/150'}
                alt="Farmer Photo"
                className="w-32 h-32 rounded-full object-cover border-4 border-farmer-primary"
              />
              {editing && (
                <button className="absolute bottom-0 right-0 bg-farmer-primary p-2 rounded-full">
                  <Camera className="h-4 w-4 text-white" />
                </button>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-farmer-text">{profile.name}</h2>
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-farmer-yellow fill-current" />
                  <span className="text-farmer-text">{profile.rating} ({profile.reviews} {t.reviews})</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="flex items-center text-farmer-brown">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span>{profile.location}</span>
                </div>
                <div className="text-farmer-brown">
                  <strong>{t.farmArea}:</strong> {profile.farmArea} acres
                </div>
                <div className="text-farmer-brown">
                  <strong>{t.cropTypes}:</strong> {profile.cropTypes.join(', ')}
                </div>
                <div className="text-farmer-brown">
                  <strong>{t.certifications}:</strong> {profile.certifications.join(', ')}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4">
                <button
                  onClick={() => setEditing(!editing)}
                  className="px-4 py-2 bg-farmer-primary text-white rounded-lg hover:bg-farmer-primary/80 flex items-center space-x-2"
                >
                  <Edit className="h-4 w-4" />
                  <span>{editing ? t.cancel : t.editProfile}</span>
                </button>
                <button
                  onClick={handleWhatsAppEdit}
                  className="px-4 py-2 bg-farmer-accent text-white rounded-lg hover:bg-farmer-accent/80 flex items-center space-x-2"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>{t.editViaWhatsApp}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Edit Form */}
        {editing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-farmer-gray-divider rounded-xl p-6 mb-6 shadow-sm"
          >
            <h3 className="text-xl font-semibold text-farmer-text mb-4">{t.editProfile}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-farmer-brown mb-2">{t.name}</label>
                <input
                  type="text"
                  value={editForm.name || ''}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full p-2 bg-white border border-farmer-gray-divider rounded text-farmer-text"
                />
              </div>
              <div>
                <label className="block text-farmer-brown mb-2">{t.location}</label>
                <input
                  type="text"
                  value={editForm.location || ''}
                  onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                  className="w-full p-2 bg-white border border-farmer-gray-divider rounded text-farmer-text"
                />
              </div>
              <div>
                <label className="block text-farmer-brown mb-2">{t.farmArea}</label>
                <input
                  type="number"
                  value={editForm.farmArea || ''}
                  onChange={(e) => setEditForm({ ...editForm, farmArea: Number(e.target.value) })}
                  className="w-full p-2 bg-white border border-farmer-gray-divider rounded text-farmer-text"
                />
              </div>
              <div>
                <label className="block text-farmer-brown mb-2">{t.cropTypes}</label>
                <input
                  type="text"
                  value={editForm.cropTypes?.join(', ') || ''}
                  onChange={(e) => setEditForm({ ...editForm, cropTypes: e.target.value.split(', ') })}
                  className="w-full p-2 bg-white border border-farmer-gray-divider rounded text-farmer-text"
                  placeholder="e.g., Wheat, Rice, Maize"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-farmer-brown mb-2">{t.certifications}</label>
                <input
                  type="text"
                  value={editForm.certifications?.join(', ') || ''}
                  onChange={(e) => setEditForm({ ...editForm, certifications: e.target.value.split(', ') })}
                  className="w-full p-2 bg-white border border-farmer-gray-divider rounded text-farmer-text"
                  placeholder="e.g., Organic Certified, Fair Trade"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-4 mt-6">
              <button
                onClick={() => setEditing(false)}
                className="px-4 py-2 bg-farmer-draft text-farmer-text rounded-lg hover:bg-farmer-draft/80"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-farmer-primary text-white rounded-lg hover:bg-farmer-primary/80"
              >
                {t.save}
              </button>
            </div>
          </motion.div>
        )}

        {/* Mini Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white border border-farmer-gray-divider rounded-xl p-6 shadow-sm"
        >
          <h3 className="text-xl font-semibold text-farmer-text mb-4 flex items-center">
            <MapPin className="h-6 w-6 mr-2 text-farmer-primary" />
            Farm Location
          </h3>
          <div className="aspect-video bg-farmer-bg rounded-lg overflow-hidden">
            {/* Placeholder for mini-map. Replace with actual map integration */}
            <iframe
              src={`https://www.google.com/maps/embed/v1/place?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY'}&q=${encodeURIComponent(profile.location)}`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Farm Location Map"
            ></iframe>
          </div>
          <p className="text-farmer-brown text-sm mt-2">
            Note: Replace YOUR_API_KEY with a valid Google Maps API key for the map to display properly.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default FarmerProfile;
