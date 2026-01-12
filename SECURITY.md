# 🔒 Security Policy

## Our Commitment

Security is a top priority for AgriChain. We are committed to protecting our users' data and ensuring the platform remains secure against vulnerabilities.

## Supported Versions

We release security updates for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | ✅ Yes             |
| < 1.0   | ❌ No              |

## 🚨 Reporting a Vulnerability

If you discover a security vulnerability, please follow these steps:

### DO NOT:
- ❌ Open a public GitHub issue
- ❌ Disclose the vulnerability publicly before it's fixed
- ❌ Exploit the vulnerability beyond verification

### DO:
1. ✅ Email us at: **security@agrichain.com**
2. ✅ Include a detailed description of the vulnerability
3. ✅ Provide steps to reproduce the issue
4. ✅ Suggest a fix if possible

### What to Expect:
- **24 hours**: Initial response confirming receipt
- **72 hours**: Assessment and severity rating
- **7-14 days**: Fix development and testing
- **30 days**: Public disclosure (after patch release)

We appreciate responsible disclosure and may acknowledge security researchers in our release notes.

---

## 🛡️ Security Best Practices

### For Developers

#### 1. Environment Variables

**CRITICAL: Never commit sensitive data to version control**

✅ **DO:**
\`\`\`bash
# Use .env files for secrets
JWT_SECRET=super_secret_random_string_32_chars_min
MONGODB_URI=mongodb+srv://user:pass@cluster.net/db

# Add .env to .gitignore
echo ".env" >> .gitignore
\`\`\`

❌ **DON'T:**
\`\`\`javascript
// NEVER hardcode secrets in code
const JWT_SECRET = 'my-secret-key';  // ❌ WRONG!
const MONGODB_URI = 'mongodb://...'; // ❌ WRONG!
\`\`\`

#### 2. JWT Security

**Use strong secrets and appropriate expiration:**

✅ **DO:**
\`\`\`javascript
// Generate strong JWT secret (min 32 characters)
// Use: openssl rand -base64 32
const token = jwt.sign(payload, process.env.JWT_SECRET, {
  expiresIn: '24h',
  algorithm: 'HS256'
});
\`\`\`

**Verify tokens on every protected route:**
\`\`\`javascript
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};
\`\`\`

#### 3. Password Security

**Always hash passwords with bcrypt:**

✅ **DO:**
\`\`\`javascript
const bcrypt = require('bcryptjs');

// Hashing (min 10 rounds)
const hashedPassword = await bcrypt.hash(password, 10);

// Verification
const isValid = await bcrypt.compare(password, hashedPassword);
\`\`\`

❌ **DON'T:**
\`\`\`javascript
// NEVER store plain text passwords
user.password = req.body.password;  // ❌ WRONG!

// NEVER use weak hashing (MD5, SHA1)
const hash = md5(password);  // ❌ WRONG!
\`\`\`

#### 4. Database Security

**MongoDB Injection Prevention:**

✅ **DO:**
\`\`\`javascript
// Use parameterized queries
const user = await db.collection('users').findOne({ 
  email: email  // Safe
});

// Validate and sanitize input
const email = validator.normalizeEmail(req.body.email);
\`\`\`

❌ **DON'T:**
\`\`\`javascript
// NEVER use direct string interpolation
const query = \`SELECT * FROM users WHERE email = '\${email}'\`;  // ❌ SQL INJECTION!
\`\`\`

**MongoDB Atlas Security Checklist:**
- ✅ Enable IP whitelist (don't use 0.0.0.0/0 in production)
- ✅ Use strong database passwords
- ✅ Enable database encryption at rest
- ✅ Use separate database users for different apps
- ✅ Enable audit logs
- ✅ Regular backups

#### 5. API Security

**Rate Limiting:**
\`\`\`javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.'
});

app.use('/api/', limiter);
\`\`\`

**CORS Configuration:**
\`\`\`javascript
const cors = require('cors');

// Production
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || 'https://agrichain.com',
  credentials: true
}));

// Development
app.use(cors()); // Only for development!
\`\`\`

**Input Validation:**
\`\`\`javascript
const { body, validationResult } = require('express-validator');

app.post('/api/auth/register',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('name').trim().escape(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    // Proceed...
  }
);
\`\`\`

#### 6. Third-Party API Keys

**Razorpay Security:**
\`\`\`javascript
// NEVER expose secret key to frontend
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,      // Can be public
  key_secret: process.env.RAZORPAY_KEY_SECRET // MUST be secret
});

// Verify payment signature on backend
const verifySignature = (orderId, paymentId, signature) => {
  const text = orderId + '|' + paymentId;
  const generated = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(text)
    .digest('hex');
  return generated === signature;
};
\`\`\`

**Twilio Security:**
\`\`\`javascript
// Verify webhook signatures
const twilio = require('twilio');

app.post('/webhook/twilio', (req, res) => {
  const twilioSignature = req.headers['x-twilio-signature'];
  const isValid = twilio.validateRequest(
    process.env.TWILIO_AUTH_TOKEN,
    twilioSignature,
    url,
    req.body
  );
  
  if (!isValid) {
    return res.status(403).send('Forbidden');
  }
  // Process webhook...
});
\`\`\`

**Google Gemini AI:**
\`\`\`javascript
// Restrict API key usage in Google Cloud Console:
// - Set API restrictions (only allow Gemini API)
// - Set application restrictions (HTTP referrers or IP addresses)
// - Enable usage quotas
\`\`\`

#### 7. File Upload Security

**If implementing file uploads:**

\`\`\`javascript
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueName = \`\${Date.now()}-\${Math.random()}\${path.extname(file.originalname)}\`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    // Only allow images
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});
\`\`\`

#### 8. HTTPS Enforcement

**Production deployment:**

\`\`\`javascript
// Redirect HTTP to HTTPS
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https' && process.env.NODE_ENV === 'production') {
    res.redirect(\`https://\${req.header('host')}\${req.url}\`);
  } else {
    next();
  }
});

// Enable HSTS
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
\`\`\`

---

### For Deployment

#### 1. Environment-Specific Configuration

**Development (.env.development):**
\`\`\`env
NODE_ENV=development
DEBUG=true
LOG_LEVEL=debug
\`\`\`

**Production (.env.production):**
\`\`\`env
NODE_ENV=production
DEBUG=false
LOG_LEVEL=error
\`\`\`

#### 2. Vercel/Render/AWS Deployment

**Set environment variables in platform dashboard:**
- Never commit production .env files
- Use platform-specific secret management
- Enable automatic HTTPS
- Configure custom domains

#### 3. Docker Security

**If using Docker:**

\`\`\`dockerfile
# Use official images
FROM node:18-alpine

# Don't run as root
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

# Copy only necessary files
COPY --chown=nodejs:nodejs package*.json ./
RUN npm ci --only=production

# Health check
HEALTHCHECK CMD node healthcheck.js
\`\`\`

---

### For Users

#### Farmer Security Tips:

1. **Strong Passwords:**
   - Minimum 8 characters
   - Mix of uppercase, lowercase, numbers, symbols
   - Don't reuse passwords

2. **Two-Factor Authentication (Coming Soon):**
   - Enable 2FA when available
   - Use authenticator apps, not SMS

3. **Beware of Phishing:**
   - AgriChain will NEVER ask for your password via email/SMS
   - Always check URL: https://agrichain.com
   - Don't click suspicious links

4. **Device Security:**
   - Keep your device updated
   - Use antivirus software
   - Lock your device when not in use

5. **Logout from Shared Devices:**
   - Always logout after use
   - Don't save passwords on public computers

#### Business Security Tips:

1. **API Key Management:**
   - Don't share API keys
   - Rotate keys regularly
   - Use separate keys for testing/production

2. **Payment Security:**
   - Verify transaction details before payment
   - Keep payment receipts
   - Report suspicious activity immediately

3. **Data Access Control:**
   - Limit employee access to sensitive data
   - Use role-based access control
   - Monitor user activities

---

## 🔍 Security Checklist

Before going to production, ensure:

### Backend
- [ ] All secrets in environment variables
- [ ] Strong JWT secret (32+ characters)
- [ ] Password hashing with bcrypt (10+ rounds)
- [ ] JWT token expiration set
- [ ] CORS configured for production domains
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] SQL/NoSQL injection prevention
- [ ] HTTPS enforced
- [ ] Security headers set (helmet.js)
- [ ] Error messages don't leak sensitive info
- [ ] Database backups configured
- [ ] MongoDB IP whitelist enabled
- [ ] Webhook signature verification
- [ ] Audit logging enabled

### Frontend
- [ ] API URLs in environment variables
- [ ] No API secrets in frontend code
- [ ] XSS prevention (React auto-escapes)
- [ ] CSRF protection
- [ ] Secure cookies (httpOnly, secure, sameSite)
- [ ] Content Security Policy headers
- [ ] Dependency vulnerabilities checked (`npm audit`)

### Infrastructure
- [ ] SSL/TLS certificate valid
- [ ] Firewall rules configured
- [ ] DDoS protection enabled
- [ ] Regular security updates
- [ ] Monitoring and alerting set up
- [ ] Incident response plan ready
- [ ] Data retention policy defined
- [ ] GDPR compliance (if applicable)

---

## 🔄 Regular Security Maintenance

### Weekly:
- Review access logs for suspicious activity
- Check for failed login attempts

### Monthly:
- Update dependencies (`npm audit fix`)
- Review and rotate API keys
- Check SSL certificate expiration

### Quarterly:
- Security audit of codebase
- Penetration testing
- Review user permissions
- Update security policies

---

## 📚 Security Resources

### Tools:
- **npm audit**: Check for vulnerable dependencies
- **Snyk**: Continuous security monitoring
- **OWASP ZAP**: Web application security scanner
- **SonarQube**: Code quality and security analysis

### Learning:
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [MongoDB Security Checklist](https://docs.mongodb.com/manual/administration/security-checklist/)

---

## 📞 Security Contacts

- **Security Issues**: security@agrichain.com
- **General Support**: support@agrichain.com
- **Emergency Hotline**: +91-XXXX-XXXXXX (24/7)

---

## 🏆 Bug Bounty Program

We appreciate security researchers who help keep AgriChain secure. While we don't currently have a formal bug bounty program, we:

- Acknowledge security researchers in our release notes
- Provide swag/merchandise for significant findings
- Consider financial rewards for critical vulnerabilities

---

## 📝 Changelog

### Version 1.0.0 (2026-01-12)
- Initial security policy
- Environment variable templates created
- API key management guidelines
- Database security best practices
- User security tips

---

**Remember: Security is everyone's responsibility. When in doubt, ask!**

*Last Updated: January 12, 2026*
