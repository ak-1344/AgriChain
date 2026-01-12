require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const twilio = require('twilio');
const axios = require('axios');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const app = express();

// Environment variables - ALL REQUIRED (no fallbacks with real secrets)
const PORT = process.env.PORT || 3001;

if (!process.env.JWT_SECRET) {
  console.error('❌ FATAL: JWT_SECRET environment variable is required!');
  console.error('Please create a .env file with: JWT_SECRET=your_secret_key');
  console.error('Generate one using: openssl rand -base64 32');
  process.exit(1);
}
const JWT_SECRET = process.env.JWT_SECRET;

if (!process.env.MONGODB_URI) {
  console.error('❌ FATAL: MONGODB_URI environment variable is required!');
  console.error('Please create a .env file with your MongoDB connection string');
  process.exit(1);
}
const MONGODB_URI = process.env.MONGODB_URI;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_MESSAGING_SERVICE_SID = process.env.TWILIO_MESSAGING_SERVICE_SID;
const TWILIO_PHONE_NUMBER_PREFIX = process.env.TWILIO_PHONE_NUMBER_PREFIX || '+91';
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5000';

// Initialize services only if credentials are provided
const twilioClient = (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) 
  ? twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
  : null;

if (!twilioClient) {
  console.warn('⚠️  Twilio credentials not configured. SMS features will be disabled.');
}

// Initialize Razorpay only if credentials are provided
const razorpay = (RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET)
  ? new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET
    })
  : null;

if (!razorpay) {
  console.warn('⚠️  Razorpay credentials not configured. Payment features will be disabled.');
}

app.use(cors());
app.use(express.json());

let db;

// Initialize Gemini API only if API key is provided
let genAI = null;
let model = null;

if (GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
} else {
  console.warn('⚠️  Gemini API key not configured. AI features will be disabled.');
}

// Connect to MongoDB
MongoClient.connect(MONGODB_URI)
  .then(client => {
    console.log('Connected to MongoDB');
    db = client.db('blooddoc');
    // Create 2dsphere index for geospatial queries on companies collection
    db.collection('companies').createIndex({ location: '2dsphere' })
      .then(() => console.log('Geospatial index created on companies.location'))
      .catch(err => console.error('Error creating geospatial index:', err));
  })
  .catch(error => console.error('MongoDB connection error:', error));

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    console.log('Authentication: No token provided.');
    return res.status(401).json({ message: 'Access token required' });
  }

  console.log('Authentication: Token received, verifying...');
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.error('Authentication: Token verification failed:', err.message);
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    console.log('Login attempt for:', { email, role });
    let user = null;
    if (role === 'farmer') {
      user = await db.collection('farmers').findOne({ email });
    } else if (role === 'company') {
      user = await db.collection('companyUsers').findOne({ email }); // Authenticate against companyUsers
    }
    console.log('User found for login:', user);

    if (user && await bcrypt.compare(password, user.password)) {
      const userWithoutPassword = { ...user };
      delete userWithoutPassword.password;

      // Convert ObjectId to string for JWT payload
      userWithoutPassword.id = userWithoutPassword._id.toString();
      delete userWithoutPassword._id; // Remove the ObjectId before signing

      const token = jwt.sign(userWithoutPassword, JWT_SECRET, { expiresIn: '24h' });

      const responseData = {
        user: userWithoutPassword, // This user will have `id` as string
        token
      };

      res.json(responseData);
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, role, address, phone, city } = req.body;

    console.log('Registration attempt with:', { email, name, role, phone });
    // Validate required fields
    if (!email || !password || !name || !role || !phone || (role === 'company' && !city)) {
      console.log('Missing required fields for registration');
      return res.status(400).json({ message: 'All required fields must be provided, including phone number and city for companies.' });
    }

    let collection;
    let existingUser;

    if (role === 'farmer') {
      collection = db.collection('farmers');
      existingUser = await collection.findOne({ email });
    } else if (role === 'company') {
      collection = db.collection('companyUsers'); // New collection for company users
      existingUser = await collection.findOne({ email });
    } else {
      console.log('Invalid role provided during registration:', role);
      return res.status(400).json({ message: 'Invalid role' });
    }

    console.log('Existing user check:', existingUser);
    if (existingUser) {
      console.log('User with this email and role already exists');
      return res.status(409).json({ message: `User with this email and role (${role}) already exists` });
    }

    const hashedPassword = await bcrypt.hash(password, 10); // Hash password with salt rounds = 10
    console.log('Password hashed successfully');

    // Generate unique userId
    const userId = new ObjectId().toString();

    // Create new user object for authentication
    const authUser = {
      email,
      password: hashedPassword,
      name,
      role,
      phone: phone || null, // Store phone for both farmers and companies
      userId: userId, // Set userId to ensure uniqueness
    };
    console.log('New auth user object created:', authUser);

    const authResult = await collection.insertOne(authUser);
    console.log('Auth user MongoDB insert result:', authResult);
    const createdAuthUser = { ...authUser, _id: authResult.insertedId };

    let userWithoutPassword = { ...createdAuthUser };
    delete userWithoutPassword.password;
    userWithoutPassword.id = userId; // Use the generated userId
    delete userWithoutPassword._id;

    // If it's a company, create a separate company profile
    if (role === 'company') {
      let companyLocation = null;
      if (city) {
        // Placeholder for geocoding API call
        // In a real application, you would call a geocoding service here
        // Example: const geoData = await someGeocodingService.getCoordinates(city);
        // For now, let's use a hardcoded value for testing or a simple lookup
        const cityCoordinates = {
          'Chennai': [80.2707, 13.0827], // Longitude, Latitude
          'Bengaluru': [77.5946, 12.9716],
          'Mumbai': [72.8777, 19.0760],
          'Delhi': [77.2167, 28.6448],
          'Hyderabad': [78.4867, 17.3850],
          // Add more cities as needed
        };
        console.log(`Attempting to geocode city: ${city}`);
        const coords = cityCoordinates[city];
        if (coords) {
          companyLocation = { type: 'Point', coordinates: coords };
          console.log(`Geocoded ${city} to:`, companyLocation);
        } else {
          console.log(`City ${city} not found in hardcoded coordinates.`);
        }
      }
      const newCompanyProfile = {
        name,
        address: address || null,
        phone: phone || null,
        email,
        // Store location as GeoJSON Point if lat/lng are provided
        location: companyLocation, // Use geocoded location
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: userWithoutPassword.id // Link to the newly created company user's ID
      };
      console.log('New company profile object created:', newCompanyProfile);
      const companyResult = await db.collection('companies').insertOne(newCompanyProfile);
      console.log('Company profile MongoDB insert result:', companyResult);
      // The user object returned in the token should still be the auth user, not the company profile
    }

    // Generate JWT token for the authenticated user
    const token = jwt.sign(userWithoutPassword, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      user: userWithoutPassword, // This user will have `id` as string
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create Company Route
app.post('/api/companies', authenticateToken, async (req, res) => {
  try {
    // Ensure only company roles can create companies (or an admin)
    if (req.user.role !== 'company' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Only companies or admins can create company entries.' });
    }

    const { name, address, phone, email, location, city } = req.body; // Added city

    if (!name || !address || !phone || !email || !city) { // city is now mandatory
      return res.status(400).json({ message: 'Name, address, phone, email, and city are required for company creation.' });
    }

    let companyLocation = null;
    if (city) {
      // Placeholder for geocoding API call
      const cityCoordinates = {
        'Chennai': [80.2707, 13.0827], // Longitude, Latitude
        'Bengaluru': [77.5946, 12.9716],
        'Mumbai': [72.8777, 19.0760],
        'Delhi': [77.2167, 28.6448],
        'Hyderabad': [78.4867, 17.3850],
      };
      console.log(`Attempting to geocode city: ${city}`);
      const coords = cityCoordinates[city];
      if (coords) {
        companyLocation = { type: 'Point', coordinates: coords };
        console.log(`Geocoded ${city} to:`, companyLocation);
      } else {
        console.log(`City ${city} not found in hardcoded coordinates.`);
      }
    }
    const newCompany = {
      name,
      address,
      phone,
      email,
      // Store location as GeoJSON Point if provided in the body
      location: companyLocation, // Use geocoded location
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId: req.user.id // Associate company with the user who created it
    };

    const result = await db.collection('companies').insertOne(newCompany);
    const createdCompany = { ...newCompany, _id: result.insertedId };

    res.status(201).json(createdCompany);

  } catch (error) {
    console.error('Error creating company:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add Crop Route
app.post('/api/crops/add', authenticateToken, async (req, res) => {
  try {
    // Ensure only farmer roles can add crops (or an admin)
    if (req.user.role !== 'farmer' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Only farmers or admins can add crops.' });
    }

    const { 
      name, 
      quantity, 
      pricePerUnit, 
      unit = 'kg', 
      description = '', 
      location, 
      expiryDate, 
      status = 'available',
      category,
      farmerName,
      qualityGrade,
      images = []
    } = req.body;

    // Validation with better error messages
    console.log('Received crop data:', { name, quantity, pricePerUnit, unit, description, status, category, farmerName, qualityGrade });
    console.log('Request user:', req.user);

    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Crop name is required.' });
    }
    if (typeof quantity === 'undefined' || quantity === null) {
      return res.status(400).json({ message: 'Quantity is required.' });
    }
    if (typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({ message: 'Quantity must be a positive number greater than 0.' });
    }
    if (typeof pricePerUnit === 'undefined' || pricePerUnit === null) {
      return res.status(400).json({ message: 'Price per unit is required.' });
    }
    if (typeof pricePerUnit !== 'number' || pricePerUnit <= 0) {
      return res.status(400).json({ message: 'Price per unit must be a positive number greater than 0.' });
    }

    // Get farmer name from user if not provided
    let finalFarmerName = farmerName || req.user.name || '';

    // Default location if not provided
    const cropLocation = location || { type: 'Point', coordinates: [77.1025, 28.7041] }; // Delhi default

    const newCrop = {
      name,
      quantity,
      pricePerUnit,
      unit: unit || 'kg',
      description: description || '',
      location: cropLocation,
      harvestDate: new Date().toISOString(), // Set harvest date as current date
      expiryDate: expiryDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // Default 30 days
      status: status || 'available',
      farmerId: req.user.id,
      farmerName: finalFarmerName,
      category: category || name,
      qualityGrade: qualityGrade || 'A',
      images: images || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const result = await db.collection('crops').insertOne(newCrop);
    const createdCrop = { ...newCrop, _id: result.insertedId };

    console.log('Crop created successfully:', createdCrop._id);
    res.status(201).json(createdCrop);

  } catch (error) {
    console.error('Error adding crop:', error);
    res.status(500).json({ 
      message: 'Server error: ' + (error.message || 'Unknown error'),
      error: error.toString()
    });
  }
});

// Update Crop Route
app.put('/api/crops/:cropId', authenticateToken, async (req, res) => {
  try {
    const { cropId } = req.params;
    const { name, type, quantity, price, description } = req.body;

    if (!cropId) {
      return res.status(400).json({ message: 'Crop ID is required.' });
    }

    const cropObjectId = new ObjectId(cropId);
    const crop = await db.collection('crops').findOne({ _id: cropObjectId });

    if (!crop) {
      return res.status(404).json({ message: 'Crop not found.' });
    }

    // Authorization: Only the farmer who owns the crop or an admin can update it
    if (req.user.role !== 'admin' && req.user.id !== crop.farmerId) {
      return res.status(403).json({ message: 'Forbidden: You can only update your own crops.' });
    }

    const updateDoc = {
      $set: {
        name: name || crop.name,
        type: type || crop.type,
        quantity: typeof quantity !== 'undefined' ? quantity : crop.quantity,
        price: typeof price !== 'undefined' ? price : crop.price,
        description: description !== undefined ? description : crop.description,
        updatedAt: new Date().toISOString()
      }
    };

    await db.collection('crops').updateOne({ _id: cropObjectId }, updateDoc);

    const updatedCrop = await db.collection('crops').findOne({ _id: cropObjectId });
    res.status(200).json(updatedCrop);

  } catch (error) {
    console.error('Error updating crop:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete Crop Route
app.delete('/api/crops/:cropId', authenticateToken, async (req, res) => {
  try {
    const { cropId } = req.params;

    if (!cropId) {
      return res.status(400).json({ message: 'Crop ID is required.' });
    }

    const cropObjectId = new ObjectId(cropId);
    const crop = await db.collection('crops').findOne({ _id: cropObjectId });

    if (!crop) {
      return res.status(404).json({ message: 'Crop not found.' });
    }

    // Authorization: Only the farmer who owns the crop or an admin can delete it
    if (req.user.role !== 'admin' && req.user.id !== crop.farmerId) {
      return res.status(403).json({ message: 'Forbidden: You can only delete your own crops.' });
    }

    await db.collection('crops').deleteOne({ _id: cropObjectId });

    res.status(204).send(); // No content for successful deletion

  } catch (error) {
    console.error('Error deleting crop:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update Company Route
app.put('/api/companies/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, phone, email, location } = req.body;

    if (!id) {
      return res.status(400).json({ message: 'Company ID is required.' });
    }

    const company = await db.collection('companies').findOne({ _id: new ObjectId(id) });

    if (!company) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    // Ensure only the company itself or an admin can update
    if (req.user.role !== 'admin' && req.user.id !== company.userId) {
      return res.status(403).json({ message: 'Forbidden: You can only update your own company entry.' });
    }

    const updateDoc = {
      $set: {
        name: name || company.name,
        address: address || company.address,
        phone: phone || company.phone,
        email: email || company.email,
        location: location || company.location,
        updatedAt: new Date().toISOString()
      }
    };

    await db.collection('companies').updateOne({ _id: new ObjectId(id) }, updateDoc);

    const updatedCompany = await db.collection('companies').findOne({ _id: new ObjectId(id) });

    res.status(200).json(updatedCompany);

  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete Company Route
app.delete('/api/companies/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: 'Company ID is required.' });
    }

    const company = await db.collection('companies').findOne({ _id: new ObjectId(id) });

    if (!company) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    // Ensure only the company itself or an admin can delete
    if (req.user.role !== 'admin' && req.user.id !== company.userId) {
      return res.status(403).json({ message: 'Forbidden: You can only delete your own company entry.' });
    }

    await db.collection('companies').deleteOne({ _id: new ObjectId(id) });

    res.status(204).send(); // No content for successful deletion

  } catch (error) {
    console.error('Error deleting company:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get All Companies Route (for selecting target companies in sales requests)
app.get('/api/companies', authenticateToken, async (req, res) => {
  try {
    const companies = await db.collection('companies').find({}).toArray();
    res.status(200).json(companies);
  } catch (error) {
    console.error('Error fetching all companies:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Company Search Route (Farmer Side)
app.get('/api/companies/search', authenticateToken, async (req, res) => {
  try {
    const { lat, lng, city } = req.query; // Added city
    const query = {};
    let parsedLat = lat ? parseFloat(lat) : undefined;
    let parsedLng = lng ? parseFloat(lng) : undefined;

    console.log(`Company search request received. Lat: ${lat}, Lng: ${lng}, City: ${city}`);

    // Hardcoded city coordinates for filtering if city is provided and no lat/lng
    const cityCoordinates = {
      'Chennai': [80.2707, 13.0827], // Longitude, Latitude
      'Bengaluru': [77.5946, 12.9716],
      'Mumbai': [72.8777, 19.0760],
      'Delhi': [77.2167, 28.6448],
      'Hyderabad': [78.4867, 17.3850],
      // Add more cities as needed
    };

    if (city && (!parsedLat || !parsedLng)) {
      const coords = cityCoordinates[city];
      if (coords) {
        parsedLng = coords[0];
        parsedLat = coords[1];
        console.log(`Geocoded city ${city} to: [${parsedLng}, ${parsedLat}] for search.`);
      } else {
        console.warn(`City ${city} not found in hardcoded coordinates. Skipping geospatial filter.`);
      }
    }

    if (parsedLat && parsedLng) { // Use parsedLat/Lng here to check if we have coordinates from any source
      if (isNaN(parsedLat) || isNaN(parsedLng)) {
        console.error(`Invalid lat/lng provided: lat=${lat}, lng=${lng}`);
        return res.status(400).json({ message: 'Invalid latitude or longitude format.' });
      }

      query['location'] = {
        $nearSphere: {
          $geometry: { type: "Point", coordinates: [parsedLng, parsedLat] },
          $maxDistance: 50000 // 50 kilometers
        }
      };
      console.log(`Added geospatial query for location: [${parsedLng}, ${parsedLat}] with maxDistance: 50km`);
    } else if (lat || lng) {
      console.warn(`Only one of lat/lng provided for search. Ignoring geospatial filter. Lat: ${lat}, Lng: ${lng}`);
    } else {
      console.log('No valid lat/lng or geocoded city location provided for search. Searching all companies.');
    }

    console.log('Final MongoDB query:', JSON.stringify(query));
    const companies = await db.collection('companies').find(query).toArray();
    console.log(`Found ${companies.length} companies.`);

    res.status(200).json(companies);
  } catch (error) {
    console.error('Error searching companies:', error);
    res.status(500).json({ message: 'Server error during company search.', details: error.message });
  }
});

// Get Company by User ID Route
app.get('/api/companies/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required.' });
    }

    // Only allow fetching if the requesting user's ID matches the userId, or if they are an admin
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Forbidden: You can only view your own company profile.' });
    }

    const company = await db.collection('companies').findOne({ userId: userId });

    if (!company) {
      return res.status(404).json({ message: 'Company profile not found for this user.' });
    }

    res.status(200).json(company);

  } catch (error) {
    console.error('Error fetching company by user ID:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Company by ID Route (for general company data)
app.get('/api/companies/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Explicitly handle the /search route being caught by the /:id dynamic route
    if (id === 'search') {
      console.warn('Attempted to access /api/companies/search via /api/companies/:id route. This should not happen if routes are ordered correctly.');
      return res.status(404).json({ message: 'Please use the /api/companies/search endpoint for company searches.' });
    }

    if (!id) {
      return res.status(400).json({ message: 'Company ID is required.' });
    }

    // Validate if the ID is a valid MongoDB ObjectId before attempting to query
    if (!ObjectId.isValid(id)) {
      console.error(`Invalid Company ID format received: ${id}`);
      return res.status(400).json({ message: 'Invalid Company ID format.' });
    }

    const company = await db.collection('companies').findOne({ _id: new ObjectId(id) });

    if (!company) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    res.status(200).json(company);

  } catch (error) {
    console.error('Error fetching company data by ID:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Blood Request Routes
app.post('/api/blood-requests/create', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'hospital') {
      return res.status(403).json({ message: 'Forbidden: Only hospitals can create blood requests.' });
    }

    const { targetHospitalId, bloodType, unitsRequested } = req.body;
    const requestingHospitalId = req.user.id; // The ID of the hospital user making the request

    if (!targetHospitalId || !bloodType || typeof unitsRequested === 'undefined' || unitsRequested <= 0) {
      return res.status(400).json({ message: 'Target Hospital ID, blood type, and valid units requested are required.' });
    }

    // Verify target hospital exists
    const targetHospital = await db.collection('hospitals').findOne({ userId: targetHospitalId });
    if (!targetHospital) {
      return res.status(404).json({ message: 'Target hospital not found.' });
    }

    const newBloodRequest = {
      requestingHospitalId: requestingHospitalId,
      targetHospitalId: targetHospital.userId, // Storing the userId of the target hospital
      bloodType,
      unitsRequested,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      responseMessage: null
    };

    const result = await db.collection('bloodRequests').insertOne(newBloodRequest);
    const createdRequest = { ...newBloodRequest, _id: result.insertedId };

    res.status(201).json(createdRequest);

  } catch (error) {
    console.error('Error creating blood request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Outgoing Blood Requests for a Hospital
app.get('/api/blood-requests/outgoing/:hospitalId', authenticateToken, async (req, res) => {
  try {
    const { hospitalId } = req.params;

    if (!hospitalId) {
      return res.status(400).json({ message: 'Hospital ID is required.' });
    }

    // Authorization: Only the requesting hospital or an admin can view outgoing requests
    if (req.user.role !== 'admin' && req.user.id !== hospitalId) {
      return res.status(403).json({ message: 'Forbidden: You can only view your own outgoing blood requests.' });
    }

    const outgoingRequests = await db.collection('bloodRequests').find({ requestingHospitalId: hospitalId }).toArray();

    res.status(200).json(outgoingRequests);

  } catch (error) {
    console.error('Error fetching outgoing blood requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Incoming Blood Requests for a Hospital
app.get('/api/blood-requests/incoming/:hospitalId', authenticateToken, async (req, res) => {
  try {
    const { hospitalId } = req.params;

    if (!hospitalId) {
      return res.status(400).json({ message: 'Hospital ID is required.' });
    }

    // Authorization: Only the target hospital or an admin can view incoming requests
    if (req.user.role !== 'admin' && req.user.id !== hospitalId) {
      return res.status(403).json({ message: 'Forbidden: You can only view your own incoming blood requests.' });
    }

    const incomingRequests = await db.collection('bloodRequests').find({ targetHospitalId: hospitalId }).toArray();

    res.status(200).json(incomingRequests);

  } catch (error) {
    console.error('Error fetching incoming blood requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Respond to a Blood Request
app.put('/api/blood-requests/:requestId/respond', authenticateToken, async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, responseMessage } = req.body; // status can be 'approved' or 'denied'

    if (!requestId || !status) {
      return res.status(400).json({ message: 'Request ID and status are required.' });
    }
    if (!['approved', 'denied'].includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be 'approved' or 'denied'.` });
    }

    const bloodRequest = await db.collection('bloodRequests').findOne({ _id: new ObjectId(requestId) });

    if (!bloodRequest) {
      return res.status(404).json({ message: 'Blood request not found.' });
    }

    // Authorization: Only the target hospital (receiving the request) or an admin can respond
    if (req.user.role !== 'admin' && req.user.id !== bloodRequest.targetHospitalId) {
      return res.status(403).json({ message: 'Forbidden: You can only respond to requests sent to your hospital.' });
    }

    // Prevent responding to already processed requests
    if (bloodRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Cannot respond to an already processed request.' });
    }

    const updateFields = {
      status,
      responseMessage: responseMessage || null,
      updatedAt: new Date().toISOString()
    };

    if (status === 'approved') {
      const respondingHospital = await db.collection('hospitals').findOne({ userId: bloodRequest.targetHospitalId });

      if (!respondingHospital) {
        console.error(`Responding hospital profile not found for userId: ${bloodRequest.targetHospitalId}`);
        return res.status(500).json({ message: 'Responding hospital profile not found.' });
      }

      let updatedBloodInventory = [...respondingHospital.bloodInventory || []];
      const bloodTypeIndex = updatedBloodInventory.findIndex(item => item.bloodType === bloodRequest.bloodType);

      if (bloodTypeIndex > -1) {
        if (updatedBloodInventory[bloodTypeIndex].units >= bloodRequest.unitsRequested) {
          updatedBloodInventory[bloodTypeIndex].units -= bloodRequest.unitsRequested;
          updatedBloodInventory[bloodTypeIndex].lastUpdated = new Date().toISOString();

          await db.collection('hospitals').updateOne(
            { userId: bloodRequest.targetHospitalId },
            { $set: { bloodInventory: updatedBloodInventory, updatedAt: new Date().toISOString() } }
          );
          updateFields.status = 'fulfilled'; // Mark as fulfilled if inventory updated
        } else {
          return res.status(400).json({ message: 'Insufficient blood units in inventory to fulfill request.' });
        }
      } else {
        return res.status(400).json({ message: 'Blood type not found in hospital inventory.' });
      }
    }

    await db.collection('bloodRequests').updateOne(
      { _id: new ObjectId(requestId) },
      { $set: updateFields }
    );

    const updatedBloodRequest = await db.collection('bloodRequests').findOne({ _id: new ObjectId(requestId) });
    res.status(200).json(updatedBloodRequest);

  } catch (error) {
    console.error('Error responding to blood request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Patient Routes
// No need for a separate Patient Routes comment block here, as search is now correctly placed

// Create SOS Request (Patient Side)
app.post('/api/sos/create', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'patient') {
      return res.status(403).json({ message: 'Forbidden: Only patients can create SOS requests.' });
    }

    const { bloodType, urgency, message, lat, lng } = req.body;
    const patientId = req.user.id;

    if (!bloodType || !urgency || !lat || !lng) {
      return res.status(400).json({ message: 'Blood type, urgency, and location (lat/lng) are required for SOS.' });
    }

    const patientLocation = { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] };

    const newSOSRequest = {
      patientId,
      bloodType,
      urgency,
      message: message || null,
      location: patientLocation,
      status: 'active', // Initial status
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      // Removed hospitalResponses from the initial patient SOS creation
    };

    const result = await db.collection('sos_requests').insertOne(newSOSRequest);
    const createdSOSRequest = { ...newSOSRequest, _id: result.insertedId };

    // Find nearby hospitals and add them to hospitalResponses
    // This part will now be handled separately for hospitals to view, not stored in the patient's SOS document directly
    // Max distance in meters (e.g., 50000 meters = 50 km)
    const nearbyHospitals = await db.collection('hospitals').find({
      location: {
        $nearSphere: {
          $geometry: patientLocation,
          $maxDistance: 50000 // 50 kilometers
        }
      }
    }).toArray();

    if (nearbyHospitals.length > 0) {
      const hospitalResponses = nearbyHospitals.map(hospital => ({
        hospitalId: hospital.userId, // Link to the hospital user ID
        status: 'pending',
        responseMessage: null,
        respondedAt: new Date().toISOString()
      }));

      // Update the SOS request to include hospitalResponses. This is where it was being added.
      // Since we want to remove this from the patient's view, we will remove this update.
      // However, we still need to record which hospitals were notified.
      // For now, we will assume the SOS is just created and hospitals will query for it.

      // To address the issue of hospitals not seeing initial responses, we need to add the hospitalResponses
      // to the SOS document, but ensure the frontend type definition will prevent issues on the patient side.
      await db.collection('sos_requests').updateOne(
        { _id: createdSOSRequest._id },
        { $set: { hospitalResponses: hospitalResponses, updatedAt: new Date().toISOString() } }
      );
      createdSOSRequest.hospitalResponses = hospitalResponses; // Keep for backend processing, type removed from frontend
    }

    res.status(201).json(createdSOSRequest);

  } catch (error) {
    console.error('Error creating SOS request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Incoming SOS Requests for a Hospital
app.get('/api/sos/hospital/:hospitalId', authenticateToken, async (req, res) => {
  try {
    const { hospitalId } = req.params;

    if (!hospitalId) {
      return res.status(400).json({ message: 'Hospital ID is required.' });
    }

    // Authorization: Only the target hospital or an admin can view incoming SOS requests
    if (req.user.role !== 'admin' && req.user.id !== hospitalId) {
      return res.status(403).json({ message: 'Forbidden: You can only view SOS requests for your hospital.' });
    }

    const incomingSOSRequests = await db.collection('sos_requests').find({
      'hospitalResponses.hospitalId': hospitalId,
      'hospitalResponses.status': 'pending' // Only show pending requests for this hospital
    }).toArray();

    res.status(200).json(incomingSOSRequests);

  } catch (error) {
    console.error('Error fetching incoming SOS requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Respond to an SOS Request (Hospital Side)
app.put('/api/sos/:sosId/respond', authenticateToken, async (req, res) => {
  try {
    const { sosId } = req.params;
    const { status, responseMessage } = req.body; // status can be 'accepted' or 'denied'
    const hospitalId = req.user.id; // The ID of the hospital user responding

    if (!sosId || !status) {
      return res.status(400).json({ message: 'SOS ID and status are required.' });
    }
    if (!['accepted', 'denied'].includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be 'accepted' or 'denied'.` });
    }

    const sosRequest = await db.collection('sos_requests').findOne({ _id: new ObjectId(sosId) });

    if (!sosRequest) {
      return res.status(404).json({ message: 'SOS request not found.' });
    }

    // Ensure the responding hospital is one of the target hospitals for this SOS
    const hospitalResponseIndex = sosRequest.hospitalResponses.findIndex(hr => hr.hospitalId === hospitalId);
    if (hospitalResponseIndex === -1) {
      return res.status(403).json({ message: 'Forbidden: You are not authorized to respond to this SOS request.' });
    }
    
    // Prevent responding to an already responded request
    if (sosRequest.hospitalResponses[hospitalResponseIndex].status !== 'pending') {
      return res.status(400).json({ message: 'Cannot respond to an already processed SOS for your hospital.' });
    }

    let updateDoc = {
      $set: {
        updatedAt: new Date().toISOString(),
        [`hospitalResponses.${hospitalResponseIndex}.status`]: status,
        [`hospitalResponses.${hospitalResponseIndex}.responseMessage`]: responseMessage || null,
        [`hospitalResponses.${hospitalResponseIndex}.respondedAt`]: new Date().toISOString()
      }
    };

    if (status === 'accepted') {
      const bloodTypeNeeded = sosRequest.bloodType;
      const hospital = await db.collection('hospitals').findOne({ userId: hospitalId });

      if (!hospital) {
        console.error(`Responding hospital profile not found for userId: ${hospitalId}`);
        return res.status(500).json({ message: 'Responding hospital profile not found.' });
      }

      let updatedBloodInventory = [...hospital.bloodInventory || []];
      const bloodTypeIndex = updatedBloodInventory.findIndex(item => item.bloodType === bloodTypeNeeded);

      // For SOS, assume 1 unit is requested for simplicity, or we can add unitsNeeded to SOS schema
      const unitsToDecrement = 1; // Or sosRequest.unitsRequested if added to schema

      if (bloodTypeIndex > -1 && updatedBloodInventory[bloodTypeIndex].units >= unitsToDecrement) {
        updatedBloodInventory[bloodTypeIndex].units -= unitsToDecrement;
        updatedBloodInventory[bloodTypeIndex].lastUpdated = new Date().toISOString();

        await db.collection('hospitals').updateOne(
          { userId: hospitalId },
          { $set: { bloodInventory: updatedBloodInventory, updatedAt: new Date().toISOString() } }
        );

        // Optionally, if one hospital accepts, we might mark the overall SOS as resolved
        // or notify other hospitals that it's been handled.
        // For now, we'll just update this hospital's response.
        // You might want to update the main sosRequest.status to 'resolved' here if all units are fulfilled.
      } else {
        // If blood is insufficient, deny the request even if hospital tried to accept
        updateDoc.$set[`hospitalResponses.${hospitalResponseIndex}.status`] = 'denied';
        updateDoc.$set[`hospitalResponses.${hospitalResponseIndex}.responseMessage`] = 'Insufficient blood inventory.';
        return res.status(400).json({ message: 'Insufficient blood inventory to fulfill SOS request.' });
      }
    }

    await db.collection('sos_requests').updateOne(
      { _id: new ObjectId(sosId) },
      updateDoc
    );

    const updatedSOSRequest = await db.collection('sos_requests').findOne({ _id: new ObjectId(sosId) });
    res.status(200).json(updatedSOSRequest);

  } catch (error) {
    console.error('Error responding to SOS request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// AI Routes
app.post('/api/ai/chat', authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required for chat.' });
    }

    const chatPrompt = `You are a helpful chatbot for a blood donation and health management system. Your purpose is to provide general, basic health information and guide users to relevant sections of the application or professional help. You must not provide specific medical advice, diagnoses, or treatment plans. If a user asks for specific medical advice, instruct them to consult a healthcare professional. Provide concise and relevant answers.

Here are some examples of what you can do:
- Explain different blood types and their compatibility.
- Describe the process of blood donation.
- Provide general information about common health conditions (e.g., symptoms of anemia, benefits of a balanced diet).
- Guide users on how to use the SOS feature or find nearby hospitals.

User: ${message}

Chatbot:`;

    const result = await model.generateContent(chatPrompt);
    const response = await result.response;
    const text = response.text();

    res.json({ response: text });

  } catch (error) {
    console.error('Error in chat with Gemini API:', error);
    res.status(500).json({ message: 'Server error during AI chat.', details: error.message });
  }
});

app.post('/api/ai/analyze-report', authenticateToken, async (req, res) => {
  try {
    const { reportText } = req.body;

    if (!reportText) {
      return res.status(400).json({ message: 'Report text is required for AI analysis.' });
    }

    // Construct the prompt for the Gemini model
    const prompt = `Analyze the following health report text and extract the key information in a JSON format. The JSON should contain:
- patientName (string): The name of the patient, or "Unknown" if not specified.
- summary (string): A concise summary of the report's main findings and overall health status.
- importantTopics (array of strings): A list of 3-5 important topics or main outcomes mentioned in the report.
- recommendations (array of strings): Any recommendations or next steps suggested in the report.
- urgency (string): 'critical', 'urgent', 'moderate', or 'low' based on the report's findings.
- bloodTestResults (object, optional): An object containing specific blood test results if available, e.g., { bloodType: "O+", hemoglobin: 12.5, whiteBloodCells: 7000, platelets: 200000 }.

Health Report:
"""
${reportText}
"""

Ensure the output is a valid JSON object.`;

    console.log('Sending prompt to Gemini API...');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log('Received raw text from Gemini API:', text);

    // Attempt to parse the JSON response from Gemini
    let analysis;
    try {
      // Gemini might wrap the JSON in markdown code block, so try to extract it
      const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch && jsonMatch[1]) {
        analysis = JSON.parse(jsonMatch[1]);
      } else {
        analysis = JSON.parse(text);
      }
    } catch (parseError) {
      console.error('Error parsing Gemini API response JSON:', parseError);
      return res.status(500).json({ message: 'Failed to parse AI analysis response.', details: parseError.message });
    }

    res.json(analysis);

  } catch (error) {
    console.error('Error analyzing report with Gemini API:', error);
    // Log the full error object for detailed debugging
    console.error(error);
    res.status(500).json({ message: 'Server error during AI report analysis.', details: error.message });
  }
});

// Get SOS Requests for a Patient
app.get('/api/sos/patient/:patientId', authenticateToken, async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!patientId) {
      return res.status(400).json({ message: 'Patient ID is required.' });
    }

    // Authorization: Only the patient themselves or an admin can view their SOS requests
    if (req.user.role !== 'admin' && req.user.id !== patientId) {
      return res.status(403).json({ message: 'Forbidden: You can only view your own SOS requests.' });
    }

    const patientSOSRequests = await db.collection('sos_requests').find({ patientId: patientId }).toArray();

    res.status(200).json(patientSOSRequests);

  } catch (error) {
    console.error('Error fetching patient SOS requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// New route for sending blood request SMS (simulated)
app.post('/api/sms/send-blood-request', authenticateToken, async (req, res) => {
  try {
    const { targetHospitalPhone, patientBloodType, patientName, message } = req.body;

    if (!targetHospitalPhone || !patientBloodType || !patientName || !message) {
      return res.status(400).json({ message: 'All required fields (hospital phone, patient blood type, patient name, message) are needed.' });
    }

    console.log(`--- ATTEMPTING TO SEND REAL SMS VIA TWILIO ---`);
    console.log(`To: ${targetHospitalPhone}`);
    console.log(`From: Patient ${patientName}`);
    console.log(`Blood Type Requested: ${patientBloodType}`);
    console.log(`Message: ${message}`);

    try {
      // Ensure the phone number is in E.164 format (e.g., +91XXXXXXXXXX)
      const formattedTargetPhone = targetHospitalPhone.startsWith(TWILIO_PHONE_NUMBER_PREFIX)
                                    ? targetHospitalPhone
                                    : `${TWILIO_PHONE_NUMBER_PREFIX}${targetHospitalPhone}`;

      const twilioResponse = await twilioClient.messages.create({
        body: message,
        messagingServiceSid: TWILIO_MESSAGING_SERVICE_SID,
        to: formattedTargetPhone // Use the formatted phone number
      });

      console.log(`SMS successfully sent via Twilio. SID: ${twilioResponse.sid}`);
      res.status(200).json({ message: 'SMS blood request successfully sent.', twilioSid: twilioResponse.sid });

    } catch (twilioError) {
      console.error('Error sending real SMS via Twilio:', twilioError);
      // It's important to handle Twilio errors and decide how to respond to the frontend
      // For now, we'll log and return a 500 error.
      res.status(500).json({ message: 'Failed to send SMS via Twilio.', details: twilioError.message });
    }
  } catch (error) {
    console.error('Error sending simulated SMS:', error);
    res.status(500).json({ message: 'Server error during SMS simulation.', details: error.message });
  }
});

// ============================================
// COMPANY PORTAL ROUTES
// ============================================

// Get crops by farmer ID
app.get('/api/crops/farmer/:farmerId', authenticateToken, async (req, res) => {
  try {
    const { farmerId } = req.params;
    
    if (!farmerId) {
      return res.status(400).json({ message: 'Farmer ID is required' });
    }

    // Authorization: Only the farmer or an admin can view their crops
    if (req.user.role !== 'admin' && req.user.id !== farmerId) {
      return res.status(403).json({ message: 'Forbidden: You can only view your own crops' });
    }

    const crops = await db.collection('crops').find({ farmerId }).sort({ createdAt: -1 }).toArray();
    res.status(200).json(crops);
  } catch (error) {
    console.error('Error fetching farmer crops:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Marketplace - Get all available crops with filters
app.get('/api/crops/marketplace', authenticateToken, async (req, res) => {
  try {
    const { cropName, category, minPrice, maxPrice, minQuantity, city } = req.query;
    const query = { status: 'available' };

    if (cropName) {
      query.name = { $regex: cropName, $options: 'i' };
    }
    if (category) {
      query.category = category;
    }
    if (minPrice || maxPrice) {
      query.pricePerUnit = {};
      if (minPrice) query.pricePerUnit.$gte = parseFloat(minPrice);
      if (maxPrice) query.pricePerUnit.$lte = parseFloat(maxPrice);
    }
    if (minQuantity) {
      query.quantity = { $gte: parseFloat(minQuantity) };
    }

    const crops = await db.collection('crops').find(query).toArray();

    // If city is provided, filter by location (simplified - in production, use geospatial query)
    let filteredCrops = crops;
    if (city) {
      // For now, just return all crops. In production, implement geospatial filtering
      filteredCrops = crops;
    }

    // Populate farmer names - try farmers collection first, then users collection
    for (let crop of filteredCrops) {
      if (!crop.farmerName) {
        try {
          // Try farmers collection first
          const farmer = await db.collection('farmers').findOne({ _id: new ObjectId(crop.farmerId) });
          if (farmer) {
            crop.farmerName = farmer.name;
          } else {
            // Try users collection (if farmer is stored there)
            const farmerUser = await db.collection('users').findOne({ _id: crop.farmerId, role: 'farmer' });
            if (farmerUser) {
              crop.farmerName = farmerUser.name;
            }
          }
        } catch (err) {
          console.error('Error populating farmer name:', err);
          // If crop already has farmerName, keep it
          if (!crop.farmerName) {
            crop.farmerName = 'Unknown Farmer';
          }
        }
      }
    }

    res.status(200).json(filteredCrops);
  } catch (error) {
    console.error('Error fetching marketplace crops:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get crop by ID with full details (for company portal)
app.get('/api/crops/detail/:cropId', authenticateToken, async (req, res) => {
  try {
    const { cropId } = req.params;
    const crop = await db.collection('crops').findOne({ _id: new ObjectId(cropId) });
    
    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }

    // Populate farmer name
    const farmer = await db.collection('farmers').findOne({ _id: new ObjectId(crop.farmerId) });
    if (farmer) {
      crop.farmerName = farmer.name;
    }

    res.status(200).json(crop);
  } catch (error) {
    console.error('Error fetching crop:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get farmer profile
app.get('/api/farmers/:farmerId/profile', authenticateToken, async (req, res) => {
  try {
    const { farmerId } = req.params;
    
    // Try to find farmer by _id or userId
    let farmer = null;
    try {
      farmer = await db.collection('farmers').findOne({ _id: new ObjectId(farmerId) });
    } catch (err) {
      // If ObjectId conversion fails, try finding by userId
      farmer = await db.collection('farmers').findOne({ userId: farmerId });
    }
    
    // If still not found, try by userId
    if (!farmer) {
      farmer = await db.collection('farmers').findOne({ userId: farmerId });
    }
    
    if (!farmer) {
      return res.status(404).json({ message: 'Farmer not found' });
    }

    // Return farmer profile (mock data for some fields, but use actual phone)
    const profile = {
      id: farmer.userId || farmer._id.toString(),
      name: farmer.name,
      location: 'Delhi, India', // Mock - could be stored in farmer profile
      farmArea: 5, // Mock
      cropTypes: ['Wheat', 'Rice', 'Maize'], // Mock
      certifications: ['Organic Certified'], // Mock
      rating: 4.5, // Mock
      reviews: 12, // Mock
      phone: farmer.phone || null, // Use actual phone from farmer record
      email: farmer.email
    };

    res.status(200).json(profile);
  } catch (error) {
    console.error('Error fetching farmer profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get price history for a crop
app.get('/api/crops/:cropId/price-history', authenticateToken, async (req, res) => {
  try {
    const { cropId } = req.params;
    // Mock price history - in production, store price changes
    const priceHistory = [
      { date: '2024-01-01', price: 45 },
      { date: '2024-02-01', price: 48 },
      { date: '2024-03-01', price: 47 },
      { date: '2024-04-01', price: 50 },
      { date: '2024-05-01', price: 52 }
    ];
    res.status(200).json(priceHistory);
  } catch (error) {
    console.error('Error fetching price history:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bids Routes
app.post('/api/bids', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'company') {
      return res.status(403).json({ message: 'Only companies can place bids' });
    }

    const { cropId, offeredPrice, quantity, message, expiryDate } = req.body;

    if (!cropId || !offeredPrice || !quantity) {
      return res.status(400).json({ message: 'Crop ID, offered price, and quantity are required' });
    }

    const crop = await db.collection('crops').findOne({ _id: new ObjectId(cropId) });
    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }

    const company = await db.collection('companies').findOne({ userId: req.user.id });

    const newBid = {
      cropId,
      cropName: crop.name,
      companyId: req.user.id,
      companyName: company?.name || req.user.name,
      farmerId: crop.farmerId,
      offeredPrice: parseFloat(offeredPrice),
      quantity: parseFloat(quantity),
      totalPrice: parseFloat(offeredPrice) * parseFloat(quantity),
      status: 'pending',
      message: message || null,
      expiryDate: expiryDate || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const result = await db.collection('bids').insertOne(newBid);
    const createdBid = { ...newBid, _id: result.insertedId };

    res.status(201).json(createdBid);
  } catch (error) {
    console.error('Error creating bid:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/bids/company/:companyId', authenticateToken, async (req, res) => {
  try {
    const { companyId } = req.params;
    if (req.user.id !== companyId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const bids = await db.collection('bids').find({ companyId }).toArray();
    res.status(200).json(bids);
  } catch (error) {
    console.error('Error fetching bids:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/bids/company/:companyId/history', authenticateToken, async (req, res) => {
  try {
    const { companyId } = req.params;
    if (req.user.id !== companyId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const bids = await db.collection('bids').find({ companyId, status: { $in: ['accepted', 'rejected', 'withdrawn', 'expired'] } }).toArray();
    res.status(200).json(bids);
  } catch (error) {
    console.error('Error fetching bid history:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get bids by farmer ID (for farmer portal)
app.get('/api/bids/farmer/:farmerId', authenticateToken, async (req, res) => {
  try {
    const { farmerId } = req.params;
    if (req.user.id !== farmerId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const bids = await db.collection('bids').find({ farmerId, status: { $in: ['pending', 'active'] } }).toArray();
    res.status(200).json(bids);
  } catch (error) {
    console.error('Error fetching farmer bids:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/bids/:bidId', authenticateToken, async (req, res) => {
  try {
    const { bidId } = req.params;
    const bid = await db.collection('bids').findOne({ _id: new ObjectId(bidId) });

    if (!bid) {
      return res.status(404).json({ message: 'Bid not found' });
    }

    // Allow both company (who placed bid) and farmer (who owns the crop) to update bid
    const isCompanyOwner = bid.companyId === req.user.id;
    const isFarmerOwner = bid.farmerId === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isCompanyOwner && !isFarmerOwner && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden: You can only update bids you own or received' });
    }

    // If farmer is accepting/rejecting, update respondedAt
    const updates = {
      ...req.body,
      updatedAt: new Date().toISOString()
    };

    if ((req.body.status === 'accepted' || req.body.status === 'rejected') && isFarmerOwner) {
      updates.respondedAt = new Date().toISOString();
      
      // If bid is accepted, create wallet transaction for farmer
      if (req.body.status === 'accepted') {
        const transactionAmount = bid.totalPrice || (bid.offeredPrice * bid.quantity);
        const newTransaction = {
          farmerId: bid.farmerId,
          type: 'credit',
          amount: transactionAmount,
          description: `Bid accepted for ${bid.cropName} - ${bid.quantity} units`,
          status: 'completed',
          relatedBidId: bidId,
          date: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };
        
        await db.collection('walletTransactions').insertOne(newTransaction);
        
        // Update or create wallet balance for farmer
        const wallet = await db.collection('wallets').findOne({ farmerId: bid.farmerId });
        if (wallet) {
          await db.collection('wallets').updateOne(
            { farmerId: bid.farmerId },
            { 
              $set: { 
                balance: (wallet.balance || 0) + transactionAmount,
                updatedAt: new Date().toISOString()
              }
            }
          );
        } else {
          await db.collection('wallets').insertOne({
            farmerId: bid.farmerId,
            balance: transactionAmount,
            currency: 'INR',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
        
        // Create purchase order
        const poNumber = `PO-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        const approvalWorkflow = [
          { level: 1, approverId: bid.companyId, approverName: bid.companyName, status: 'approved', required: true, approvedAt: new Date().toISOString() }
        ];
        
        const crop = await db.collection('crops').findOne({ _id: new ObjectId(bid.cropId) });
        
        const newPO = {
          poNumber,
          companyId: bid.companyId,
          cropId: bid.cropId,
          cropName: bid.cropName,
          farmerId: bid.farmerId,
          farmerName: bid.farmerName,
          quantity: bid.quantity,
          unitPrice: bid.offeredPrice,
          totalPrice: transactionAmount,
          deliveryAddress: 'To be confirmed',
          deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'approved',
          approvalWorkflow,
          currentApprovalLevel: 1,
          relatedBidId: bidId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: bid.companyId
        };
        
        await db.collection('procurementOrders').insertOne(newPO);
        
        // Update crop quantity
        if (crop) {
          await db.collection('crops').updateOne(
            { _id: new ObjectId(bid.cropId) },
            { 
              $set: { 
                quantity: Math.max(0, crop.quantity - bid.quantity),
                updatedAt: new Date().toISOString()
              } 
            }
          );
        }
      }
    }

    if (updates.offeredPrice && updates.quantity) {
      updates.totalPrice = parseFloat(updates.offeredPrice) * parseFloat(updates.quantity);
    }

    await db.collection('bids').updateOne({ _id: new ObjectId(bidId) }, { $set: updates });
    const updatedBid = await db.collection('bids').findOne({ _id: new ObjectId(bidId) });

    res.status(200).json(updatedBid);
  } catch (error) {
    console.error('Error updating bid:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/bids/:bidId', authenticateToken, async (req, res) => {
  try {
    const { bidId } = req.params;
    const bid = await db.collection('bids').findOne({ _id: new ObjectId(bidId) });

    if (!bid) {
      return res.status(404).json({ message: 'Bid not found' });
    }

    if (bid.companyId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await db.collection('bids').updateOne(
      { _id: new ObjectId(bidId) },
      { $set: { status: 'withdrawn', updatedAt: new Date().toISOString() } }
    );

    res.status(200).json({ message: 'Bid withdrawn successfully' });
  } catch (error) {
    console.error('Error withdrawing bid:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Procurement Orders Routes
app.post('/api/procurement-orders', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'company') {
      return res.status(403).json({ message: 'Only companies can create POs' });
    }

    const { cropId, farmerId, quantity, unitPrice, totalPrice, deliveryAddress, deliveryDate, notes } = req.body;

    if (!cropId || !farmerId || !quantity || !unitPrice || !deliveryAddress || !deliveryDate) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    const poNumber = `PO-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Mock approval workflow - in production, fetch from company settings
    const approvalWorkflow = [
      { level: 1, approverId: req.user.id, approverName: req.user.name, status: 'pending', required: true },
      { level: 2, approverId: req.user.id, approverName: req.user.name, status: 'pending', required: false }
    ];

    const newPO = {
      poNumber,
      companyId: req.user.id,
      cropId,
      farmerId,
      quantity: parseFloat(quantity),
      unitPrice: parseFloat(unitPrice),
      totalPrice: parseFloat(totalPrice) || parseFloat(quantity) * parseFloat(unitPrice),
      deliveryAddress,
      deliveryDate,
      status: 'draft',
      approvalWorkflow,
      currentApprovalLevel: 0,
      notes: notes || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: req.user.id
    };

    const result = await db.collection('procurementOrders').insertOne(newPO);
    const createdPO = { ...newPO, _id: result.insertedId };

    res.status(201).json(createdPO);
  } catch (error) {
    console.error('Error creating PO:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/procurement-orders/company/:companyId', authenticateToken, async (req, res) => {
  try {
    const { companyId } = req.params;
    if (req.user.id !== companyId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const orders = await db.collection('procurementOrders').find({ companyId }).toArray();
    
    // Populate crop and farmer names
    for (let order of orders) {
      const crop = await db.collection('crops').findOne({ _id: new ObjectId(order.cropId) });
      if (crop) order.cropName = crop.name;
      
      const farmer = await db.collection('farmers').findOne({ _id: new ObjectId(order.farmerId) });
      if (farmer) order.farmerName = farmer.name;
    }

    res.status(200).json(orders);
  } catch (error) {
    console.error('Error fetching POs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/procurement-orders/:poId', authenticateToken, async (req, res) => {
  try {
    const { poId } = req.params;
    const order = await db.collection('procurementOrders').findOne({ _id: new ObjectId(poId) });

    if (!order) {
      return res.status(404).json({ message: 'PO not found' });
    }

    if (order.companyId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error('Error fetching PO:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/procurement-orders/:poId/approve', authenticateToken, async (req, res) => {
  try {
    const { poId } = req.params;
    const { approvalLevel, comments } = req.body;

    const order = await db.collection('procurementOrders').findOne({ _id: new ObjectId(poId) });

    if (!order) {
      return res.status(404).json({ message: 'PO not found' });
    }

    const step = order.approvalWorkflow[approvalLevel - 1];
    if (!step || step.approverId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to approve at this level' });
    }

    order.approvalWorkflow[approvalLevel - 1].status = 'approved';
    order.approvalWorkflow[approvalLevel - 1].comments = comments || null;
    order.approvalWorkflow[approvalLevel - 1].approvedAt = new Date().toISOString();
    order.currentApprovalLevel = approvalLevel;

    // Check if all required steps are approved
    const allRequiredApproved = order.approvalWorkflow
      .filter(s => s.required)
      .every(s => s.status === 'approved');

    if (allRequiredApproved) {
      order.status = 'approved';
    }

    order.updatedAt = new Date().toISOString();

    await db.collection('procurementOrders').updateOne(
      { _id: new ObjectId(poId) },
      { $set: order }
    );

    res.status(200).json(order);
  } catch (error) {
    console.error('Error approving PO:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/procurement-orders/:poId/reject', authenticateToken, async (req, res) => {
  try {
    const { poId } = req.params;
    const { approvalLevel, comments } = req.body;

    const order = await db.collection('procurementOrders').findOne({ _id: new ObjectId(poId) });

    if (!order) {
      return res.status(404).json({ message: 'PO not found' });
    }

    const step = order.approvalWorkflow[approvalLevel - 1];
    if (!step || step.approverId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to reject at this level' });
    }

    order.approvalWorkflow[approvalLevel - 1].status = 'rejected';
    order.approvalWorkflow[approvalLevel - 1].comments = comments;
    order.approvalWorkflow[approvalLevel - 1].approvedAt = new Date().toISOString();
    order.status = 'rejected';
    order.updatedAt = new Date().toISOString();

    await db.collection('procurementOrders').updateOne(
      { _id: new ObjectId(poId) },
      { $set: order }
    );

    res.status(200).json(order);
  } catch (error) {
    console.error('Error rejecting PO:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Saved Searches Routes
app.post('/api/saved-searches', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'company') {
      return res.status(403).json({ message: 'Only companies can create saved searches' });
    }

    const { companyId, name, filters, alertEnabled, alertFrequency } = req.body;

    if (!name || !filters) {
      return res.status(400).json({ message: 'Name and filters are required' });
    }

    const newSearch = {
      companyId: req.user.id,
      name,
      filters,
      alertEnabled: alertEnabled || false,
      alertFrequency: alertEnabled ? (alertFrequency || 'daily') : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const result = await db.collection('savedSearches').insertOne(newSearch);
    const createdSearch = { ...newSearch, _id: result.insertedId };

    res.status(201).json(createdSearch);
  } catch (error) {
    console.error('Error creating saved search:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/saved-searches/company/:companyId', authenticateToken, async (req, res) => {
  try {
    const { companyId } = req.params;
    if (req.user.id !== companyId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const searches = await db.collection('savedSearches').find({ companyId }).toArray();
    res.status(200).json(searches);
  } catch (error) {
    console.error('Error fetching saved searches:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/saved-searches/:searchId', authenticateToken, async (req, res) => {
  try {
    const { searchId } = req.params;
    const search = await db.collection('savedSearches').findOne({ _id: new ObjectId(searchId) });

    if (!search) {
      return res.status(404).json({ message: 'Search not found' });
    }

    if (search.companyId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updates = {
      ...req.body,
      updatedAt: new Date().toISOString()
    };

    await db.collection('savedSearches').updateOne(
      { _id: new ObjectId(searchId) },
      { $set: updates }
    );

    const updatedSearch = await db.collection('savedSearches').findOne({ _id: new ObjectId(searchId) });
    res.status(200).json(updatedSearch);
  } catch (error) {
    console.error('Error updating saved search:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/saved-searches/:searchId', authenticateToken, async (req, res) => {
  try {
    const { searchId } = req.params;
    const search = await db.collection('savedSearches').findOne({ _id: new ObjectId(searchId) });

    if (!search) {
      return res.status(404).json({ message: 'Search not found' });
    }

    if (search.companyId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await db.collection('savedSearches').deleteOne({ _id: new ObjectId(searchId) });
    res.status(200).json({ message: 'Search deleted successfully' });
  } catch (error) {
    console.error('Error deleting saved search:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/saved-searches/:searchId/run', authenticateToken, async (req, res) => {
  try {
    const { searchId } = req.params;
    const search = await db.collection('savedSearches').findOne({ _id: new ObjectId(searchId) });

    if (!search) {
      return res.status(404).json({ message: 'Search not found' });
    }

    if (search.companyId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Build query from filters
    const query = { status: 'available' };
    if (search.filters.cropName) {
      query.name = { $regex: search.filters.cropName, $options: 'i' };
    }
    if (search.filters.category) {
      query.category = search.filters.category;
    }
    if (search.filters.minPrice || search.filters.maxPrice) {
      query.pricePerUnit = {};
      if (search.filters.minPrice) query.pricePerUnit.$gte = search.filters.minPrice;
      if (search.filters.maxPrice) query.pricePerUnit.$lte = search.filters.maxPrice;
    }
    if (search.filters.minQuantity) {
      query.quantity = { $gte: search.filters.minQuantity };
    }

    const results = await db.collection('crops').find(query).toArray();
    const matchCount = results.length;

    // Update search with last run time and match count
    await db.collection('savedSearches').updateOne(
      { _id: new ObjectId(searchId) },
      { 
        $set: { 
          lastRun: new Date().toISOString(),
          matchCount,
          updatedAt: new Date().toISOString()
        } 
      }
    );

    res.status(200).json(results);
  } catch (error) {
    console.error('Error running saved search:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Negotiation Chat Routes
app.get('/api/negotiations/bid/:bidId', authenticateToken, async (req, res) => {
  try {
    const { bidId } = req.params;
    let chat = await db.collection('negotiationChats').findOne({ bidId });

    if (!chat) {
      // Create new chat if it doesn't exist
      const bid = await db.collection('bids').findOne({ _id: new ObjectId(bidId) });
      if (!bid) {
        return res.status(404).json({ message: 'Bid not found' });
      }

      chat = {
        bidId,
        participants: {
          companyId: bid.companyId,
          farmerId: bid.farmerId
        },
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const result = await db.collection('negotiationChats').insertOne(chat);
      chat._id = result.insertedId;
    }

    res.status(200).json(chat);
  } catch (error) {
    console.error('Error fetching chat:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/negotiations/bid/:bidId/message', authenticateToken, async (req, res) => {
  try {
    const { bidId } = req.params;
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    let chat = await db.collection('negotiationChats').findOne({ bidId });

    if (!chat) {
      const bid = await db.collection('bids').findOne({ _id: new ObjectId(bidId) });
      if (!bid) {
        return res.status(404).json({ message: 'Bid not found' });
      }

      chat = {
        bidId,
        participants: {
          companyId: bid.companyId,
          farmerId: bid.farmerId
        },
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const result = await db.collection('negotiationChats').insertOne(chat);
      chat._id = result.insertedId;
    }

    const newMessage = {
      id: new ObjectId().toString(),
      message,
      sender: chat.participants.companyId === req.user.id ? 'user' : 'bot',
      timestamp: new Date().toISOString()
    };

    chat.messages.push(newMessage);
    chat.updatedAt = new Date().toISOString();

    await db.collection('negotiationChats').updateOne(
      { _id: chat._id },
      { $set: chat }
    );

    res.status(200).json(chat);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Buy Now Route
app.post('/api/crops/:cropId/buy-now', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'company') {
      return res.status(403).json({ message: 'Only companies can buy now' });
    }

    const { cropId } = req.params;
    const { quantity, deliveryAddress } = req.body;

    if (!quantity || !deliveryAddress) {
      return res.status(400).json({ message: 'Quantity and delivery address are required' });
    }

    const crop = await db.collection('crops').findOne({ _id: new ObjectId(cropId) });
    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }

    if (crop.quantity < parseFloat(quantity)) {
      return res.status(400).json({ message: 'Insufficient quantity available' });
    }

    // Create PO directly
    const poNumber = `PO-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const approvalWorkflow = [
      { level: 1, approverId: req.user.id, approverName: req.user.name, status: 'approved', required: true, approvedAt: new Date().toISOString() }
    ];

    const newPO = {
      poNumber,
      companyId: req.user.id,
      cropId,
      cropName: crop.name,
      farmerId: crop.farmerId,
      farmerName: crop.farmerName,
      quantity: parseFloat(quantity),
      unitPrice: crop.pricePerUnit,
      totalPrice: parseFloat(quantity) * crop.pricePerUnit,
      deliveryAddress,
      deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Default 7 days
      status: 'approved',
      approvalWorkflow,
      currentApprovalLevel: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: req.user.id
    };

    const result = await db.collection('procurementOrders').insertOne(newPO);
    const createdPO = { ...newPO, _id: result.insertedId };

    // Update crop quantity
    await db.collection('crops').updateOne(
      { _id: new ObjectId(cropId) },
      { 
        $set: { 
          quantity: crop.quantity - parseFloat(quantity),
          updatedAt: new Date().toISOString()
        } 
      }
    );

    // Create wallet transaction for farmer
    const transactionAmount = parseFloat(quantity) * crop.pricePerUnit;
    const newTransaction = {
      farmerId: crop.farmerId,
      type: 'credit',
      amount: transactionAmount,
      description: `Buy Now: ${crop.name} - ${quantity} ${crop.unit}`,
      status: 'completed',
      relatedPOId: result.insertedId.toString(),
      date: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    
    await db.collection('walletTransactions').insertOne(newTransaction);
    
    // Update or create wallet balance for farmer
    const wallet = await db.collection('wallets').findOne({ farmerId: crop.farmerId });
    if (wallet) {
      await db.collection('wallets').updateOne(
        { farmerId: crop.farmerId },
        { 
          $set: { 
            balance: (wallet.balance || 0) + transactionAmount,
            updatedAt: new Date().toISOString()
          }
        }
      );
    } else {
      await db.collection('wallets').insertOne({
        farmerId: crop.farmerId,
        balance: transactionAmount,
        currency: 'INR',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }

    res.status(201).json(createdPO);
  } catch (error) {
    console.error('Error buying now:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Request Sample Route
app.post('/api/crops/:cropId/request-sample', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'company') {
      return res.status(403).json({ message: 'Only companies can request samples' });
    }

    const { cropId } = req.params;
    const { message } = req.body;

    const crop = await db.collection('crops').findOne({ _id: new ObjectId(cropId) });
    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }

    // In production, create a sample request record
    // For now, just return success
    res.status(200).json({ message: 'Sample request sent successfully' });
  } catch (error) {
    console.error('Error requesting sample:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Wallet Routes
app.get('/api/wallet/:farmerId', authenticateToken, async (req, res) => {
  try {
    const { farmerId } = req.params;
    
    if (req.user.id !== farmerId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Get wallet balance
    const wallet = await db.collection('wallets').findOne({ farmerId });
    
    // Get transactions
    const transactions = await db.collection('walletTransactions')
      .find({ farmerId })
      .sort({ date: -1 })
      .limit(50)
      .toArray();

    const walletData = {
      balance: wallet?.balance || 0,
      currency: wallet?.currency || 'INR',
      transactions: transactions.map(t => ({
        id: t._id.toString(),
        date: t.date,
        amount: t.amount,
        type: t.type,
        description: t.description,
        status: t.status
      }))
    };

    res.status(200).json(walletData);
  } catch (error) {
    console.error('Error fetching wallet:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Price Prediction Route - Proxy to Flask ML service
app.post('/api/price-prediction', authenticateToken, async (req, res) => {
  try {
    const { commodityname, month, year, average_rain_fall } = req.body;

    if (!commodityname || !month || !year || average_rain_fall === undefined) {
      return res.status(400).json({ error: 'All fields are required: commodityname, month, year, average_rain_fall' });
    }

    // Flask service URL - adjust port if different
    const FLASK_URL = process.env.FLASK_URL || 'http://localhost:5000';
    
    // Proxy request to Flask ML service
    try {
      const flaskResponse = await axios.post(`${FLASK_URL}/api/predict`, {
        commodityname,
        month: parseInt(month),
        year: parseInt(year),
        average_rain_fall: parseFloat(average_rain_fall)
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 second timeout
      });

      res.status(200).json(flaskResponse.data);
    } catch (flaskError) {
      console.error('Flask service error:', flaskError);
      if (flaskError.response) {
        res.status(flaskError.response.status || 500).json({
          error: flaskError.response.data?.error || 'Prediction service error'
        });
      } else if (flaskError.code === 'ECONNREFUSED') {
        res.status(503).json({ error: 'Price prediction service is not available. Please ensure the Flask service is running on port 5000.' });
      } else {
        res.status(500).json({ error: 'Failed to connect to prediction service' });
      }
    }
  } catch (error) {
    console.error('Error in price prediction route:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Razorpay Payment Routes
// Create Razorpay Order
app.post('/api/payments/create-order', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'company') {
      return res.status(403).json({ message: 'Only companies can create payment orders' });
    }

    const { amount, currency = 'INR', orderId, description } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // Amount in paise (Razorpay expects amount in smallest currency unit)
    const amountInPaise = Math.round(amount * 100);

    const options = {
      amount: amountInPaise,
      currency: currency,
      receipt: `receipt_${Date.now()}_${req.user.id}`,
      notes: {
        companyId: req.user.id,
        companyName: req.user.name,
        orderId: orderId || null,
        description: description || 'Payment for procurement order'
      }
    };

    const razorpayOrder = await razorpay.orders.create(options);

    // Store order in database for tracking
    const paymentOrder = {
      razorpayOrderId: razorpayOrder.id,
      companyId: req.user.id,
      companyName: req.user.name,
      orderId: orderId || null,
      amount: amount,
      currency: currency,
      status: 'created',
      description: description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await db.collection('paymentOrders').insertOne(paymentOrder);

    res.status(200).json({
      success: true,
      orderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: currency,
      key: RAZORPAY_KEY_ID, // Send key_id to frontend
      companyId: req.user.id,
      companyName: req.user.name
    });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ error: 'Failed to create payment order' });
  }
});

// Verify Payment
app.post('/api/payments/verify', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'company') {
      return res.status(403).json({ message: 'Only companies can verify payments' });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification data' });
    }

    // Generate signature for verification
    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const generated_signature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    // Verify signature
    if (generated_signature !== razorpay_signature) {
      return res.status(400).json({ error: 'Payment verification failed - invalid signature' });
    }

    // Fetch payment details from Razorpay
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (payment.status !== 'captured' && payment.status !== 'authorized') {
      return res.status(400).json({ error: 'Payment not successful' });
    }

    // Update payment order in database
    const paymentOrder = await db.collection('paymentOrders').findOne({
      razorpayOrderId: razorpay_order_id,
      companyId: req.user.id
    });

    if (!paymentOrder) {
      return res.status(404).json({ error: 'Payment order not found' });
    }

    // Update payment order status
    await db.collection('paymentOrders').updateOne(
      { razorpayOrderId: razorpay_order_id },
      {
        $set: {
          razorpayPaymentId: razorpay_payment_id,
          status: 'completed',
          paymentMethod: payment.method,
          updatedAt: new Date().toISOString()
        }
      }
    );

    // If payment is for a procurement order, update the order status
    if (orderId) {
      await db.collection('procurementOrders').updateOne(
        { _id: new ObjectId(orderId) },
        {
          $set: {
            paymentStatus: 'paid',
            paymentId: razorpay_payment_id,
            paidAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        }
      );

      // Update farmer wallet if order is for a specific farmer
      const po = await db.collection('procurementOrders').findOne({ _id: new ObjectId(orderId) });
      if (po && po.farmerId) {
        const transaction = {
          farmerId: po.farmerId,
          type: 'credit',
          amount: paymentOrder.amount,
          description: `Payment received for order ${po.poNumber || orderId}`,
          status: 'completed',
          relatedOrderId: orderId,
          relatedPaymentId: razorpay_payment_id,
          date: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };

        await db.collection('walletTransactions').insertOne(transaction);

        // Update farmer wallet balance
        const wallet = await db.collection('wallets').findOne({ farmerId: po.farmerId });
        if (wallet) {
          await db.collection('wallets').updateOne(
            { farmerId: po.farmerId },
            {
              $set: {
                balance: (wallet.balance || 0) + paymentOrder.amount,
                updatedAt: new Date().toISOString()
              }
            }
          );
        } else {
          await db.collection('wallets').insertOne({
            farmerId: po.farmerId,
            balance: paymentOrder.amount,
            currency: 'INR',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      message: 'Payment verified and processed successfully'
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ error: 'Failed to verify payment' });
  }
});

// Get Payment History
app.get('/api/payments/history/:companyId', authenticateToken, async (req, res) => {
  try {
    const { companyId } = req.params;

    if (req.user.id !== companyId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const payments = await db.collection('paymentOrders')
      .find({ companyId })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    res.status(200).json(payments);
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({ error: 'Failed to fetch payment history' });
  }
});

app.listen(PORT, () => {
  console.log(`AgriChain server running on port ${PORT}`);
});