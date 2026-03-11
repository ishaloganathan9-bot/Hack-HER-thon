const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);
const profileRoutes = require('./routes/profileRoutes');
app.use('/api/profile', profileRoutes);
const productRoutes = require('./routes/productRoutes');
app.use('/api/products', productRoutes);
const ideaRoutes = require('./routes/ideaRoutes');
app.use('/api/ideas', ideaRoutes);
const swapRoutes = require('./routes/swapRoutes');
app.use('/api/swaps', swapRoutes);
const orderRoutes = require('./routes/orderRoutes');
app.use('/api/orders', orderRoutes);
const feedRoutes = require('./routes/feedRoutes');
app.use('/api/feed', feedRoutes);
// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Elevatia Backend is running!'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});