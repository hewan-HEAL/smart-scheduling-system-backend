const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Test route - simple response
app.get('/api/test', (req, res) => {
  console.log('Test endpoint hit!');
  res.json({ message: 'Backend is working!', timestamp: new Date().toISOString() });
});

// Basic signup route (simulated)
app.post('/api/auth/signup', (req, res) => {
  console.log('Signup request received:', req.body);
  res.json({ 
    message: 'User registered successfully! (Simulated)',
    userId: Math.floor(Math.random() * 1000)
  });
});

// Basic login route (simulated)
app.post('/api/auth/login', (req, res) => {
  console.log('Login request received:', req.body);
  res.json({ 
    message: 'Login successful', 
    user: {
      id: 1,
      name: 'Test User',
      email: req.body.email || 'test@example.com'
    }
  });
});

// Start server
app.listen(PORT, 'localhost', () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
  console.log(`📋 Test endpoint: http://localhost:${PORT}/api/test`);
});

// Handle errors
app.on('error', (err) => {
  console.error('❌ Server error:', err);
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${PORT} is already in use. Try: netstat -ano | findstr :5000`);
  }
});