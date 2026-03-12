const pool = require('../config/db');

// POST new swap
const postSwap = async (req, res) => {
  try {
    const { offer, need, description, city } = req.body;

    const user = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    const result = await pool.query(
      `INSERT INTO swaps (user_id, poster_name, offer, need, description, city, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'open', NOW())
       RETURNING *`,
      [req.user.id, user.rows[0].name, offer, need, description, city]
    );

    res.status(201).json({ success: true, swap: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET all swaps
const getSwaps = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.id, s.offer, s.need, s.description,
       s.city, s.status, s.poster_name, s.created_at,
       u.name as posted_by, u.city as user_city, u.state
       FROM swaps s
       JOIN users u ON s.user_id = u.id
       WHERE s.status = 'open'
       ORDER BY s.created_at DESC`
    );

    res.json({ success: true, swaps: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST request a swap
const requestSwap = async (req, res) => {
  try {
    const { id } = req.params;

    const swap = await pool.query(
      `SELECT * FROM swaps WHERE id = $1`,
      [id]
    );

    if (swap.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Swap not found' });
    }

    if (swap.rows[0].user_id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot request your own swap' });
    }

    await pool.query(
      `UPDATE swaps SET requested_by = $1 WHERE id = $2`,
      [req.user.id, id]
    );

    const requester = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    res.json({ 
      success: true, 
      message: `Swap request sent by ${requester.rows[0].name}` 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT accept a swap
const acceptSwap = async (req, res) => {
  try {
    const { id } = req.params;

    const swap = await pool.query(
      `SELECT * FROM swaps WHERE id = $1`,
      [id]
    );

    if (swap.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Swap not found' });
    }

    if (swap.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const result = await pool.query(
      `UPDATE swaps 
       SET status = 'accepted', accepted_by = $1 
       WHERE id = $2 
       RETURNING *`,
      [swap.rows[0].requested_by, id]
    );

    const owner = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    const requester = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [swap.rows[0].requested_by]
    );

    // auto post to feed
    await pool.query(
      `INSERT INTO feed (user_id, type, message, related_name, extra_details, congratulations)
       VALUES ($1, 'skill_swap', $2, $3, $4, 0)`,
      [
        req.user.id,
        `🔄 ${owner.rows[0].name} and ${requester.rows[0].name} completed a Skill Swap!`,
        requester.rows[0].name,
        `Offered: ${swap.rows[0].offer} | Needed: ${swap.rows[0].need}`
      ]
    );

    res.json({ success: true, swap: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { postSwap, getSwaps, requestSwap, acceptSwap };