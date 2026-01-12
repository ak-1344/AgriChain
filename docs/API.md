# 📖 API Documentation

Complete API reference for AgriChain platform.

## Base URLs

- **Production**: `https://api.agrichain.com/api`
- **Development**: `http://localhost:3001/api`
- **ML Service**: `http://localhost:5000/api`

---

## 🔐 Authentication

All protected endpoints require JWT token in Authorization header:

\`\`\`
Authorization: Bearer <token>
\`\`\`

### POST /auth/register

Register a new user (farmer or company).

**Request:**
\`\`\`json
{
  "email": "farmer@example.com",
  "password": "password123",
  "name": "John Farmer",
  "role": "farmer",
  "phone": "+919876543210",
  "address": "Village, District, State",
  "city": "Mumbai" // Required for company
}
\`\`\`

**Response:**
\`\`\`json
{
  "user": {
    "id": "user_id",
    "email": "farmer@example.com",
    "name": "John Farmer",
    "role": "farmer"
  },
  "token": "jwt_token_here"
}
\`\`\`

### POST /auth/login

Login existing user.

**Request:**
\`\`\`json
{
  "email": "farmer@example.com",
  "password": "password123",
  "role": "farmer"
}
\`\`\`

**Response:**
\`\`\`json
{
  "user": { ... },
  "token": "jwt_token_here"
}
\`\`\`

---

## 🌾 Farmer Endpoints

### GET /crops/farmer/:farmerId

Get all crops for a specific farmer.

**Auth Required:** Yes

**Response:**
\`\`\`json
[
  {
    "_id": "crop_id",
    "farmerId": "farmer_id",
    "cropType": "Wheat",
    "quantity": 100,
    "unit": "quintals",
    "pricePerUnit": 2500,
    "quality": "A",
    "harvestDate": "2026-01-15",
    "district": "Solapur",
    "status": "available",
    "createdAt": "2026-01-10",
    "updatedAt": "2026-01-10"
  }
]
\`\`\`

### POST /crops/add

Create new crop listing.

**Auth Required:** Yes (Farmer only)

**Request:**
\`\`\`json
{
  "farmerId": "farmer_id",
  "cropType": "Cotton",
  "quantity": 50,
  "unit": "quintals",
  "pricePerUnit": 6500,
  "quality": "A",
  "harvestDate": "2026-02-01",
  "district": "Nanded"
}
\`\`\`

**Response:**
\`\`\`json
{
  "_id": "crop_id",
  "farmerId": "farmer_id",
  ...
}
\`\`\`

### PUT /crops/:cropId

Update existing crop.

**Auth Required:** Yes (Farmer only)

### DELETE /crops/:cropId

Delete crop listing.

**Auth Required:** Yes (Farmer only)

---

## 🏢 Company Endpoints

### GET /companies/search

Search for companies based on location.

**Auth Required:** Yes

**Query Parameters:**
- `lat` (optional): Latitude
- `lng` (optional): Longitude  
- `city` (optional): City name
- `maxDistance` (optional): Max distance in meters (default: 50000)

**Response:**
\`\`\`json
[
  {
    "_id": "company_id",
    "name": "ABC Processors Ltd",
    "address": "Industrial Area, Mumbai",
    "city": "Mumbai",
    "location": {
      "type": "Point",
      "coordinates": [72.8777, 19.0760]
    },
    "distance": 5234.5
  }
]
\`\`\`

### GET /companies/:companyId

Get company details.

**Auth Required:** Yes

---

## 📦 Sales/Procurement

### POST /sales/send-sale-request

Farmer sends sale request to company.

**Auth Required:** Yes (Farmer only)

**Request:**
\`\`\`json
{
  "companyId": "company_id",
  "cropId": "crop_id",
  "quantity": 25,
  "farmerName": "John Farmer",
  "message": "High quality wheat available"
}
\`\`\`

### GET /sales/farmer/:farmerId

Get all sales for a farmer.

**Auth Required:** Yes

### GET /sales/company/:companyId

Get all sales requests for a company.

**Auth Required:** Yes

---

## 💰 Payments (Razorpay)

### POST /payments/create-order

Create Razorpay order.

**Auth Required:** Yes

**Request:**
\`\`\`json
{
  "amount": 132500,
  "currency": "INR",
  "receipt": "order_12345"
}
\`\`\`

**Response:**
\`\`\`json
{
  "orderId": "order_xyz",
  "amount": 132500,
  "currency": "INR",
  "razorpayKeyId": "rzp_live_xxx"
}
\`\`\`

### POST /payments/verify

Verify payment signature.

**Auth Required:** Yes

**Request:**
\`\`\`json
{
  "orderId": "order_xyz",
  "paymentId": "pay_abc",
  "signature": "signature_hash"
}
\`\`\`

---

## 🤖 ML Prediction Endpoints

### POST /predict/wheat

Predict wheat price.

**Request:**
\`\`\`json
{
  "district": "Solapur",
  "quantity": 100,
  "quality": "A"
}
\`\`\`

**Response:**
\`\`\`json
{
  "predictedPrice": 2550,
  "confidence": 0.85,
  "district": "Solapur",
  "cropType": "Wheat"
}
\`\`\`

### POST /predict/cotton

Predict cotton price.

### POST /predict/bajra

Predict bajra price.

### POST /predict/jowar

Predict jowar price.

### POST /predict/sugarcane

Predict sugarcane price.

### GET /crop_statistics

Get crop production statistics.

**Response:**
\`\`\`json
{
  "cropStateData": [120, 85, 95, 110, 78],
  "districts": ["Solapur", "Nanded", "Buldhana", "Amravati", "Sambhajinagar"],
  "totalCrops": 488
}
\`\`\`

---

## 📊 Analytics

### GET /analytics/farmer/:farmerId

Get farmer analytics.

**Auth Required:** Yes

**Response:**
\`\`\`json
{
  "totalSales": 15,
  "totalRevenue": 1250000,
  "averagePrice": 2500,
  "topCrop": "Wheat",
  "salesByMonth": [...]
}
\`\`\`

---

## 🔔 Notifications (Twilio)

### POST /notifications/send-sms

Send SMS notification.

**Auth Required:** Yes (Admin only)

**Request:**
\`\`\`json
{
  "to": "+919876543210",
  "message": "Your crop listing received a bid!"
}
\`\`\`

---

## Error Responses

All endpoints may return these error codes:

**400 Bad Request:**
\`\`\`json
{
  "message": "Invalid input data",
  "errors": [...]
}
\`\`\`

**401 Unauthorized:**
\`\`\`json
{
  "message": "Access token required"
}
\`\`\`

**403 Forbidden:**
\`\`\`json
{
  "message": "Invalid token"
}
\`\`\`

**404 Not Found:**
\`\`\`json
{
  "message": "Resource not found"
}
\`\`\`

**500 Internal Server Error:**
\`\`\`json
{
  "message": "Server error"
}
\`\`\`

---

## Rate Limiting

- **100 requests per 15 minutes** per IP
- Returns `429 Too Many Requests` when exceeded

---

## WebSocket Events (Future)

Coming soon: Real-time updates for bids and messages.

---

*For more details, contact api@agrichain.com*
