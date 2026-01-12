# 🌾 AgriChain - Agricultural Marketplace Platform

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/python-%3E%3D3.8-blue)](https://www.python.org/)
[![React](https://img.shields.io/badge/react-18.3-61dafb)](https://reactjs.org/)

> **AgriChain** is a comprehensive agricultural marketplace platform connecting farmers directly with businesses, featuring AI-powered crop price prediction, real-time bidding, and secure payment processing.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

## 🌟 Overview

AgriChain is a modern B2B agricultural platform that eliminates middlemen, enabling farmers to sell their crops directly to businesses at fair market prices. The platform leverages machine learning for price prediction and provides a seamless marketplace experience.

**Key Problems Solved:**
- 🚫 Eliminates exploitative middlemen
- 💰 Ensures fair pricing through AI predictions
- 🤝 Direct farmer-business connections
- 📊 Real-time market insights
- 💳 Secure payment processing

## ✨ Features

### For Farmers
- 📝 **Listing Management**: Create and manage crop listings with detailed information
- 🤖 **AI Price Prediction**: ML-powered price recommendations based on historical data
- 💬 **Bid Management**: Receive and negotiate offers from businesses
- 💵 **Digital Wallet**: Secure payment tracking and transaction history
- 📊 **Analytics Dashboard**: Track sales performance and market trends
- 🌍 **Geolocation**: Find nearby businesses and optimize logistics

### For Businesses
- 🔍 **Smart Search**: Find crops by type, location, quality, and price
- 💼 **Procurement Orders**: Streamlined bulk ordering system
- 📈 **Market Analytics**: Real-time crop availability and pricing data
- 🔔 **Alerts & Notifications**: Get notified about new listings matching criteria
- 💳 **Payment Integration**: Razorpay integration for secure transactions
- 📞 **Direct Communication**: Connect with farmers via WhatsApp/SMS

### ML-Powered Predictions
- 🌾 Crop-specific price prediction models (Wheat, Cotton, Bajra, Jowar, Sugarcane)
- 📊 District-wise crop production statistics
- 🎯 Historical data analysis and forecasting

## 🛠 Technology Stack

### Frontend
- **Framework**: React 18.3 + TypeScript
- **Build Tool**: Vite 5.4
- **Styling**: Tailwind CSS 3.4
- **State Management**: React Context API
- **Routing**: React Router DOM 7.8
- **Animations**: Framer Motion
- **Charts**: Chart.js + react-chartjs-2
- **Icons**: Lucide React

### Backend (Node.js)
- **Runtime**: Node.js (>=16.0.0)
- **Framework**: Express.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT + bcryptjs
- **Payment**: Razorpay SDK
- **AI Integration**: Google Gemini AI
- **SMS**: Twilio
- **HTTP Client**: Axios

### ML Service (Python)
- **Framework**: Flask 2.x
- **ML Libraries**: scikit-learn, NumPy, pandas
- **Models**: Pickled regression models for price prediction
- **CORS**: Flask-CORS for cross-origin requests

## 📦 Prerequisites

Before installation, ensure you have:

- **Node.js** >= 16.0.0 ([Download](https://nodejs.org/))
- **npm** >= 8.0.0 or **yarn** >= 1.22.0
- **Python** >= 3.8 ([Download](https://www.python.org/))
- **pip** >= 21.0
- **Git** ([Download](https://git-scm.com/))
- **MongoDB Atlas Account** (or local MongoDB instance)
- **API Keys** (see Configuration section)

## 🚀 Installation

### 1. Clone the Repository

\`\`\`bash
git clone https://github.com/yourusername/agrichain.git
cd agrichain
\`\`\`

### 2. Frontend Setup

\`\`\`bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your configuration
nano .env  # or use your preferred editor
\`\`\`

### 3. Backend Setup

\`\`\`bash
cd backend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your API keys
nano .env
\`\`\`

### 4. ML Service Setup

\`\`\`bash
cd Model

# Create virtual environment
python -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Windows: venv\\Scripts\\activate

# Install dependencies
pip install -r src/requirements.txt

# Copy environment template
cp .env.example .env

# Edit .env
nano .env
\`\`\`

## ⚙️ Configuration

### Frontend Environment Variables

Create `.env` in the root directory:

\`\`\`env
# API Endpoints
VITE_API_URL=http://localhost:3001/api
VITE_ML_API_URL=http://localhost:5000/api

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=true

# Application Metadata
VITE_APP_NAME=AgriChain
VITE_APP_VERSION=1.0.0
\`\`\`

### Backend Environment Variables

Create `backend/.env`:

\`\`\`env
# Server
PORT=3001
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/blooddoc

# JWT
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key_here

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_MESSAGING_SERVICE_SID=your_twilio_messaging_service_sid
TWILIO_PHONE_NUMBER_PREFIX=+91

# Razorpay
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# ML Service
ML_SERVICE_URL=http://localhost:5000
\`\`\`

### ML Service Environment Variables

Create `Model/.env`:

\`\`\`env
FLASK_APP=app.py
FLASK_ENV=development
FLASK_DEBUG=True

PORT=5000
HOST=0.0.0.0
\`\`\`

### Getting API Keys

1. **MongoDB Atlas**: [Create free cluster](https://www.mongodb.com/cloud/atlas/register)
2. **Google Gemini AI**: [Get API key](https://makersuite.google.com/app/apikey)
3. **Twilio**: [Sign up for free trial](https://www.twilio.com/try-twilio)
4. **Razorpay**: [Create test account](https://dashboard.razorpay.com/signup)

## 🏃 Running the Application

### Development Mode

Open three terminal windows:

**Terminal 1 - Frontend:**
\`\`\`bash
npm run dev
# Frontend runs on http://localhost:5173
\`\`\`

**Terminal 2 - Backend:**
\`\`\`bash
cd backend
node server.js
# Backend runs on http://localhost:3001
\`\`\`

**Terminal 3 - ML Service:**
\`\`\`bash
cd Model
source venv/bin/activate  # On Windows: venv\\Scripts\\activate
cd src
python app.py
# ML service runs on http://localhost:5000
\`\`\`

### Production Build

**Frontend:**
\`\`\`bash
npm run build
npm run preview
\`\`\`

**Backend:**
\`\`\`bash
cd backend
NODE_ENV=production node server.js
\`\`\`

**ML Service:**
\`\`\`bash
cd Model/src
gunicorn --bind 0.0.0.0:5000 app:app
\`\`\`

## 📁 Project Structure

\`\`\`
agrichain/
├── src/                          # Frontend source
│   ├── components/               # React components
│   │   ├── Farmer/              # Farmer-specific components
│   │   ├── Company/             # Business-specific components
│   │   ├── Auth/                # Authentication components
│   │   └── Common/              # Shared components
│   ├── services/                # API service layer
│   ├── contexts/                # React contexts
│   └── types/                   # TypeScript definitions
├── backend/                      # Node.js backend
│   ├── server.js                # Main server file
│   ├── package.json             # Backend dependencies
│   └── .env.example             # Backend env template
├── Model/                        # ML service
│   └── src/
│       ├── app.py               # Flask application
│       ├── requirements.txt     # Python dependencies
│       ├── *.pkl                # Trained ML models
│       ├── templates/           # Flask HTML templates
│       └── static/              # CSS, JS, images
├── public/                       # Static assets
├── .env.example                 # Frontend env template
├── package.json                 # Frontend dependencies
├── vite.config.ts               # Vite configuration
├── tailwind.config.js           # Tailwind CSS config
└── README.md                    # This file
\`\`\`

## 📚 API Documentation

### Authentication Endpoints

\`\`\`
POST /api/auth/register    - Register new user (farmer/company)
POST /api/auth/login       - Login user
\`\`\`

### Farmer Endpoints

\`\`\`
GET    /api/crops/farmer/:farmerId    - Get farmer's crops
POST   /api/crops/add                 - Add new crop listing
PUT    /api/crops/:cropId             - Update crop
DELETE /api/crops/:cropId             - Delete crop
POST   /api/sales/send-sale-request   - Send sale request to company
\`\`\`

### Company Endpoints

\`\`\`
GET  /api/companies/search           - Search companies by location
GET  /api/companies/:companyId       - Get company details
POST /api/procurement/create-order   - Create procurement order
\`\`\`

### ML Endpoints

\`\`\`
POST /api/predict/wheat              - Predict wheat price
POST /api/predict/cotton             - Predict cotton price
POST /api/predict/bajra              - Predict bajra price
POST /api/predict/jowar              - Predict jowar price
POST /api/predict/sugarcane          - Predict sugarcane price
GET  /api/crop_statistics            - Get crop production stats
\`\`\`

For detailed API documentation, see [API.md](docs/API.md)

## 🔒 Security

- ✅ Environment variables for all secrets
- ✅ JWT-based authentication
- ✅ Password hashing with bcryptjs
- ✅ MongoDB injection prevention
- ✅ CORS configuration
- ✅ Input validation
- ✅ Secure payment processing
- ✅ HTTPS enforcement (production)

**Important Security Notes:**
- Never commit `.env` files
- Rotate API keys regularly
- Use strong JWT secrets (32+ characters)
- Enable MongoDB IP whitelisting
- Review [SECURITY.md](SECURITY.md) for detailed guidelines

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

### Quick Start for Contributors

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Google Gemini AI for AI capabilities
- MongoDB Atlas for database hosting
- Twilio for SMS services
- Razorpay for payment processing
- All open-source contributors

## 📞 Support

- 📧 Email: support@agrichain.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/agrichain/issues)
- 📖 Documentation: [Wiki](https://github.com/yourusername/agrichain/wiki)

## 🗺️ Roadmap

- [ ] Mobile applications (iOS/Android)
- [ ] Multi-language support
- [ ] Blockchain integration for transparency
- [ ] Weather API integration
- [ ] Advanced analytics dashboard
- [ ] Farmer education portal

---

Made with ❤️ for farmers and agricultural businesses worldwide
