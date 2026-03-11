const pool = require('../config/db');

// Post a swap
const postSwap = async (req, res) => {
  try {
    const { offer, need } = req.body;

    const newSwap = await pool.query(
      'INSERT INTO swaps (user_id, offer, need) VALUES ($1, $2, $3) RETURNING *',
      [req.user.id, offer, need]
    );

    res.status(201).json({ success: true, message: 'Swap posted!', swap: newSwap.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all swaps
const getAllSwaps = async (req, res) => {
  try {
    const swaps = await pool.query(
      'SELECT swaps.*, users.name as user_name, users.city as user_city FROM swaps JOIN users ON swaps.user_id = users.id WHERE swaps.status = $1 ORDER BY swaps.created_at DESC',
      ['open']
    );

    res.status(200).json({ success: true, swaps: swaps.rows });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Accept a swap
const acceptSwap = async (req, res) => {
  try {
    const { id } = req.params;

    const swap = await pool.query(
      'UPDATE swaps SET status = $1, accepted_by = $2 WHERE id = $3 RETURNING *',
      ['accepted', req.user.id, id]
    );

    if (swap.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Swap not found' });
    }

    res.status(200).json({ success: true, message: 'Swap accepted!', swap: swap.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { postSwap, getAllSwaps, acceptSwap };