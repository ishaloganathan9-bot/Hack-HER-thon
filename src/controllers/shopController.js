const pool = require('../config/db');

// GET public shop page by username
const getShop = async (req, res) => {
  try {
    const { username } = req.params;

    // get shop owner details
    const user = await pool.query(
      `SELECT id, name, city, state, bio, skills, 
       badge_level, vouch_count, order_count
       FROM users 
       WHERE name ILIKE $1`,
      [username]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Shop not found' });
    }

    // get their products
    const products = await pool.query(
      `SELECT * FROM products 
       WHERE seller_id = $1 AND status = 'available'
       ORDER BY created_at DESC`,
      [user.rows[0].id]
    );

    res.json({ 
      success: true, 
      shop: {
        owner: user.rows[0],
        products: products.rows
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT mark order as delivered
const markDelivered = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await pool.query(
      `SELECT * FROM orders WHERE id = $1`,
      [id]
    );

    if (order.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.rows[0].seller_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const result = await pool.query(
      `UPDATE orders 
       SET status = 'delivered' 
       WHERE id = $1 
       RETURNING *`,
      [id]
    );

    // increment order count
    await pool.query(
      `UPDATE users 
       SET order_count = order_count + 1 
       WHERE id = $1`,
      [req.user.id]
    );

    // check if first sale
    const user = await pool.query(
      `SELECT name, order_count FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (user.rows[0].order_count === 1) {
      // auto post first sale to feed
      await pool.query(
        `INSERT INTO feed (user_id, type, message, congratulations)
         VALUES ($1, 'first_sale', $2, 0)`,
        [
          req.user.id,
          `🎉 ${user.rows[0].name} just made their FIRST sale on Elevatia!`
        ]
      );
    }

    res.json({ success: true, order: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getShop, markDelivered };