const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const productRoutes = require('./routes/productRoutes');
const ideaRoutes = require('./routes/ideaRoutes');
const swapRoutes = require('./routes/swapRoutes');
const orderRoutes = require('./routes/orderRoutes');
const feedRoutes = require('./routes/feedRoutes');
const partnerRoutes = require('./routes/partnerRoutes');
const vouchRoutes = require('./routes/vouchRoutes');
const shopRoutes = require('./routes/shopRoutes');
const messageRoutes = require('./routes/messageRoutes');
const festivalRoutes = require('./routes/festivalRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/products', productRoutes);
app.use('/api/ideas', ideaRoutes);
app.use('/api/swaps', swapRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/vouch', vouchRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/festivals', festivalRoutes);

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