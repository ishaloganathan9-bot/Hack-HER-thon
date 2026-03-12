const pool = require('../config/db');

// POST vouch for a user
const vouchUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    // cannot vouch yourself
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot vouch for yourself' });
    }

    // check if already vouched
    const existing = await pool.query(
      `SELECT * FROM vouches WHERE voter_id = $1 AND receiver_id = $2`,
      [req.user.id, id]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'You have already vouched for this person' });
    }

    // add vouch
    await pool.query(
      `INSERT INTO vouches (voter_id, receiver_id, message, created_at)
       VALUES ($1, $2, $3, NOW())`,
      [req.user.id, id, message]
    );

    // increment vouch count
    await pool.query(
      `UPDATE users SET vouch_count = vouch_count + 1 WHERE id = $1`,
      [id]
    );

    // get both names
    const voter = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    const receiver = await pool.query(
      `SELECT name, vouch_count FROM users WHERE id = $1`,
      [id]
    );

    // auto post to feed when vouch count reaches 10
    if (receiver.rows[0].vouch_count === 10) {
      await pool.query(
        `INSERT INTO feed (user_id, type, message, congratulations)
         VALUES ($1, 'badge', $2, 0)`,
        [
          id,
          `🏅 ${receiver.rows[0].name} just earned the Community Verified Badge on Elevatia!`
        ]
      );
    }

    res.json({ 
      success: true, 
      message: `${voter.rows[0].name} vouched for ${receiver.rows[0].name}` 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET all vouches for a user
const getVouches = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT v.id, v.message, v.created_at,
       u.name as voter_name, u.city, u.state
       FROM vouches v
       JOIN users u ON v.voter_id = u.id
       WHERE v.receiver_id = $1
       ORDER BY v.created_at DESC`,
      [id]
    );

    const count = await pool.query(
      `SELECT vouch_count FROM users WHERE id = $1`,
      [id]
    );

    res.json({ 
      success: true, 
      vouches: result.rows,
      total: count.rows[0].vouch_count
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { vouchUser, getVouches };