# ⚡ Quick Start Guide

**Get AgriChain running in 5 minutes!**

## 🚀 Prerequisites

- Node.js 16+ installed
- Python 3.8+ installed
- MongoDB Atlas account (free tier)

---

## 📥 Step 1: Clone & Install (2 min)

\`\`\`bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/agrichain.git
cd agrichain

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install ML service dependencies
cd Model
python -m venv venv
source venv/bin/activate  # Windows: venv\\Scripts\\activate
pip install -r src/requirements.txt
cd ..
\`\`\`

---

## ⚙️ Step 2: Configure Environment (1 min)

\`\`\`bash
# Frontend
cp .env.example .env

# Backend
cp backend/.env.example backend/.env

# ML Service
cp Model/.env.example Model/.env
\`\`\`

**Edit `backend/.env`** with your credentials:
\`\`\`env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_min_32_chars
# Add other API keys as available
\`\`\`

**Minimum required for testing:**
- `MONGODB_URI` - Get from [MongoDB Atlas](https://mongodb.com/cloud/atlas)
- `JWT_SECRET` - Generate with: `openssl rand -base64 32`

---

## ▶️ Step 3: Run the Application (2 min)

Open **3 terminal windows**:

### Terminal 1 - Frontend
\`\`\`bash
npm run dev
\`\`\`
→ Opens at http://localhost:5173

### Terminal 2 - Backend
\`\`\`bash
cd backend
node server.js
\`\`\`
→ Runs at http://localhost:3001

### Terminal 3 - ML Service
\`\`\`bash
cd Model
source venv/bin/activate
cd src
python app.py
\`\`\`
→ Runs at http://localhost:5000

---

## ✅ Step 4: Test It!

1. Open http://localhost:5173 in browser
2. Click "Sign Up" and create a farmer account
3. Create a crop listing
4. Test price prediction

---

## 🆘 Troubleshooting

**MongoDB Connection Failed?**
- Check your MongoDB URI in `backend/.env`
- Verify IP whitelist in MongoDB Atlas

**Port Already in Use?**
- Change PORT in respective `.env` files

**Module Not Found?**
- Run `npm install` in root and backend
- Run `pip install -r src/requirements.txt` in Model

**JWT Secret Warning?**
- Set `JWT_SECRET` in `backend/.env`

---

## 📚 Next Steps

1. Read [README.md](README.md) for full documentation
2. Check [PLATFORM.md](PLATFORM.md) to understand the business model
3. Review [SECURITY.md](SECURITY.md) for security best practices
4. See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment

---

## 🎯 Quick Commands Reference

\`\`\`bash
# Development
npm run dev              # Run frontend
cd backend && node server.js  # Run backend
cd Model/src && python app.py # Run ML service

# Build
npm run build           # Build frontend
npm run preview         # Preview build

# Code Quality
npm run lint            # Run linter
npm run type-check      # TypeScript check
\`\`\`

---

**Questions?** Check the full [README.md](README.md) or open an issue!

*Happy coding! 🌾*
