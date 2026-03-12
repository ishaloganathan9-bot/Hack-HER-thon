const pool = require('../config/db');

// POST send message to shop owner - no token needed
const sendMessage = async (req, res) => {
  try {
    const { shop_owner_id, buyer_name, buyer_message } = req.body;

    // create messages table if not exists
    await pool.query(
      `CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        shop_owner_id INTEGER REFERENCES users(id),
        buyer_name VARCHAR(255) NOT NULL,
        buyer_message TEXT NOT NULL,
        reply TEXT,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      )`
    );

    const result = await pool.query(
      `INSERT INTO messages (shop_owner_id, buyer_name, buyer_message, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING *`,
      [shop_owner_id, buyer_name, buyer_message]
    );

    res.status(201).json({ success: true, message: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET all messages for shop owner
const getMessages = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM messages 
       WHERE shop_owner_id = $1 
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, messages: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT reply to a message
const replyMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    const result = await pool.query(
      `UPDATE messages 
       SET reply = $1, is_read = TRUE 
       WHERE id = $2 AND shop_owner_id = $3
       RETURNING *`,
      [reply, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    res.json({ success: true, message: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { sendMessage, getMessages, replyMessage };