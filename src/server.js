const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Elevatia Backend is running!'
  });
});

// All Routes
app.use('/api/auth',      require('./routes/authRoutes'));
app.use('/api/feed',      require('./routes/feedRoutes'));
app.use('/api/festivals', require('./routes/festivalRoutes'));
app.use('/api/ideas',     require('./routes/ideaRoutes'));
app.use('/api/messages',  require('./routes/messageRoutes'));
app.use('/api/orders',    require('./routes/orderRoutes'));
app.use('/api/partners',  require('./routes/partnerRoutes'));
app.use('/api/products',  require('./routes/productRoutes'));
app.use('/api/profile',   require('./routes/profileRoutes'));
app.use('/api/shop',      require('./routes/shopRoutes'));
app.use('/api/swaps',     require('./routes/swapRoutes'));
app.use('/api/vouches',   require('./routes/vouchRoutes'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});

module.exports = app;