require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const projects = require('./routes/projects');
const auth = require('./routes/auth');

const app = express();

// ✅ Correct CORS setup
const corsOptions = {
  origin: [
    'http://localhost:5173',        // Vite dev server
    'http://localhost:4000',        // Common React dev port
    /\.csb\.app$/,                  // Codesandbox apps (*.csb.app)
    /\.codesandbox\.io$/,           // Sandpack previews
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
};
app.use(cors(corsOptions)); // ✅ Use corsOptions (you forgot to apply it before)
app.options('*', cors(corsOptions)); // ✅ Handle preflight requests for all routes

// Middleware
app.use(express.json({ limit: '10mb' })); // allow larger payloads (for file content)

// Test route
app.get('/', (req, res) => res.send('✅ CipherStudio Backend is running!'));

// Routes
app.use('/api/projects', projects);
app.use('/api/auth', auth);

// Environment variables
const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI;

// Warn if Mongo URI not set
if (!MONGODB_URI) {
  console.warn('❌ MONGODB_URI not set in .env. Project save/load will not work.');
}

// ✅ Connect to MongoDB and start server
mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    // Still start server so frontend doesn’t crash
    app.listen(PORT, () =>
      console.log(`🚀 Server running on port ${PORT} (MongoDB not connected)`)
    );
  });
