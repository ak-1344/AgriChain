# 🚀 Deployment Guide

This guide provides instructions for deploying AgriChain to various cloud platforms.

## 📋 Table of Contents

- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [Environment Setup](#environment-setup)
- [Deploying Backend (Node.js)](#deploying-backend-nodejs)
- [Deploying Frontend (React)](#deploying-frontend-react)
- [Deploying ML Service (Python/Flask)](#deploying-ml-service-pythonflask)
- [Database Setup](#database-setup)
- [Domain & SSL](#domain--ssl)
- [Monitoring](#monitoring)

---

## ✅ Pre-Deployment Checklist

Before deploying to production:

- [ ] All API keys moved to environment variables
- [ ] `.env` files added to `.gitignore`
- [ ] Production database created (MongoDB Atlas)
- [ ] SSL certificates obtained
- [ ] Domain name purchased/configured
- [ ] Payment gateway in production mode (Razorpay)
- [ ] SMS service configured (Twilio)
- [ ] All tests passing
- [ ] Security audit completed
- [ ] Backup strategy implemented
- [ ] Monitoring tools configured

---

## 🔧 Environment Setup

### Production Environment Variables

**Backend (.env):**
\`\`\`env
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/agrichain
JWT_SECRET=your_production_jwt_secret_min_32_chars
GEMINI_API_KEY=your_gemini_api_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_MESSAGING_SERVICE_SID=your_messaging_sid
RAZORPAY_KEY_ID=your_razorpay_live_key_id
RAZORPAY_KEY_SECRET=your_razorpay_live_secret
ML_SERVICE_URL=https://your-ml-service.com
\`\`\`

**Frontend (.env.production):**
\`\`\`env
VITE_API_URL=https://api.agrichain.com/api
VITE_ML_API_URL=https://ml.agrichain.com/api
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DEBUG=false
\`\`\`

**ML Service (.env):**
\`\`\`env
FLASK_ENV=production
FLASK_DEBUG=False
PORT=5000
HOST=0.0.0.0
\`\`\`

---

## 🖥️ Deploying Backend (Node.js)

### Option 1: Render

1. **Create New Web Service**
   - Go to [render.com](https://render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

2. **Configure Service**
   \`\`\`
   Name: agrichain-backend
   Environment: Node
   Build Command: cd backend && npm install
   Start Command: cd backend && node server.js
   \`\`\`

3. **Add Environment Variables**
   - Go to "Environment" tab
   - Add all variables from `.env`

4. **Deploy**
   - Click "Create Web Service"
   - Copy the deployed URL

### Option 2: Railway

1. **Create New Project**
   - Go to [railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"

2. **Configure**
   \`\`\`
   Root Directory: backend/
   Build Command: npm install
   Start Command: node server.js
   \`\`\`

3. **Set Environment Variables**
   - Go to "Variables" tab
   - Add all environment variables

### Option 3: AWS Elastic Beanstalk

1. **Install EB CLI**
   \`\`\`bash
   pip install awsebcli
   \`\`\`

2. **Initialize**
   \`\`\`bash
   cd backend
   eb init -p node.js agrichain-backend
   \`\`\`

3. **Create Environment**
   \`\`\`bash
   eb create production
   \`\`\`

4. **Set Environment Variables**
   \`\`\`bash
   eb setenv JWT_SECRET=xxx MONGODB_URI=xxx ...
   \`\`\`

---

## 🌐 Deploying Frontend (React)

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
   \`\`\`bash
   npm install -g vercel
   \`\`\`

2. **Login**
   \`\`\`bash
   vercel login
   \`\`\`

3. **Deploy**
   \`\`\`bash
   vercel --prod
   \`\`\`

4. **Configure Environment Variables**
   - Go to Vercel dashboard
   - Project Settings → Environment Variables
   - Add `VITE_API_URL` and `VITE_ML_API_URL`

### Option 2: Netlify

1. **Build**
   \`\`\`bash
   npm run build
   \`\`\`

2. **Deploy**
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop `dist/` folder
   - Or connect GitHub repo

3. **Configure Redirects**
   
   Create `public/_redirects`:
   \`\`\`
   /*    /index.html   200
   \`\`\`

### Option 3: AWS S3 + CloudFront

1. **Build**
   \`\`\`bash
   npm run build
   \`\`\`

2. **Create S3 Bucket**
   \`\`\`bash
   aws s3 mb s3://agrichain-frontend
   \`\`\`

3. **Upload**
   \`\`\`bash
   aws s3 sync dist/ s3://agrichain-frontend
   \`\`\`

4. **Configure CloudFront**
   - Create distribution
   - Set origin to S3 bucket
   - Configure SSL certificate

---

## 🐍 Deploying ML Service (Python/Flask)

### Option 1: Render

1. **Create Web Service**
   - Environment: Python 3
   - Build Command: `cd Model && pip install -r src/requirements.txt`
   - Start Command: `cd Model/src && gunicorn app:app`

2. **Add to requirements.txt**
   \`\`\`
   gunicorn==20.1.0
   \`\`\`

### Option 2: Heroku

1. **Create Procfile** in `Model/`:
   \`\`\`
   web: cd src && gunicorn app:app
   \`\`\`

2. **Deploy**
   \`\`\`bash
   cd Model
   heroku create agrichain-ml
   git push heroku main
   \`\`\`

### Option 3: Google Cloud Run

1. **Create Dockerfile** in `Model/`:
   \`\`\`dockerfile
   FROM python:3.9-slim
   WORKDIR /app
   COPY src/requirements.txt .
   RUN pip install -r requirements.txt
   COPY src/ .
   CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
   \`\`\`

2. **Deploy**
   \`\`\`bash
   gcloud run deploy agrichain-ml --source Model/
   \`\`\`

---

## 🗄️ Database Setup

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Create free tier cluster

2. **Configure**
   - Database Access: Create user
   - Network Access: Add IP whitelist (or 0.0.0.0/0 for cloud deployment)

3. **Get Connection String**
   \`\`\`
   mongodb+srv://<user>:<password>@cluster.mongodb.net/agrichain
   \`\`\`

4. **Set Environment Variable**
   - Add to backend environment: `MONGODB_URI=...`

---

## 🌍 Domain & SSL

### Custom Domain

**Vercel:**
\`\`\`
1. Go to Project Settings → Domains
2. Add your domain (e.g., agrichain.com)
3. Update DNS records as instructed
\`\`\`

**Render:**
\`\`\`
1. Go to Settings → Custom Domains
2. Add domain
3. Point DNS to Render's IP
\`\`\`

### SSL Certificate

Most platforms (Vercel, Render, Netlify) provide automatic SSL certificates.

For custom setups:
\`\`\`bash
# Let's Encrypt with Certbot
sudo certbot --nginx -d agrichain.com -d www.agrichain.com
\`\`\`

---

## 📊 Monitoring

### Error Tracking

**Sentry:**
\`\`\`bash
npm install @sentry/react @sentry/node
\`\`\`

**Configure in app:**
\`\`\`typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: "production"
});
\`\`\`

### Analytics

**Google Analytics:**
\`\`\`typescript
// Add to index.html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
\`\`\`

### Uptime Monitoring

- **UptimeRobot**: Free monitoring
- **Pingdom**: Advanced monitoring
- **New Relic**: Full APM

---

## 🔄 CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

\`\`\`yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Render
        run: |
          curl -X POST ${{ secrets.RENDER_DEPLOY_HOOK }}
  
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        run: npx vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
\`\`\`

---

## 🧪 Testing Production

After deployment:

\`\`\`bash
# Test backend
curl https://api.agrichain.com/health

# Test frontend
curl https://agrichain.com

# Test ML service
curl https://ml.agrichain.com/health
\`\`\`

---

## 🆘 Troubleshooting

### Backend Issues

**500 Error:**
- Check environment variables
- Verify MongoDB connection
- Check server logs

**CORS Error:**
- Update CORS origin in backend
- Verify frontend URL is whitelisted

### Frontend Issues

**Blank Page:**
- Check build output
- Verify API URLs in environment
- Check browser console

### Database Issues

**Connection Timeout:**
- Verify IP whitelist
- Check connection string
- Verify username/password

---

## 📋 Post-Deployment

- [ ] Test all features
- [ ] Monitor error logs
- [ ] Set up backup schedule
- [ ] Configure CDN (CloudFront/Cloudflare)
- [ ] Enable WAF (Web Application Firewall)
- [ ] Set up email notifications
- [ ] Document deployment process
- [ ] Train team on deployment

---

**Need Help?** Contact devops@agrichain.com

*Last Updated: January 12, 2026*
