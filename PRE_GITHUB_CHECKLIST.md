# ✅ Pre-GitHub Push Checklist

**⚠️ CRITICAL: Complete ALL steps before pushing to GitHub!**

---

## 🔒 Step 1: Security (MANDATORY)

### A. Rotate ALL Exposed Credentials

**ALL previous credentials have been redacted. Generate new ones:**

- [ ] **MongoDB**: Change password in MongoDB Atlas
  - Old credentials: `***REDACTED***`
  - Go to: https://cloud.mongodb.com → Database Access → Edit User
  
- [ ] **JWT Secret**: Generate new secret
  - Old secret: `***REDACTED***`
  - Generate: `openssl rand -base64 32`
  
- [ ] **Gemini API**: Regenerate in Google AI Studio
  - Old key: `***REDACTED***`
  - Go to: https://makersuite.google.com/app/apikey
  
- [ ] **Twilio Account SID**: Rotate in Twilio Console
  - Old SID: `***REDACTED***`
  
- [ ] **Twilio Auth Token**: Rotate in Twilio Console
  - Old token: `***REDACTED***`
  
- [ ] **Twilio Messaging SID**: Update if needed
  - Old SID: `***REDACTED***`
  
- [ ] **Razorpay Key ID**: Regenerate in Dashboard
  - Old key: `***REDACTED***`
  - Go to: https://dashboard.razorpay.com/app/keys
  
- [ ] **Razorpay Key Secret**: Regenerate in Dashboard
  - Old secret: `***REDACTED***`

### B. Create .env Files with New Credentials

- [ ] Create `backend/.env` (copy from `.env.example`)
- [ ] Create `.env` in root (copy from `.env.example`)
- [ ] Create `Model/.env` (copy from `.env.example`)
- [ ] Add all NEW credentials to respective `.env` files

### C. Verify .gitignore

- [ ] Confirm `.env` is in `.gitignore`
- [ ] Confirm `*.env` is in `.gitignore`
- [ ] Confirm `!.env.example` allows example files
- [ ] Test: `git status` should NOT show `.env` files

---

## 📝 Step 2: Documentation Review

- [ ] Read [README.md](README.md) - Main docs
- [ ] Read [QUICKSTART.md](QUICKSTART.md) - Quick setup
- [ ] Read [PLATFORM.md](PLATFORM.md) - Business model
- [ ] Read [SECURITY.md](SECURITY.md) - Security practices
- [ ] Read [DEPLOYMENT.md](DEPLOYMENT.md) - Deploy instructions
- [ ] Read [GITHUB_SETUP.md](GITHUB_SETUP.md) - GitHub prep (CRITICAL!)
- [ ] Read [docs/API.md](docs/API.md) - API reference
- [ ] Read [CONTRIBUTING.md](CONTRIBUTING.md) - Contribution guide

---

## 🧪 Step 3: Local Testing

- [ ] Install all dependencies:
  - [ ] `npm install` (frontend)
  - [ ] `cd backend && npm install`
  - [ ] `cd Model && pip install -r src/requirements.txt`

- [ ] Start all services:
  - [ ] Frontend: `npm run dev` → http://localhost:5173
  - [ ] Backend: `cd backend && node server.js` → http://localhost:3001
  - [ ] ML Service: `cd Model/src && python app.py` → http://localhost:5000

- [ ] Test core features:
  - [ ] User registration (farmer)
  - [ ] User login
  - [ ] Create crop listing
  - [ ] Price prediction
  - [ ] Company search

- [ ] Check for errors:
  - [ ] No console errors in browser
  - [ ] No server errors in terminals
  - [ ] Database connection successful

---

## 🔍 Step 4: Code Quality

- [ ] Run linter: `npm run lint`
- [ ] Check TypeScript: `npm run type-check` (if available)
- [ ] Build successfully: `npm run build`
- [ ] No hardcoded secrets in code:
  ```bash
  grep -r "mongodb+srv://" --exclude-dir=node_modules --exclude-dir=.git .
  grep -r "AIzaSy" --exclude-dir=node_modules --exclude-dir=.git .
  grep -r "rzp_" --exclude-dir=node_modules --exclude-dir=.git .
  # Should return ONLY .env.example files
  ```

---

## 📦 Step 5: Git Preparation

- [ ] Initialize git (if needed): `git init`
- [ ] Check git status: `git status`
- [ ] Verify .env files NOT staged
- [ ] Stage all files: `git add .`
- [ ] Verify again: `git status` (no .env files!)
- [ ] Commit: `git commit -m "feat: production-ready AgriChain platform"`

---

## 🚀 Step 6: GitHub Repository Setup

- [ ] Create new repository on GitHub
- [ ] Repository name: `agrichain` (or your choice)
- [ ] Description: "Agricultural marketplace connecting farmers with businesses"
- [ ] Public or Private: Choose based on your needs
- [ ] Do NOT initialize with README (already have one)
- [ ] Copy repository URL

---

## 🌐 Step 7: Push to GitHub

```bash
# Add remote
git remote add origin YOUR_GITHUB_REPO_URL

# Push
git push -u origin main
```

- [ ] Push successful
- [ ] Visit repository on GitHub
- [ ] Verify README.md displays correctly
- [ ] Check that .env files are NOT visible
- [ ] Review repository files

---

## 🔐 Step 8: GitHub Security Settings

- [ ] Go to Settings → Security
- [ ] Enable Dependabot alerts
- [ ] Enable Dependabot security updates
- [ ] Enable Secret scanning (if available)
- [ ] Review security advisories

---

## 📊 Step 9: Repository Settings

- [ ] Add repository description
- [ ] Add topics/tags: `agriculture`, `marketplace`, `react`, `nodejs`, `machine-learning`
- [ ] Add website URL (if deployed)
- [ ] Configure branch protection (optional):
  - Require pull request reviews
  - Require status checks
  - Prevent force push

---

## 📢 Step 10: Share Your Work

- [ ] Update README.md with your GitHub username in URLs
- [ ] Add project to your GitHub profile
- [ ] Share on social media (optional)
- [ ] Add to your portfolio

---

## ⚠️ EMERGENCY: If You Accidentally Pushed Secrets

1. **Immediately rotate all credentials** (see Step 1.A)
2. **Remove from git history**:
   ```bash
   # Use BFG Repo-Cleaner
   bfg --replace-text secrets.txt
   git reflog expire --expire=now --all
   git gc --prune=now --aggressive
   git push --force
   ```
3. **Contact support** for compromised services
4. **Monitor accounts** for unauthorized access

---

## ✅ Final Verification

Before considering this complete:

- [ ] All credentials rotated
- [ ] All .env files created locally
- [ ] No .env files in git
- [ ] All dependencies installed
- [ ] Local testing successful
- [ ] Code quality checks passed
- [ ] Committed and pushed to GitHub
- [ ] Repository settings configured
- [ ] Documentation reviewed
- [ ] Ready for collaboration!

---

## 📞 Need Help?

- Security Issues: security@agrichain.com
- General Questions: support@agrichain.com
- GitHub: Open an issue in your repository

---

**Remember: Security first, always!** 🔒

*Last Updated: January 12, 2026*
