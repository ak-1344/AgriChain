# 🔧 Environment Variables Setup Guide

**Quick reference for setting up environment variables for AgriChain**

---

## 🚀 Quick Start (5 Minutes)

### 1. Create Environment Files

```bash
# From project root
cp .env.example .env
cp backend/.env.example backend/.env
cp Model/.env.example Model/.env
```

### 2. Edit Files with Your Credentials

Open each `.env` file and replace placeholder values with your actual credentials.

---

## 📝 Frontend Environment Variables

**File:** `.env` (in project root)

```env
# Required
VITE_API_URL=http://localhost:3001/api
VITE_ML_API_URL=http://localhost:5000/api

# Optional (for Google Maps feature)
VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here

# Optional (can leave as-is)
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=true
VITE_APP_NAME=AgriChain
VITE_APP_VERSION=1.0.0
```

### Get Google Maps API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Maps Embed API"
4. Create credentials → API Key
5. Restrict API key to "Maps Embed API" only
6. Copy and paste into `.env`

---

## 🔧 Backend Environment Variables

**File:** `backend/.env`

```env
# Server Settings
PORT=3001
NODE_ENV=development

# Database (MongoDB Atlas)
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/agrichain

# Security
JWT_SECRET=GENERATE_THIS_WITH_COMMAND_BELOW

# AI Service
GEMINI_API_KEY=YOUR_GEMINI_API_KEY

# SMS Service (Twilio)
TWILIO_ACCOUNT_SID=YOUR_TWILIO_SID
TWILIO_AUTH_TOKEN=YOUR_TWILIO_TOKEN
TWILIO_MESSAGING_SERVICE_SID=YOUR_MESSAGING_SID
TWILIO_PHONE_NUMBER_PREFIX=+91

# Payment Gateway (Razorpay)
RAZORPAY_KEY_ID=YOUR_RAZORPAY_KEY
RAZORPAY_KEY_SECRET=YOUR_RAZORPAY_SECRET

# ML Service
ML_SERVICE_URL=http://localhost:5000
FLASK_URL=http://localhost:5000
```

### How to Get Each Credential

#### MongoDB URI
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create free cluster (if new)
3. Database Access → Add User → Create username/password
4. Network Access → Add IP Address → Add "0.0.0.0/0" (for dev)
5. Connect → Connect your application → Copy connection string
6. Replace `<username>`, `<password>`, and database name

#### JWT Secret
Generate a secure random string:
```bash
openssl rand -base64 32
```
Or use:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

#### Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with Google account
3. Click "Create API Key"
4. Copy the key

#### Twilio Credentials
1. Sign up at [Twilio](https://www.twilio.com/try-twilio)
2. Console → Account Info
   - Account SID
   - Auth Token
3. Messaging → Services → Create new Service
   - Copy Messaging Service SID
4. Phone Numbers → Get a phone number (optional, for SMS)

#### Razorpay Credentials
1. Sign up at [Razorpay](https://dashboard.razorpay.com/signup)
2. Complete KYC (for production)
3. Settings → API Keys
   - Generate Test/Live Keys
   - Copy Key ID and Key Secret

---

## 🐍 ML Service Environment Variables

**File:** `Model/.env`

```env
FLASK_APP=app.py
FLASK_ENV=development
FLASK_DEBUG=True
PORT=5000
HOST=0.0.0.0
```

**Note:** Usually no changes needed unless you want to run on different port.

---

## 🌍 Production Environment Variables

### For Vercel (Frontend)

**Dashboard → Project → Settings → Environment Variables**

Add all `VITE_*` variables:

```
VITE_API_URL=https://your-backend.onrender.com/api
VITE_ML_API_URL=https://your-ml-service.onrender.com/api
VITE_GOOGLE_MAPS_API_KEY=your_production_api_key
```

### For Render (Backend)

**Dashboard → Service → Environment**

Add all backend variables from `backend/.env.example`

**⚠️ Important:** Use production URLs and credentials, not localhost!

### For Render (ML Service)

**Dashboard → Service → Environment**

Add:
```
FLASK_ENV=production
FLASK_DEBUG=False
PORT=5000
```

---

## ✅ Verify Setup

### Test Frontend
```bash
npm run dev
# Should connect to http://localhost:3001/api
```

### Test Backend
```bash
cd backend
npm install
node server.js
# Should show "Connected to MongoDB" and "Server running on port 3001"
```

### Test ML Service
```bash
cd Model/src
python app.py
# Should show "Running on http://0.0.0.0:5000"
```

### Test All Together
Open three terminal windows and run all three services, then visit `http://localhost:5173`

---

## 🐛 Troubleshooting

### "Cannot find module 'dotenv'"
```bash
cd backend
npm install dotenv
```

### "MongoDB connection failed"
- Check MongoDB URI is correct
- Verify username/password
- Check network access in MongoDB Atlas (allow 0.0.0.0/0 for dev)
- Ensure database name is specified in URI

### "VITE_API_URL is undefined"
- Ensure `.env` file is in project root (not in `src/`)
- Restart dev server after creating/editing `.env`
- Check variable names start with `VITE_`

### "Twilio/Razorpay errors"
- Verify all credentials are correct
- Check account is active
- For Twilio: verify phone number is verified (free tier)
- For Razorpay: use test keys for development

---

## 🔒 Security Best Practices

### DO ✅
- Keep `.env` files in `.gitignore`
- Use different credentials for dev/staging/production
- Rotate secrets every 90 days
- Use test API keys in development
- Store production secrets in hosting platform

### DON'T ❌
- Commit `.env` files to git
- Share credentials in Slack/email
- Use production credentials in development
- Hardcode any secrets in code
- Push `.env` to GitHub

---

## 📋 Quick Checklist

Before running the app:

- [ ] `.env` file created in root
- [ ] `backend/.env` file created
- [ ] `Model/.env` file created
- [ ] All placeholder values replaced
- [ ] MongoDB URI tested and working
- [ ] JWT secret is 32+ characters
- [ ] API keys are valid
- [ ] Services tested independently
- [ ] Full stack tested together
- [ ] No `.env` files staged in git

---

## 📞 Need Help?

**Can't get credentials?**
- MongoDB: Use free tier - no credit card required
- Gemini: Free tier available
- Twilio: Free trial with $15 credit
- Razorpay: Test mode requires no KYC

**Still stuck?**
- Check [README.md](README.md) for detailed setup
- See [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- Review [SECURITY.md](SECURITY.md) for best practices

---

## 🎯 Pro Tips

1. **Use a password manager** to store all credentials securely
2. **Create a separate `.env.production`** file for production values
3. **Document any custom env vars** in `.env.example`
4. **Set up CI/CD secrets** in GitHub Actions if using
5. **Use environment-specific** MongoDB databases (dev/staging/prod)

---

**Updated:** January 12, 2026  
**For Project:** AgriChain v1.0.0
