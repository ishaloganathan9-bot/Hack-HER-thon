const pool = require('../config/db');

// Add order
const addOrder = async (req, res) => {
  try {
    const { buyer_name, product_name, amount } = req.body;

    const newOrder = await pool.query(
      'INSERT INTO orders (seller_id, buyer_name, product_name, amount) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.id, buyer_name, product_name, amount]
    );

    // Update order count
    await pool.query(
      'UPDATE users SET order_count = order_count + 1 WHERE id = $1',
      [req.user.id]
    );

    // Check if first order - post to feed
    const user = await pool.query(
      'SELECT order_count FROM users WHERE id = $1',
      [req.user.id]
    );

    if (user.rows[0].order_count === 1) {
      const userName = await pool.query(
        'SELECT name FROM users WHERE id = $1',
        [req.user.id]
      );
      await pool.query(
        'INSERT INTO feed (user_id, type, message) VALUES ($1, $2, $3)',
        [req.user.id, 'first_sale', `${userName.rows[0].name} just made her first sale! 🎉`]
      );
    }

    res.status(201).json({ success: true, message: 'Order added!', order: newOrder.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get my orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await pool.query(
      'SELECT * FROM orders WHERE seller_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    res.status(200).json({ success: true, orders: orders.rows });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Mark order complete
const markComplete = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 AND seller_id = $3 RETURNING *',
      ['completed', id, req.user.id]
    );

    if (order.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.status(200).json({ success: true, message: 'Order marked as complete!', order: order.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { addOrder, getMyOrders, markComplete };