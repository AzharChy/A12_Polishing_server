const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { MongoClient } = require('mongodb');
require('dotenv').config();

const jwt = require('jsonwebtoken');
const admin = require('./firebaseAdmin');
const app = express();
const port = process.env.PORT || 3000;

const allowedOrigins = [
  'https://insurance-app-8a951.web.app',
  'http://localhost:5173'
]
// Middleware
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// const decoded = Buffer.from(process.env.FB_SERVICE_KEY, 'base64').toString('utf8');
// const serviceAccount = JSON.parse(decoded);
// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount),
// });

// MongoDB Setup
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.khlwlbn.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`
const client = new MongoClient(uri, {
  serverApi: { version: '1', strict: true, deprecationErrors: true }
});

async function run() {
  try {
    // await client.connect(); 

    // databse collections
    const db = client.db('yourDBname');
    const usersCollection = db.collection('users');
    const policiesCollection = db.collection('policies');
    const quotesCollection = db.collection('quotes');
    const blogsCollection = db.collection('blogs');
    const reviewsCollection = db.collection('reviews');
    const claimsCollection = db.collection('claims')
    const newsletterCollection = db.collection('newsletterSubscribers');
    // ✅ Routes
    const userRoutes = require('./routes/user.route')(usersCollection);
    app.use('/users', userRoutes);

    // jwt 

    app.post('/jwt', async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    return res.status(401).json({ error: 'Missing Firebase ID token' });
  }

  try {
    // Verify Firebase ID token
    const decodedUser = await admin.auth().verifyIdToken(idToken);

    const userData = {
      name: decodedUser.name,
      email: decodedUser.email,
      picture: decodedUser.picture,
      uid: decodedUser.uid
    };

    // Create custom JWT
    const token = jwt.sign(userData, process.env.SECRET_KEY, {
      expiresIn: '1d'
    });

    // Set httpOnly cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      sameSite: 'strict'
    });

    res.status(200).json({ success: true, message: 'JWT set in cookie' });

  } catch (error) {
    console.error('JWT Error:', error.message);
    res.status(403).json({ error: 'Invalid Firebase ID token' });
  }
});

// fetching all policies 

const policyRoutes = require('./routes/policy.route')(policiesCollection);
app.use('/policies', policyRoutes)

// posting quotes

const quoteRoutes = require('./routes/quote.route')(quotesCollection);
app.use('/quotes', quoteRoutes);

const getQuoteRoutes = require('./routes/get-Quote')(policiesCollection)

// blog route

const blogRoutes = require('./routes/blogRoute'); // adjust path if needed
app.use('/blogs', blogRoutes(blogsCollection)); // ✅ You MUST pass blogsCollection

// user review and policy route

const userPoliciesAndReviews = require('./routes/usersPolicies&Reviews');

app.use('/myPolicies', userPoliciesAndReviews(quotesCollection, reviewsCollection));

// claim routes

const claimRoutes = require('./routes/claimRoute')(claimsCollection, quotesCollection);
app.use('/claims', claimRoutes);

// review routes



// transaction route

const transactionsRoutes = require('./routes/transactionRoute')(quotesCollection);
app.use('/transactions', transactionsRoutes);

// newsletter route

const newsletterRoute = require('./routes/newsletterRoute');
app.use('/newsletter', newsletterRoute(newsletterCollection));


    // ✅ Base route
    app.get('/', (req, res) => {
      res.send('Server is running');
    });

  } catch (err) {
    console.error('MongoDB Connection Error:', err);
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log(`Insurance Server is running on port ${port}`);
});
