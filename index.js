require('dotenv').config();
const express = require('express');
const connectDB = require('./src/config/database');
const productRoutes = require('./src/routes/products');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();

// Connect to database
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Routes
app.use('/api/products', productRoutes);

// Default route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Product API is running',
    endpoints: {
      products: '/api/products'
    }
  });
});

// Handle 404 - must be after all other routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at: http://localhost:${PORT}`);
  console.log(`Products endpoint: http://localhost:${PORT}/api/products`);
});

module.exports = app;
